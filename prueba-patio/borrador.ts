// Borrador: se congela la imagen, se pinta con el dedo lo que sobra y la inteligencia artificial
// completa lo que había detrás (rellenar-obra.ts), todo dentro del teléfono.
import type { Aviso, Pedido } from './rellenar-obra';

const LADO = 512; // tamaño con que trabaja el modelo
const GROSOR = 44;

// Si la página se cierra sola, queda anotado en qué paso iba para avisar al volver.
const NOTA = 'borrador-paso';
const anotar = (paso?: string) => {
  try {
    if (paso) localStorage.setItem(NOTA, paso);
    else localStorage.removeItem(NOTA);
  } catch { /* navegación privada */ }
};
export function pasoInterrumpido() {
  try {
    const paso = localStorage.getItem(NOTA);
    localStorage.removeItem(NOTA);
    return paso;
  } catch { return null; }
}
addEventListener('pagehide', () => anotar());

export function crearBorrador(caja: HTMLElement, fondo: HTMLCanvasElement, trazo: HTMLCanvasElement, senal: AbortSignal, alPintar: (hay: boolean) => void) {
  const f = fondo.getContext('2d')!, t = trazo.getContext('2d', { willReadFrequently: true })!;
  let puntos: [number, number][] = [], dedo: number | undefined, hay = false;
  let ocupado = false;

  function congelar(video: HTMLVideoElement) {
    const { clientWidth: w, clientHeight: h } = caja, d = Math.min(devicePixelRatio, 2);
    fondo.width = Math.round(w * d);
    fondo.height = Math.round(h * d);
    const e = Math.max(fondo.width / video.videoWidth, fondo.height / video.videoHeight);
    const vw = video.videoWidth * e, vh = video.videoHeight * e;
    f.drawImage(video, (fondo.width - vw) / 2, (fondo.height - vh) / 2, vw, vh);
  }
  function limpiar() {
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
    if (dedo !== undefined || ocupado) return;
    dedo = e.pointerId;
    trazo.setPointerCapture(dedo);
    puntos = [[e.offsetX, e.offsetY]];
    linea();
  }, { signal: senal });
  trazo.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dedo) return;
    puntos.push([e.offsetX, e.offsetY]);
    linea();
  }, { signal: senal });
  for (const n of ['pointerup', 'pointercancel'] as const) trazo.addEventListener(n, (e) => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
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

  // El modelo se carga una sola vez, en cuanto se va a usar.
  let obra: Worker | undefined, lista: Promise<void> | undefined;
  let alAvanzar: (parte: number) => void = () => {};
  const pedir = <T extends Aviso['tipo']>(pedido: Pedido, espera: T) => new Promise<Extract<Aviso, { tipo: T }>>((si, no) => {
    const o = obra!;
    o.onmessage = ({ data }: MessageEvent<Aviso>) => {
      if (data.tipo === 'avance') alAvanzar(data.parte);
      else if (data.tipo === 'error') no(new Error(data.texto));
      else if (data.tipo === espera) si(data as Extract<Aviso, { tipo: T }>);
    };
    o.onerror = (e) => no(new Error(e.message || 'No partió el borrador'));
    o.postMessage(pedido);
  });
  function preparar() {
    if (lista) return lista;
    obra = new Worker(new URL('./rellenar-obra.ts', import.meta.url), { type: 'module' });
    lista = pedir({ tipo: 'preparar', modelo: new URL('ia/lama.onnx', document.baseURI).href }, 'lista').then(() => {});
    anotar('preparando');
    lista.then(() => anotar('listo para borrar'), soltar);
    return lista;
  }
  // Devuelve la memoria. Si se vuelve a usar, se carga de nuevo desde el teléfono, sin descargar.
  function soltar() {
    obra?.terminate();
    obra = lista = undefined;
    anotar();
  }
  senal.addEventListener('abort', soltar);

  // Lo borrado hasta ahora: sirve para volver atrás y para saber dónde poner la parrilla.
  let antes: HTMLCanvasElement | undefined, zona = { x0: 1, x1: 0, y1: 0 };
  function empezar() {
    antes = document.createElement('canvas');
    antes.width = fondo.width;
    antes.height = fondo.height;
    antes.getContext('2d')!.drawImage(fondo, 0, 0);
    zona = { x0: 1, x1: 0, y1: 0 };
    limpiar();
  }
  const deshacer = () => { if (antes) f.drawImage(antes, 0, 0); };
  // Centro de la base de lo borrado, de 0 a 1. Se descuenta medio pincel, que siempre se pasa del borde.
  const lugar = () => (zona.y1 ? { x: (zona.x0 + zona.x1) / 2, y: zona.y1 - GROSOR / 2 / trazo.height } : undefined);

  async function borrar(avisar: (texto: string) => void) {
    if (!hay || ocupado) return;
    ocupado = true;
    try {
      const W = trazo.width, H = trazo.height, pintado = t.getImageData(0, 0, W, H).data;
      let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (let i = 0; i < W * H; i++) if (pintado[i * 4 + 3] > 60) {
        const x = i % W, y = (i / W) | 0;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      alAvanzar = (p) => avisar(`Preparando el borrador… ${Math.round(p * 100)} %`);
      avisar('Preparando el borrador…');
      await preparar();
      avisar('Borrando… puede tardar unos 20 segundos');
      anotar('borrando');
      // Recorte cuadrado, si cabe, con bastante alrededor para que se entienda el lugar.
      const lado = Math.max(x1 - x0, y1 - y0) * 1.7, w = Math.min(W, Math.max(lado, 260)), h = Math.min(H, Math.max(lado, 260));
      const x = Math.min(W - w, Math.max(0, (x0 + x1 - w) / 2)), y = Math.min(H - h, Math.max(0, (y0 + y1 - h) / 2));
      const chico = document.createElement('canvas');
      chico.width = chico.height = LADO;
      const c = chico.getContext('2d', { willReadFrequently: true })!;
      c.drawImage(trazo, x, y, w, h, 0, 0, LADO, LADO);
      const marca = c.getImageData(0, 0, LADO, LADO).data, mascara = new Uint8Array(LADO * LADO);
      for (let i = 0; i < mascara.length; i++) mascara[i] = marca[i * 4 + 3] ? 1 : 0;
      const k = fondo.width / W;
      c.drawImage(fondo, x * k, y * k, w * k, h * k, 0, 0, LADO, LADO);
      const { data } = await pedir({ tipo: 'borrar', data: c.getImageData(0, 0, LADO, LADO).data, mascara }, 'imagen');
      // Borde suave, para que no se note el parche.
      const parche = c.createImageData(LADO, LADO);
      parche.data.set(data);
      for (let b = 0; b < LADO; b++) for (let a = 0; a < LADO; a++) {
        let n = 0, s = 0;
        for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) {
          if (a + u < 0 || b + v < 0 || a + u >= LADO || b + v >= LADO) continue;
          n++;
          s += mascara[(b + v) * LADO + a + u];
        }
        parche.data[(b * LADO + a) * 4 + 3] = Math.min(1, (s / n) * 1.6) * 255;
      }
      c.putImageData(parche, 0, 0);
      f.imageSmoothingQuality = 'high';
      f.drawImage(chico, x * k, y * k, w * k, h * k);
      zona = { x0: Math.min(zona.x0, x0 / W), x1: Math.max(zona.x1, x1 / W), y1: Math.max(zona.y1, y1 / H) };
      limpiar();
      anotar('ya borrado');
    } finally {
      ocupado = false;
    }
  }
  return { congelar, empezar, preparar, soltar, borrar, deshacer, lugar };
}
