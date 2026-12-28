// Borrador: se congela la imagen, se pinta con el dedo lo que sobra y se rellena con lo de alrededor.
// Las líneas dicen dónde termina la pared y dónde termina el piso; se pueden mover.
import { proponerLineas, type Linea } from './rellenar';

const ANCHO = 540; // la imagen se achica para rellenar rápido
const GROSOR = 44;

export function crearBorrador(caja: HTMLElement, fondo: HTMLCanvasElement, trazo: HTMLCanvasElement, senal: AbortSignal, alPintar: (hay: boolean) => void, alSoltar: () => void) {
  const f = fondo.getContext('2d')!, t = trazo.getContext('2d', { willReadFrequently: true })!;
  let puntos: [number, number][] = [], dedo: number | undefined, hay = false;
  let obra: Worker | undefined;
  let trabajo: { antes: HTMLCanvasElement; data: Uint8ClampedArray; mascara: Uint8Array; w: number; h: number; x0: number; x1: number; y1: number } | undefined;
  let lineas: Linea[] = [], tomada: { linea: number; punta: number } | undefined;

  function congelar(video: HTMLVideoElement) {
    const { clientWidth: w, clientHeight: h } = caja, d = Math.min(devicePixelRatio, 2);
    fondo.width = Math.round(w * d);
    fondo.height = Math.round(h * d);
    const e = Math.max(fondo.width / video.videoWidth, fondo.height / video.videoHeight);
    const vw = video.videoWidth * e, vh = video.videoHeight * e;
    f.drawImage(video, (fondo.width - vw) / 2, (fondo.height - vh) / 2, vw, vh);
  }
  function limpiar() {
    trabajo = undefined;
    trazo.width = caja.clientWidth;
    trazo.height = caja.clientHeight;
    t.lineWidth = GROSOR;
    t.lineCap = t.lineJoin = 'round';
    t.strokeStyle = t.fillStyle = '#ff8a3d';
    puntos = [];
    dedo = undefined;
    hay = false;
    alPintar(false);
  }
  function linea() {
    t.beginPath();
    for (const [x, y] of puntos) t.lineTo(x, y);
    if (puntos.length === 1) t.lineTo(puntos[0][0] + 0.1, puntos[0][1]);
    t.stroke();
  }
  trazo.addEventListener('pointerdown', (e) => {
    if (dedo !== undefined || obra) return;
    if (trabajo) {
      const cerca = asas().map((a) => ({ ...a, d: Math.hypot(a.x - e.offsetX, a.y - e.offsetY) })).sort((a, b) => a.d - b.d)[0];
      if (!cerca || cerca.d > 60) return;
      tomada = cerca;
    }
    dedo = e.pointerId;
    trazo.setPointerCapture(dedo);
    if (trabajo) return;
    puntos = [[e.offsetX, e.offsetY]];
    linea();
  }, { signal: senal });
  trazo.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dedo) return;
    if (trabajo && tomada) {
      moverAsa(tomada, e.offsetY);
      return dibujarLineas();
    }
    puntos.push([e.offsetX, e.offsetY]);
    linea();
  }, { signal: senal });
  for (const n of ['pointerup', 'pointercancel'] as const) trazo.addEventListener(n, (e) => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    if (trabajo) {
      tomada = undefined;
      return alSoltar();
    }
    // Si encerró el objeto con un círculo, se pinta también lo de adentro.
    const xs = puntos.map((p) => p[0]), ys = puntos.map((p) => p[1]), a = puntos[0], b = puntos[puntos.length - 1];
    const porte = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (porte > 90 && Math.hypot(a[0] - b[0], a[1] - b[1]) < porte * 0.3) {
      t.beginPath();
      for (const [x, y] of puntos) t.lineTo(x, y);
      t.fill();
    }
    hay = true;
    alPintar(true);
  }, { signal: senal });

  // Las asas van a los lados de lo borrado, sin salirse de la pantalla.
  function asas() {
    if (!trabajo) return [];
    const W = trazo.width, k = W / trabajo.w, { w, x0, x1 } = trabajo;
    const xs = [Math.max(26, x0 * k - 14), Math.min(W - 26, x1 * k + 14)];
    return lineas.flatMap(([a, b], linea) => xs.map((x, punta) => ({ linea, punta, x, y: (a + ((b - a) * x) / k / w) * k })));
  }
  function moverAsa(cual: { linea: number; punta: number }, y: number) {
    const k = trazo.width / trabajo!.w, [a, b] = asas().filter((o) => o.linea === cual.linea);
    (cual.punta ? b : a).y = Math.min(trazo.height - 10, Math.max(10, y));
    const m = (b.y - a.y) / (b.x - a.x);
    lineas[cual.linea] = [(a.y - m * a.x) / k, (a.y + m * (trazo.width - a.x)) / k];
  }
  function dibujarLineas() {
    t.clearRect(0, 0, trazo.width, trazo.height);
    const p = asas();
    for (let l = 0; l < lineas.length; l++) {
      const [a, b] = p.filter((o) => o.linea === l);
      t.lineWidth = 3;
      t.beginPath();
      t.moveTo(a.x, a.y);
      t.lineTo(b.x, b.y);
      t.stroke();
      for (const o of [a, b]) {
        t.beginPath();
        t.arc(o.x, o.y, 15, 0, 7);
        t.fill();
        t.fillStyle = '#1a1008';
        t.font = '700 16px system-ui, sans-serif';
        t.textAlign = 'center';
        t.textBaseline = 'middle';
        t.fillText('↕', o.x, o.y + 1);
        t.fillStyle = '#ff8a3d';
      }
    }
  }

  // Prepara la zona pintada y propone las líneas.
  function preparar() {
    if (!hay) return;
    const w = ANCHO, h = Math.round((ANCHO * fondo.height) / fondo.width);
    const chico = document.createElement('canvas'), antes = document.createElement('canvas');
    chico.width = w;
    chico.height = h;
    antes.width = fondo.width;
    antes.height = fondo.height;
    antes.getContext('2d')!.drawImage(fondo, 0, 0);
    const c = chico.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(trazo, 0, 0, w, h);
    const pintado = c.getImageData(0, 0, w, h).data, mascara = new Uint8Array(w * h);
    let x0 = w, x1 = 0, y1 = 0;
    for (let i = 0; i < w * h; i++) if (pintado[i * 4 + 3] > 60) {
      mascara[i] = 1;
      x0 = Math.min(x0, i % w);
      x1 = Math.max(x1, i % w);
      y1 = Math.max(y1, (i / w) | 0);
    }
    c.clearRect(0, 0, w, h);
    c.drawImage(fondo, 0, 0, w, h);
    const { data } = c.getImageData(0, 0, w, h);
    lineas = proponerLineas({ data, w, h }, mascara);
    trabajo = { antes, data, mascara, w, h, x0, x1, y1 };
    if (lineas.length === 1) otraLinea(true);
    dibujarLineas();
  }
  // Una línea: pared y piso. Dos: además, el borde donde el piso cambia (por ejemplo, a pasto).
  function cambiarLineas() {
    if (!trabajo) return;
    if (lineas.length > 1) lineas.pop();
    else otraLinea();
    dibujarLineas();
  }
  function otraLinea(soloPared = false) {
    if (!trabajo) return;
    // Si la que hay está casi en la base de lo borrado, es el borde del piso: falta la de la pared, más arriba.
    const l = lineas[0], w = trabajo.w, paso = trabajo.h * 0.08;
    const medio = l[0] + ((l[1] - l[0]) * (trabajo.x0 + trabajo.x1)) / 2 / w;
    if (medio > trabajo.y1 - paso * 1.5) lineas.unshift([l[0] - paso, l[1] - paso]);
    else if (!soloPared) lineas.push([l[0] + paso, l[1] + paso]);
  }
  const cuantas = () => lineas.length;
  function deshacer() {
    if (trabajo) f.drawImage(trabajo.antes, 0, 0);
  }
  // Dónde estaba lo borrado: el centro de su base, de 0 a 1 en la pantalla.
  // Se descuenta medio pincel, que siempre se pasa del borde del objeto.
  const lugar = () => trabajo && { x: (trabajo.x0 + trabajo.x1) / 2 / trabajo.w, y: trabajo.y1 / trabajo.h - GROSOR / 2 / trazo.height };

  async function borrar() {
    if (!trabajo || obra) return;
    const { antes, data, mascara, w, h } = trabajo;
    const chico = document.createElement('canvas');
    chico.width = w;
    chico.height = h;
    const c = chico.getContext('2d')!;
    const ayudante = obra = new Worker(new URL('./rellenar-obra.ts', import.meta.url), { type: 'module' });
    try {
      const listo = await new Promise<Uint8ClampedArray>((si, no) => {
        ayudante.onmessage = (e) => si(e.data);
        ayudante.onerror = no;
        senal.addEventListener('abort', () => no(new Error('cerrada')), { once: true });
        ayudante.postMessage({ data, w, h, mascara, lineas });
      });
      // Borde suave, para que no se note el parche.
      const parche = c.createImageData(w, h);
      parche.data.set(listo);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let n = 0, k = 0;
        for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
          if (x + a < 0 || y + b < 0 || x + a >= w || y + b >= h) continue;
          n++;
          k += mascara[(y + b) * w + x + a];
        }
        parche.data[(y * w + x) * 4 + 3] = (k / n) * 255;
      }
      c.putImageData(parche, 0, 0);
      f.imageSmoothingQuality = 'high';
      f.drawImage(antes, 0, 0);
      f.drawImage(chico, 0, 0, fondo.width, fondo.height);
    } finally {
      ayudante.terminate();
      obra = undefined;
    }
  }
  return { congelar, limpiar, preparar, borrar, deshacer, cambiarLineas, cuantas, lugar };
}
