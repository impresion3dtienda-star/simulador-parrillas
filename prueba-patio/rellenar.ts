// Borra una zona de la foto y la rellena copiando trozos parecidos de alrededor (muro, piso, pasto).
// Va de una imagen chica a una grande: primero acierta las formas y después el detalle.
export interface Imagen { data: Uint8ClampedArray; w: number; h: number }

const R = 3; // medio lado del trozo que se compara
interface Nivel { c: Float32Array; m: Uint8Array; w: number; h: number }

function achicar(a: Nivel): Nivel {
  const w = a.w >> 1, h = a.h >> 1, c = new Float32Array(w * h * 3), m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    const o = (y * w + x) * 3;
    for (let k = 0; k < 4; k++) {
      const i = (y * 2 + (k >> 1)) * a.w + x * 2 + (k & 1);
      if (a.m[i]) { m[y * w + x] = 1; continue; }
      n++;
      for (let q = 0; q < 3; q++) c[o + q] += a.c[i * 3 + q];
    }
    if (n) for (let q = 0; q < 3; q++) c[o + q] /= n;
  }
  return { c, m, w, h };
}

// Semilla fija: el mismo dibujo da siempre el mismo resultado.
function sorteo() {
  let s = 12345;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function rellenar(img: Imagen, mascara: Uint8Array, avisar: (p: number) => void = () => {}) {
  const { w: W, h: H } = img;
  const base: Nivel = { c: new Float32Array(W * H * 3), m: mascara, w: W, h: H };
  for (let i = 0; i < W * H; i++) for (let q = 0; q < 3; q++) base.c[i * 3 + q] = img.data[i * 4 + q];
  const niveles = [base];
  while (Math.min(niveles[0].w, niveles[0].h) > 60) niveles.unshift(achicar(niveles[0]));
  const azar = sorteo();
  let mapa: Int32Array | undefined, previo: Nivel | undefined;

  niveles.forEach((n, nivel) => {
    const { c, m, w, h } = n, ultimo = nivel === niveles.length - 1;
    // Origen permitido: trozos completos, sin tocar la zona borrada.
    const suma = new Int32Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) for (let x = 0, f = 0; x < w; x++) {
      f += m[y * w + x];
      suma[(y + 1) * (w + 1) + x + 1] = suma[y * (w + 1) + x + 1] + f;
    }
    const toca = (x: number, y: number) => {
      const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(w, x + R + 1), y1 = Math.min(h, y + R + 1);
      return suma[y1 * (w + 1) + x1] - suma[y0 * (w + 1) + x1] - suma[y1 * (w + 1) + x0] + suma[y0 * (w + 1) + x0] > 0;
    };
    const sirve = new Uint8Array(w * h), meta: number[] = [], libres: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (toca(x, y)) meta.push(i);
      else if (x >= R && y >= R && x < w - R && y < h - R) { sirve[i] = 1; libres.push(i); }
    }
    if (!meta.length || !libres.length) return;

    // Punto de partida: lo encontrado en la imagen más chica.
    const nn = new Int32Array(w * h).fill(-1);
    for (const i of meta) {
      const x = i % w, y = (i / w) | 0;
      let s = -1;
      if (mapa && previo) {
        const px = Math.min(previo.w - 1, x >> 1), py = Math.min(previo.h - 1, y >> 1), v = mapa[py * previo.w + px];
        if (v >= 0) {
          const sx = (v % previo.w) * 2 + (x & 1), sy = ((v / previo.w) | 0) * 2 + (y & 1);
          if (sx < w && sy < h && sirve[sy * w + sx]) s = sy * w + sx;
        }
      }
      if (s < 0) for (let t = 0; t < 30 && s < 0; t++) {
        // Al empezar se prefiere la misma altura: el muro se completa con muro y el piso con piso.
        const sx = (azar() * w) | 0, sy = Math.round(y + (azar() - 0.5) * h * 0.1);
        if (sy >= 0 && sy < h && sirve[sy * w + sx]) s = sy * w + sx;
      }
      nn[i] = s < 0 ? libres[(azar() * libres.length) | 0] : s;
    }
    const pesoAlto = 14000 / (h * h), pesoLado = 1500 / (w * w);
    const costo = (i: number, s: number, tope: number) => {
      const x = i % w, y = (i / w) | 0, sx = s % w, sy = (s / w) | 0;
      let d = ((sy - y) * (sy - y) * pesoAlto + (sx - x) * (sx - x) * pesoLado) * 49;
      for (let b = -R; b <= R; b++) {
        if (y + b < 0 || y + b >= h) { d += 7 * 900; continue; }
        for (let a = -R; a <= R; a++) {
          if (x + a < 0 || x + a >= w) { d += 900; continue; }
          const p = ((y + b) * w + x + a) * 3, q = ((sy + b) * w + sx + a) * 3;
          const r = c[p] - c[q], g = c[p + 1] - c[q + 1], z = c[p + 2] - c[q + 2];
          d += r * r + g * g + z * z;
        }
        if (d > tope) return d;
      }
      return d;
    };
    const hueco: number[] = [];
    for (const i of meta) if (m[i]) hueco.push(i);
    const pintar = (nitido: boolean, costos?: Float32Array) => {
      const nuevo = new Float32Array(hueco.length * 3);
      hueco.forEach((i, k) => {
        const x = i % w, y = (i / w) | 0;
        let r = 0, g = 0, z = 0, t = 0;
        if (nitido) {
          const p = nn[i] * 3;
          r = c[p]; g = c[p + 1]; z = c[p + 2]; t = 1;
        } else for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const vx = x + a, vy = y + b;
          if (vx < 0 || vy < 0 || vx >= w || vy >= h) continue;
          const j = vy * w + vx, s = nn[j];
          if (s < 0) continue;
          const p = (s - b * w - a) * 3, e = costos ? Math.exp(-costos[j] / 49 / 90) + 1e-6 : 1;
          r += c[p] * e; g += c[p + 1] * e; z += c[p + 2] * e; t += e;
        }
        nuevo[k * 3] = r / t; nuevo[k * 3 + 1] = g / t; nuevo[k * 3 + 2] = z / t;
      });
      hueco.forEach((i, k) => { c[i * 3] = nuevo[k * 3]; c[i * 3 + 1] = nuevo[k * 3 + 1]; c[i * 3 + 2] = nuevo[k * 3 + 2]; });
    };
    if (nivel === 0) {
      // En la imagen más chica se avanza desde el borde hacia adentro, buscando en toda la foto.
      const falta = Uint8Array.from(m);
      let quedan = hueco;
      while (quedan.length) {
        const capa = quedan.filter((i) => {
          const x = i % w;
          return (x > 0 && !falta[i - 1]) || (x < w - 1 && !falta[i + 1]) || (i >= w && !falta[i - w]) || (i + w < w * h && !falta[i + w]);
        });
        if (!capa.length) break;
        for (const i of capa) {
          const x = i % w, y = (i / w) | 0, vecinos: number[] = [];
          for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++)
            if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !falta[i + b * w + a]) vecinos.push(b * w + a);
          let mejor = Infinity;
          for (const s of libres) {
            const sx = s % w, sy = (s / w) | 0;
            let d = ((sy - y) * (sy - y) * pesoAlto + (sx - x) * (sx - x) * pesoLado) * vecinos.length;
            for (const v of vecinos) {
              const p = (i + v) * 3, q = (s + v) * 3, r = c[p] - c[q], g = c[p + 1] - c[q + 1], z = c[p + 2] - c[q + 2];
              d += r * r + g * g + z * z;
              if (d > mejor) break;
            }
            if (d < mejor) { mejor = d; nn[i] = s; }
          }
        }
        for (const i of capa) {
          for (let q = 0; q < 3; q++) c[i * 3 + q] = c[nn[i] * 3 + q];
          falta[i] = 0;
        }
        quedan = quedan.filter((i) => falta[i]);
      }
    } else pintar(false);
    const vueltas = ultimo ? 1 : nivel === 0 ? 4 : Math.max(2, 8 - nivel * 2);
    const costos = new Float32Array(w * h);
    for (let v = 0; v < vueltas; v++) {
      for (const i of meta) costos[i] = costo(i, nn[i], Infinity);
      for (let pasada = 0; pasada < (ultimo ? 2 : 4); pasada++) {
        const ida = pasada % 2 === 0, d = ida ? -1 : 1;
        for (let k = 0; k < meta.length; k++) {
          const i = meta[ida ? k : meta.length - 1 - k], x = i % w, y = (i / w) | 0;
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
          for (let r = ultimo ? 8 : Math.max(w, h); r >= 1; r /= 2)
            probar(((s % w) + (azar() * 2 - 1) * r) | 0, (((s / w) | 0) + (azar() * 2 - 1) * r) | 0);
          nn[i] = s;
          costos[i] = mejor;
        }
      }
      // La última vuelta copia puntos enteros en vez de promediar: así no queda borroso.
      pintar(v === vueltas - 1, costos);
      avisar((nivel + (v + 1) / vueltas) / niveles.length);
    }
    mapa = nn;
    previo = n;
  });

  const salida = new Uint8ClampedArray(img.data);
  for (let i = 0; i < W * H; i++) if (mascara[i]) for (let q = 0; q < 3; q++) salida[i * 4 + q] = base.c[i * 3 + q];
  return salida;
}
