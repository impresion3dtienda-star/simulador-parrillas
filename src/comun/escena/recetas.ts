// Recetas de cada superficie: altura, color y aspereza punto por punto.
type Color = [number, number, number];
type Punto = { alto: number; color: Color; rugoso: number };

const azar = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974634777);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const resto = (a: number, n: number) => ((a % n) + n) % n;
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mezcla = (a: Color, b: Color, t: number): Color =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const luz = (c: Color, f: number): Color => [c[0] * f, c[1] * f, c[2] * f];
const hex = (h: string): Color => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

function ruido(u: number, v: number, px: number, py: number, s: number) {
  const x = u * px, y = v * py;
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = suave(0, 1, x - ix), fy = suave(0, 1, y - iy);
  const a = azar(resto(ix, px), resto(iy, py), s), b = azar(resto(ix + 1, px), resto(iy, py), s);
  const c = azar(resto(ix, px), resto(iy + 1, py), s), d = azar(resto(ix + 1, px), resto(iy + 1, py), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function nube(u: number, v: number, px: number, py: number, octavas: number, s: number) {
  let total = 0, peso = 0.5;
  for (let i = 0; i < octavas; i++) {
    total += ruido(u, v, px << i, py << i, s + i) * peso;
    peso /= 2;
  }
  return total / (1 - peso * 2);
}
// Piedras: distancia al borde y número de cada una.
function celdas(u: number, v: number, px: number, py: number, s: number) {
  const x = u * px, y = v * py, ix = Math.floor(x), iy = Math.floor(y);
  let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const cx = resto(ix + i, px), cy = resto(iy + j, py);
      const dx = ix + i + 0.15 + azar(cx, cy, s) * 0.7 - x;
      const dy = iy + j + 0.15 + azar(cx, cy, s + 1) * 0.7 - y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; id = azar(cx, cy, s + 2); } else if (d < d2) d2 = d;
    }
  return { borde: d2 - d1, id };
}

export interface Receta { escala: number; relieve: number; fibra: boolean; pintar: (u: number, v: number) => Punto }
const crear = (escala: number, relieve: number, fibra: boolean, pintar: Receta['pintar']): Receta =>
  ({ escala, relieve, fibra, pintar });
const elegir = (tonos: Color[], id: number) => tonos[Math.floor(id * 0.999 * tonos.length)];

const vetas = (claro: Color, oscuro: Color, relieve: number, escala: number, grietas = 1) => crear(escala, relieve, true, (u, v) => {
  const onda = nube(u, v, 3, 1, 3, 71) * 0.22;
  const anillo = Math.abs(Math.sin((u + onda) * Math.PI * 14));
  const fina = nube(u, v, 90, 3, 2, 75);
  const grieta = suave(0.72, 0.8, nube(u, v, 40, 2, 2, 79)) * grietas;
  const t = anillo * 0.45 + fina * 0.55;
  return { alto: fina * 0.5 + anillo * 0.25 - grieta, color: luz(mezcla(oscuro, claro, t), 1 - grieta * 0.55), rugoso: 0.62 + fina * 0.25 };
});

const estuco = (color: string) => crear(2, 0.6, false, (u, v) => {
  const paleta = nube(u, v, 5, 6, 4, 191), grano = nube(u, v, 70, 70, 3, 193);
  return { alto: paleta * 0.5 + grano * 0.3, color: luz(hex(color), 0.9 + paleta * 0.1 + grano * 0.06), rugoso: 0.92 };
});
const guijarros = (tonos: string[]) => crear(1.3, 3.4, false, (u, v) => {
  const { borde, id } = celdas(u + (nube(u, v, 20, 20, 2, 83) - 0.5) * 0.03, v, 62, 62, 81), cara = suave(0, 0.45, borde);
  return { alto: cara, color: luz(elegir(tonos.map(hex), id), 0.6 + cara * 0.5 + nube(u, v, 5, 5, 3, 85) * 0.15), rugoso: 0.95 };
});
const tablones = (oscuro: string, claro: string, contraste: number) => crear(1.12, 4, false, (u, v) => {
  const n = Math.floor(v * 8), y = v * 8 - n, cara = suave(0.01, 0.04, Math.min(y, 1 - y)), tono = azar(n, 3, 61);
  const veta = nube(u + tono, v, 3, 110, 2, 63);
  return { alto: cara * 1.4 + veta * 0.2, color: luz(mezcla(hex(oscuro), hex(claro), veta * contraste + tono * (1 - contraste)), 0.22 + cara * 0.78), rugoso: 0.7 + veta * 0.15 };
});

