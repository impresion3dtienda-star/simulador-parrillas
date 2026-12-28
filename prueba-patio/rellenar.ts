// Borra una zona de la foto y la reconstruye por partes: pared con pared, piso con piso.
// Las líneas separan las partes. En cada una se calcula primero la luz (suave) y encima se pone
// la textura, copiada solo de lugares lisos de esa misma parte: nunca de platos, rejillas o repisas.
export interface Imagen { data: Uint8ClampedArray; w: number; h: number }
/** Altura de la línea en el borde izquierdo y en el derecho de la imagen. */
export type Linea = [number, number];

const R = 3; // medio lado del trozo que se compara
const C = 8; // lado del cuadro con que se mide la luz
const IGNORAR = 0, SABIDO = 1, HUECO = 2;

interface Nivel { c: Float32Array; t: Uint8Array; w: number; h: number }

// Semilla fija: el mismo dibujo da siempre el mismo resultado.
function sorteo() {
  let s = 12345;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function achicar(a: Nivel): Nivel {
  const w = a.w >> 1, h = a.h >> 1, c = new Float32Array(w * h * 3), t = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x;
    let n = 0, hueco = 0;
    for (let k = 0; k < 4; k++) {
      const i = (y * 2 + (k >> 1)) * a.w + x * 2 + (k & 1);
      if (a.t[i] === HUECO) hueco++;
      if (a.t[i] !== SABIDO) continue;
      n++;
      for (let q = 0; q < 3; q++) c[o * 3 + q] += a.c[i * 3 + q];
    }
    if (n) for (let q = 0; q < 3; q++) c[o * 3 + q] /= n;
    t[o] = hueco ? HUECO : n ? SABIDO : IGNORAR;
  }
  return { c, t, w, h };
}

// Textura: completa el hueco con trozos parecidos de lo sabido.
function tejer(base: Nivel, mismaAltura: number) {
  const niveles = [base];
  while (Math.min(niveles[0].w, niveles[0].h) > 70) niveles.unshift(achicar(niveles[0]));
  const azar = sorteo();
  let mapa: Int32Array | undefined, previo: Nivel | undefined;
  niveles.forEach((n, nivel) => {
    const { c, t, w, h } = n;
    const suma = new Int32Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) for (let x = 0, f = 0; x < w; x++) {
      f += t[y * w + x] === SABIDO ? 1 : 0;
      suma[(y + 1) * (w + 1) + x + 1] = suma[y * (w + 1) + x + 1] + f;
    }
    const lado = 2 * R + 1, sirve = new Uint8Array(w * h), libres: number[] = [], hueco: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (t[i] === HUECO) hueco.push(i);
      if (x < R || y < R || x >= w - R || y >= h - R) continue;
      const a = (y - R) * (w + 1) + x - R, b = a + lado * (w + 1);
      if (suma[b + lado] - suma[b] - suma[a + lado] + suma[a] === lado * lado) { sirve[i] = 1; libres.push(i); }
    }
    if (!hueco.length) return;
    if (libres.length < 12) return;

    const nn = new Int32Array(w * h).fill(-1);
    const peso = mismaAltura / (h * h);
    const falta = new Uint8Array(w * h);
    const costo = (i: number, s: number, tope: number) => {
      const x = i % w, y = (i / w) | 0, sy = (s / w) | 0;
      let d = 0, k = 0;
      for (let b = -R; b <= R; b++) {
        if (y + b < 0 || y + b >= h) continue;
        for (let a = -R; a <= R; a++) {
          if (x + a < 0 || x + a >= w) continue;
          const j = i + b * w + a;
          if (t[j] === IGNORAR || falta[j]) continue;
          const p = j * 3, q = (s + b * w + a) * 3, r = c[p] - c[q], g = c[p + 1] - c[q + 1], z = c[p + 2] - c[q + 2];
          d += r * r + g * g + z * z;
          k++;
        }
        if (d > tope * 49) return Infinity;
      }
      return (k ? d / k : 0) + (sy - y) * (sy - y) * peso;
    };

    if (!mapa || !previo) {
      // En la imagen más chica se avanza desde el borde hacia adentro.
      for (const i of hueco) falta[i] = 1;
      let quedan = hueco;
      while (quedan.length) {
        let capa = quedan.filter((i) => {
          const x = i % w, sabe = (j: number) => t[j] !== IGNORAR && !falta[j];
          return (x > 0 && sabe(i - 1)) || (x < w - 1 && sabe(i + 1)) || (i >= w && sabe(i - w)) || (i + w < w * h && sabe(i + w));
        });
        if (!capa.length) capa = quedan;
        const salto = Math.max(1, Math.floor(libres.length / 1500));
        for (const i of capa) {
          let mejor = Infinity;
          for (let k = (azar() * salto) | 0; k < libres.length; k += salto) {
            // Un poco de azar evita que se repita siempre el mismo trozo.
            const e = costo(i, libres[k], mejor) * (1 + azar() * 0.3);
            if (e < mejor) { mejor = e; nn[i] = libres[k]; }
          }
          if (nn[i] < 0) nn[i] = libres[(azar() * libres.length) | 0];
        }
        for (const i of capa) {
          for (let q = 0; q < 3; q++) c[i * 3 + q] = c[nn[i] * 3 + q];
          falta[i] = 0;
        }
        quedan = quedan.filter((i) => falta[i]);
      }
    } else {
      for (const i of hueco) {
        const x = i % w, y = (i / w) | 0;
        const v = mapa[Math.min(previo.h - 1, y >> 1) * previo.w + Math.min(previo.w - 1, x >> 1)];
        let s = -1;
        if (v >= 0) {
          const q = (((v / previo.w) | 0) * 2 + (y & 1)) * w + (v % previo.w) * 2 + (x & 1);
          if (sirve[q]) s = q;
        }
        nn[i] = s < 0 ? libres[(azar() * libres.length) | 0] : s;
      }
      for (const i of hueco) for (let q = 0; q < 3; q++) c[i * 3 + q] = c[nn[i] * 3 + q];
    }

    const vueltas = nivel === niveles.length - 1 ? 1 : 3, costos = new Float32Array(w * h);
    for (let v = 0; v < vueltas; v++) {
      for (const i of hueco) costos[i] = costo(i, nn[i], Infinity);
      for (let pasada = 0; pasada < 2; pasada++) {
        const d = pasada ? 1 : -1;
        for (let k = 0; k < hueco.length; k++) {
          const i = hueco[pasada ? hueco.length - 1 - k : k], x = i % w, y = (i / w) | 0;
          let s = nn[i], mejor = costos[i];
          const probar = (sx: number, sy: number) => {
            if (sx < R || sy < R || sx >= w - R || sy >= h - R) return;
            const q = sy * w + sx;
            if (!sirve[q] || q === s) return;
            const e = costo(i, q, mejor);
            if (e < mejor) { mejor = e; s = q; }
          };
          if (x + d >= 0 && x + d < w && nn[i + d] >= 0) probar((nn[i + d] % w) - d, (nn[i + d] / w) | 0);
          if (y + d >= 0 && y + d < h && nn[i + d * w] >= 0) probar(nn[i + d * w] % w, ((nn[i + d * w] / w) | 0) - d);
          for (let r = nivel === niveles.length - 1 ? 8 : 32; r >= 1; r /= 2)
            probar(((s % w) + (azar() * 2 - 1) * r) | 0, (((s / w) | 0) + (azar() * 2 - 1) * r) | 0);
          nn[i] = s;
          costos[i] = mejor;
        }
      }
      // Se copian puntos enteros, sin promediar: así no queda borroso.
      for (const i of hueco) for (let q = 0; q < 3; q++) c[i * 3 + q] = c[nn[i] * 3 + q];
    }
    mapa = nn;
    previo = n;
  });
}

const alturaEn = (l: Linea, x: number, w: number) => l[0] + ((l[1] - l[0]) * x) / w;