const piedras = ['#9c9080', '#857a6c', '#aa9c86', '#766e64', '#94866f', '#8a8178'].map(hex);
const ladrillos = ['#93614b', '#a27159', '#7f5241', '#a98268', '#735044', '#98694f'].map(hex);
const gris = ['#8d8880', '#7c7871', '#999287', '#86807a', '#a19a8d'].map(hex);

const recetas: Record<string, Receta> = {
  // Muro de piedra de campo.
  piedra: crear(1.7, 4.5, false, (u, v) => {
    const du = (nube(u, v, 6, 6, 3, 5) - 0.5) * 0.05;
    const { borde, id } = celdas(u + du, v - du, 7, 12, 11);
    const grano = nube(u, v, 24, 24, 4, 21), cara = suave(0.04, 0.26, borde);
    const c = luz(mezcla(elegir(piedras, id), hex('#b3a07c'), nube(u, v, 5, 5, 3, 31) * 0.4), 0.62 + grano * 0.72);
    return { alto: cara * (0.8 + id * 0.5) + grano * 0.35, color: mezcla(luz(hex('#8b7d68'), 0.6 + grano * 0.5), c, cara), rugoso: 0.92 };
  }),
  // Lajas del suelo.
  lajas: crear(2.8, 3.2, false, (u, v) => {
    const du = (nube(u, v, 8, 8, 3, 6) - 0.5) * 0.04;
    const { borde, id } = celdas(u + du, v + du, 8, 8, 41);
    const grano = nube(u, v, 20, 20, 5, 43), cara = suave(0.035, 0.1, borde);
    const junta = mezcla(hex('#5c5a3c'), hex('#6f6550'), grano);
    return { alto: cara * (0.7 + id * 0.15) + grano * 0.22, color: mezcla(junta, luz(elegir(gris, id), 0.68 + grano * 0.62), cara), rugoso: 0.95 - cara * 0.22 };
  }),
  ladrillo: crear(1, 3.6, false, (u, v) => {
    const t = (nube(u, v, 16, 16, 3, 8) - 0.5) * 0.012;
    const fila = Math.floor((v + t) * 12), y = (v + t) * 12 - fila;
    const x0 = (u + t) * 4 + (resto(fila, 2) ? 0.5 : 0), col = Math.floor(x0), x = x0 - col;
    const id = azar(resto(col, 4), resto(fila, 12), 9);
    const cara = suave(0.012, 0.045, Math.min(Math.min(x, 1 - x), Math.min(y, 1 - y) / 3));
    const grano = nube(u, v, 40, 40, 4, 17), mancha = nube(u, v, 4, 4, 3, 19);
    const c = luz(elegir(ladrillos, id), 0.62 + grano * 0.5 + mancha * 0.28);
    return { alto: cara * (0.8 + id * 0.25) + grano * 0.3, color: mezcla(luz(hex('#a89a86'), 0.6 + grano * 0.6), c, cara), rugoso: 0.93 };
  }),
  // Pastelones de greda para el piso.
  greda: crear(1.2, 3, false, (u, v) => {
    const cx = Math.floor(u * 4), cy = Math.floor(v * 4), x = u * 4 - cx, y = v * 4 - cy;
    const cara = suave(0.012, 0.04, Math.min(x, 1 - x, y, 1 - y));
    const grano = nube(u, v, 24, 24, 4, 27), mancha = nube(u, v, 5, 5, 3, 29);
    const c = mezcla(hex('#84583f'), hex('#a9826a'), azar(cx, cy, 33) * 0.55 + mancha * 0.45);
    return { alto: cara + grano * 0.15, color: mezcla(hex('#8d7f6c'), luz(c, 0.72 + grano * 0.45), cara), rugoso: 0.9 - cara * (0.15 + mancha * 0.25) };
  }),
  // Adobe encalado.
  adobe: crear(2.2, 5, false, (u, v) => {
    const paleta = nube(u, v, 5, 9, 4, 51), grano = nube(u, v, 50, 50, 3, 53), mancha = nube(u, v, 3, 3, 4, 57);
    return { alto: paleta * 1.2 + grano * 0.22, color: luz(mezcla(hex('#e6d8bf'), hex('#c9b08a'), suave(0.45, 0.75, mancha)), 0.86 + grano * 0.2), rugoso: 0.95 };
  }),
  // Tablas de terraza, con separación.
  tablas: crear(1.12, 5, false, (u, v) => {
    const n = Math.floor(v * 8), y = v * 8 - n;
    const cara = suave(0.015, 0.06, Math.min(y, 1 - y)), tono = azar(n, 3, 61);
    const veta = nube(u + tono, v, 3, 110, 2, 63), nudo = nube(u + tono, v, 4, 24, 3, 65);
    const c = luz(mezcla(hex('#6d4d34'), hex('#a88460'), veta * 0.6 + nudo * 0.4), 0.78 + tono * 0.36);
    return { alto: cara * 1.4 + veta * 0.35, color: luz(c, 0.18 + cara * 0.82), rugoso: 0.72 + veta * 0.2 };
  }),
  gravilla: crear(1.3, 4, false, (u, v) => {
    const { borde, id } = celdas(u + (nube(u, v, 20, 20, 2, 83) - 0.5) * 0.03, v, 62, 62, 81);
    const cara = suave(0, 0.45, borde);
    return { alto: cara, color: luz(elegir(piedras, id), 0.55 + cara * 0.6 + nube(u, v, 5, 5, 3, 85) * 0.35), rugoso: 0.95 };
  }),
  pasto: crear(3, 3, false, (u, v) => {
    const a = nube(u, v, 6, 6, 5, 91), b = nube(u, v, 60, 60, 2, 93);
    return { alto: b, color: luz(mezcla(hex('#3f4c22'), hex('#76783e'), a), 0.55 + b * 0.75), rugoso: 1 };
  }),
  corteza: crear(0.6, 8, false, (u, v) => {
    const g = nube(u + nube(u, v, 4, 4, 3, 97) * 0.12, v, 14, 3, 4, 99);
    const surco = suave(0.35, 0.6, g);
    return { alto: surco, color: mezcla(hex('#2f241b'), hex('#7d6853'), surco * (0.6 + g * 0.5)), rugoso: 1 };
  }),
  roble: vetas(hex('#a87c50'), hex('#5f3f26'), 2.2, 0.7),
  maderaVieja: vetas(hex('#8d755c'), hex('#443325'), 4, 0.8),
  barro: crear(0.5, 2, false, (u, v) => {
    const a = nube(u, v, 3, 12, 4, 101), b = nube(u, v, 40, 40, 2, 103);
    return { alto: a * 0.5 + b * 0.3, color: luz(mezcla(hex('#96523a'), hex('#bd7d5a'), a), 0.8 + b * 0.35), rugoso: 0.9 };
  }),
  carne: crear(0.25, 5, false, (u, v) => {
    const a = nube(u, v, 5, 5, 4, 111), b = nube(u, v, 24, 24, 3, 113);
    const dorado = suave(0.3, 0.7, a);
    return { alto: b + a * 0.6, color: luz(mezcla(hex('#3d1a0e'), hex('#a5582c'), dorado), 0.6 + b * 0.7), rugoso: 0.32 + b * 0.35 };
  }),

  // --- Moderno
  hormigon: crear(2.4, 1.1, false, (u, v) => {
    const nubes = nube(u, v, 3, 3, 5, 121), grano = nube(u, v, 60, 60, 3, 123), poro = suave(0.83, 0.9, ruido(u, v, 190, 190, 125)) * suave(0.5, 0.65, ruido(u, v, 9, 9, 127));
    return { alto: grano * 0.3 - poro * 0.6, color: luz(mezcla(hex('#84837f'), hex('#a9a7a2'), suave(0.25, 0.75, nubes)), (0.9 + grano * 0.18) * (1 - poro * 0.3)), rugoso: 0.72 + nubes * 0.2 };
  }),
  porcelanato: crear(1.2, 1.2, false, (u, v) => {
    const fila = Math.floor(v * 2), y = v * 2 - fila;
    const cara = suave(0.002, 0.007, Math.min(Math.min(u, 1 - u), Math.min(y, 1 - y) / 2));
    const nubes = nube(u, v, 3, 4, 5, 131 + fila);
    return { alto: cara, color: mezcla(hex('#5c5b58'), luz(mezcla(hex('#8d8b86'), hex('#aaa7a0'), nubes), 0.97 + fila * 0.05), cara), rugoso: 0.5 + nubes * 0.18 };
  }),
  estuco: estuco('#e8e5de'),
  nogal: vetas(hex('#b98a5c'), hex('#83593a'), 0.9, 0.9, 0),
  deck: tablones('#76695c', '#a89a8b', 0.7),
  gravillaClara: guijarros(['#cfc9bc', '#bdb7ab', '#dcd6c8', '#aea89c', '#d2c9b6']),
  cesped: crear(3, 2, false, (u, v) => {
    const a = nube(u, v, 5, 5, 4, 141), b = nube(u, v, 70, 70, 2, 143);
    return { alto: b, color: luz(mezcla(hex('#48602a'), hex('#6a8038'), a), 0.62 + b * 0.62), rugoso: 1 };
  }),
  // --- Clásico
  estucoCrema: estuco('#e6d4b0'),
  damero: crear(1, 1, false, (u, v) => {
    const a = (u + v) * 2, b = (u - v) * 2, x = a - Math.floor(a), y = b - Math.floor(b);
    const par = resto(Math.floor(a) + Math.floor(b), 2), cara = suave(0.006, 0.016, Math.min(x, 1 - x, y, 1 - y));
    const vena = suave(0.045, 0, Math.abs(nube(u, v, 5, 5, 5, 151 + par) - 0.5));
    const c = par ? mezcla(hex('#d9cfbd'), hex('#b5a78f'), vena * 0.6) : mezcla(hex('#4d4e4b'), hex('#8c8b85'), vena * 0.45);
    return { alto: cara, color: mezcla(hex('#8f8674'), c, cara), rugoso: 0.36 + (1 - cara) * 0.5 };
  }),
  caliza: crear(1.8, 1.8, false, (u, v) => {
    const fila = Math.floor(v * 6), y = v * 6 - fila, x0 = u * 2 + (fila % 2 ? 0.5 : 0) , col = Math.floor(x0), x = x0 - col;
    const id = azar(resto(col, 2), fila, 161), cara = suave(0.004, 0.014, Math.min(Math.min(x, 1 - x) * 1.0, Math.min(y, 1 - y) * 0.4));
    const grano = nube(u, v, 40, 40, 4, 163), nubes = nube(u, v, 6, 6, 4, 165);
    const c = luz(mezcla(hex('#c9b896'), hex('#dfd2b8'), id * 0.5 + nubes * 0.5), 0.85 + grano * 0.24);
    return { alto: cara + grano * 0.2, color: mezcla(hex('#9d8f76'), c, cara), rugoso: 0.86 };
  }),
  marmol: crear(1.6, 0.3, false, (u, v) => {
    const d = nube(u, v, 4, 4, 4, 171) * 0.5, vena = suave(0.03, 0, Math.abs(nube(u + d, v, 3, 5, 5, 173) - 0.5));
    return { alto: 0, color: mezcla(hex('#e6e2da'), hex('#8f8e8c'), vena * 0.55 + nube(u, v, 3, 3, 3, 175) * 0.15), rugoso: 0.24 };
  }),
  pizarra: crear(1.2, 4, false, (u, v) => {
    const fila = Math.floor(v * 8), y = v * 8 - fila, x0 = u * 6 + (fila % 2 ? 0.5 : 0), col = Math.floor(x0), x = x0 - col;
    const id = azar(resto(col, 6), fila, 181), cara = suave(0.01, 0.04, Math.min(x, 1 - x)) * suave(0, 0.06, y);
    const grano = nube(u, v, 30, 30, 3, 183);
    return { alto: cara * (1 - y * 0.5) + grano * 0.15, color: luz(mezcla(hex('#4b525a'), hex('#747a80'), id), (0.4 + cara * 0.6) * (0.8 + grano * 0.4)), rugoso: 0.72 };
  }),
};

export const medidas = (nombre: string) => recetas[nombre];

export function calcular(nombre: string, N: number) {
  const { relieve, pintar } = recetas[nombre];
  const color = new Uint8Array(N * N * 4), normal = new Uint8Array(N * N * 4), aspero = new Uint8Array(N * N * 4);
  const alto = new Float32Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x, p = pintar(x / N, y / N);
      alto[i] = p.alto;
      for (let k = 0; k < 3; k++) color[i * 4 + k] = Math.max(0, Math.min(255, p.color[k]));
      aspero[i * 4 + 1] = Math.max(0, Math.min(255, p.rugoso * 255));
      color[i * 4 + 3] = aspero[i * 4 + 3] = 255;
    }
  const f = (relieve * N) / 512;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = (alto[y * N + resto(x - 1, N)] - alto[y * N + ((x + 1) % N)]) * f;
      const dy = (alto[resto(y - 1, N) * N + x] - alto[((y + 1) % N) * N + x]) * f;
      const l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
      normal[i] = (dx / l) * 127 + 128;
      normal[i + 1] = (dy / l) * 127 + 128;
      normal[i + 2] = (1 / l) * 127 + 128;
      normal[i + 3] = 255;
    }
  return { color, normal, aspero };
}