export function rellenar(img: Imagen, mascara: Uint8Array, lineas: Linea[] = []) {
  const { w, h, data } = img, salida = new Uint8ClampedArray(data);
  const zona = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) {
    const cortes = lineas.map((l) => alturaEn(l, x, w)).sort((a, b) => a - b);
    for (let y = 0; y < h; y++) zona[y * w + x] = cortes.filter((c) => y >= c).length;
  }
  const gw = Math.ceil(w / C), gh = Math.ceil(h / C);
  for (let z = 0; z <= lineas.length; z++) {
    const hueco: number[] = [];
    for (let i = 0; i < w * h; i++) if (mascara[i] && zona[i] === z) hueco.push(i);
    if (!hueco.length) continue;

    // Color, brillo y rugosidad de cada cuadro.
    const luz = new Float32Array(gw * gh * 3), cuenta = new Uint16Array(gw * gh), cuad = new Float32Array(gw * gh);
    const tocado = new Uint8Array(gw * gh);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, g = ((y / C) | 0) * gw + ((x / C) | 0);
      if (zona[i] !== z) continue;
      if (mascara[i]) { tocado[g] = 1; continue; }
      const p = i * 4, l = (data[p] + data[p + 1] + data[p + 2]) / 3;
      cuenta[g]++;
      cuad[g] += l * l;
      for (let q = 0; q < 3; q++) luz[g * 3 + q] += data[p + q];
    }
    // Distancia al hueco: importa más lo que está cerca.
    const lejos = new Float32Array(gw * gh).fill(1e6);
    for (let g = 0; g < gw * gh; g++) if (tocado[g]) lejos[g] = 0;
    for (const d of [1, -1]) for (let k = 0; k < gw * gh; k++) {
      const g = d > 0 ? k : gw * gh - 1 - k, x = g % gw, y = (g / gw) | 0;
      if (x - d >= 0 && x - d < gw) lejos[g] = Math.min(lejos[g], lejos[g - d] + 1);
      if (y - d >= 0 && y - d < gh) lejos[g] = Math.min(lejos[g], lejos[g - d * gw] + 1);
    }
    const rasgo = new Float32Array(gw * gh * 4), cuadros: number[] = [];
    for (let g = 0; g < gw * gh; g++) if (cuenta[g] >= (C * C) / 4) {
      for (let q = 0; q < 3; q++) luz[g * 3 + q] /= cuenta[g];
      const [r, v, a] = [luz[g * 3], luz[g * 3 + 1], luz[g * 3 + 2]], l = Math.max(8, (r + v + a) / 3);
      rasgo[g * 4] = ((r - v) / l) * 9;
      rasgo[g * 4 + 1] = ((a - v) / l) * 9;
      // El brillo pesa poco: una pared con sombra sigue siendo la misma pared.
      rasgo[g * 4 + 2] = Math.log(l) * 1.1;
      rasgo[g * 4 + 3] = Math.log(Math.sqrt(Math.max(0, cuad[g] / cuenta[g] - l * l)) + 4) * 1.3;
      cuadros.push(g);
    }
    const distancia = (a: number, b: number) => {
      let d = 0;
      for (let q = 0; q < 4; q++) d += (rasgo[a * 4 + q] - rasgo[b * 4 + q]) ** 2;
      return d;
    };
    // El material de esta parte es el que más se repite cerca del hueco.
    let tipico = -1, votos = -1;
    const cerca = cuadros.filter((g) => lejos[g] < 26), salto = Math.max(1, Math.ceil(cerca.length / 500));
    for (let k = 0; k < cerca.length; k += salto) {
      let v = 0;
      for (let j = 0; j < cerca.length; j += salto) v += Math.exp(-distancia(cerca[k], cerca[j]) * 1.5 - lejos[cerca[j]] / 14);
      if (v > votos) { votos = v; tipico = cerca[k]; }
    }
    const liso = new Uint8Array(gw * gh);
    let lisos = 0;
    if (tipico >= 0) for (const g of cuadros) if (distancia(g, tipico) < 1.6) { liso[g] = 1; lisos++; }
    if (lisos < 10) for (const g of cuadros) if (lejos[g] < 20) liso[g] = 1;

    // Para la luz también sirven los bordes en sombra, si son del mismo color.
    const claro = Uint8Array.from(liso);
    if (tipico >= 0) for (const g of cuadros) if (lejos[g] <= 3) {
      const a = rasgo[g * 4] - rasgo[tipico * 4], b = rasgo[g * 4 + 1] - rasgo[tipico * 4 + 1];
      if (a * a + b * b < 0.8) claro[g] = 1;
    }

    // Luz del hueco: se estira suavemente desde los cuadros lisos.
    const g3 = new Float32Array(gw * gh * 3), libre: number[] = [], media = [0, 0, 0];
    let nl = 0;
    for (let g = 0; g < gw * gh; g++) if (claro[g]) { nl++; for (let q = 0; q < 3; q++) media[q] += g3[g * 3 + q] = luz[g * 3 + q]; }
    if (!nl) continue;
    for (let g = 0; g < gw * gh; g++) if (!claro[g]) { libre.push(g); for (let q = 0; q < 3; q++) g3[g * 3 + q] = media[q] / nl; }
    for (let v = 0; v < 500; v++) for (const g of v % 2 ? libre : libre.slice().reverse()) {
      const x = g % gw, y = (g / gw) | 0;
      for (let q = 0; q < 3; q++) {
        let s = 0, k = 0;
        if (x > 0) { s += g3[(g - 1) * 3 + q]; k++; }
        if (x < gw - 1) { s += g3[(g + 1) * 3 + q]; k++; }
        if (y > 0) { s += g3[(g - gw) * 3 + q]; k++; }
        if (y < gh - 1) { s += g3[(g + gw) * 3 + q]; k++; }
        g3[g * 3 + q] += (s / k - g3[g * 3 + q]) * 1.7;
      }
    }
    const base = new Float32Array(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / C - 0.5)), fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / C - 0.5));
      const x0 = fx | 0, y0 = fy | 0, x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1), a = fx - x0, b = fy - y0;
      for (let q = 0; q < 3; q++) base[(y * w + x) * 3 + q] =
        (g3[(y0 * gw + x0) * 3 + q] * (1 - a) + g3[(y0 * gw + x1) * 3 + q] * a) * (1 - b) +
        (g3[(y1 * gw + x0) * 3 + q] * (1 - a) + g3[(y1 * gw + x1) * 3 + q] * a) * b;
    }

    // Textura sin la luz, para que un trozo claro calce en un lugar oscuro.
    const c = new Float32Array(w * h * 3), t = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (zona[i] !== z) continue;
      if (mascara[i]) t[i] = HUECO;
      else if (liso[((y / C) | 0) * gw + ((x / C) | 0)]) {
        t[i] = SABIDO;
        for (let q = 0; q < 3; q++) c[i * 3 + q] = data[i * 4 + q] - base[i * 3 + q];
      }
    }
    tejer({ c, t, w, h }, z ? 60000 : 2000);
    for (const i of hueco) for (let q = 0; q < 3; q++) salida[i * 4 + q] = base[i * 3 + q] + c[i * 3 + q];
  }
  return salida;
}

// Busca a los lados del hueco dónde cambia el material y propone hasta dos líneas, de arriba a abajo.
export function proponerLineas(img: Imagen, mascara: Uint8Array): Linea[] {
  const { w, h, data } = img;
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < w * h; i++) if (mascara[i]) {
    x0 = Math.min(x0, i % w);
    x1 = Math.max(x1, i % w);
    y0 = Math.min(y0, (i / w) | 0);
    y1 = Math.max(y1, (i / w) | 0);
  }
  const alto = y1 - y0, LARGO = 90, B = 10;
  const contraste = (x: number, y: number) => {
    if (x < 0 || x >= w || y < B || y >= h - B) return -1;
    const s = [0, 0, 0];
    for (let k = 2; k < B; k += 2) {
      const a = ((y - k) | 0) * w + x, b = ((y + k) | 0) * w + x;
      if (mascara[a] || mascara[b]) return -1;
      for (let q = 0; q < 3; q++) s[q] += data[a * 4 + q] - data[b * 4 + q];
    }
    return Math.min(60, (Math.abs(s[0]) + Math.abs(s[1]) + Math.abs(s[2])) / 12);
  };
  const nota = (l: Linea, desde: number, hasta: number) => {
    let s = 0, n = 0;
    for (let x = Math.round(desde); x < hasta; x += 6) {
      const v = contraste(x, alturaEn(l, x, w));
      if (v >= 0) { s += v; n++; }
    }
    return n > 3 ? s / n : 0;
  };
  const todas: { l: Linea; n: number }[] = [];
  for (let a = y0 + alto * 0.35; a < y1 + alto * 0.15; a += 5) for (let b = a - (x1 - x0) * 0.6; b <= a + (x1 - x0) * 0.6; b += 5) {
    if (b < y0 + alto * 0.35 || b > y1 + alto * 0.15) continue;
    const m = (b - a) / Math.max(1, x1 - x0), l: Linea = [a - m * x0, a + m * (w - x0)];
    const n = Math.sqrt((nota(l, x0 - LARGO, x0 + 30) + 2) * (nota(l, x1 - 30, x1 + LARGO) + 2));
    todas.push({ l, n });
  }
  todas.sort((a, b) => b.n - a.n);
  const mitad = (l: Linea) => alturaEn(l, (x0 + x1) / 2, w);
  const primera = todas[0];
  if (!primera || primera.n < 10) return [[y0 + alto * 0.7, y0 + alto * 0.7]];
  const segunda = todas.find((o) => Math.abs(mitad(o.l) - mitad(primera.l)) > alto * 0.12 && o.n > Math.max(12, primera.n * 0.45)
    && (o.l[0] - primera.l[0]) * (o.l[1] - primera.l[1]) > 0);
  return (segunda ? [primera.l, segunda.l] : [primera.l]).sort((a, b) => mitad(a) - mitad(b));
}
