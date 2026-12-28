// Borrador: se congela la imagen, se pinta con el dedo lo que sobra y se rellena con lo de alrededor.
const ANCHO = 540; // la imagen se achica para rellenar rápido
const GROSOR = 44;

export function crearBorrador(caja: HTMLElement, fondo: HTMLCanvasElement, trazo: HTMLCanvasElement, senal: AbortSignal, alPintar: (hay: boolean) => void) {
  const f = fondo.getContext('2d')!, t = trazo.getContext('2d', { willReadFrequently: true })!;
  let puntos: [number, number][] = [], dedo: number | undefined, hay = false;
  let obra: Worker | undefined;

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
    if (dedo !== undefined || obra) return;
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

  // Devuelve dónde estaba lo borrado: el centro de su base, de 0 a 1 en la pantalla.
  async function borrar(): Promise<{ x: number; y: number } | undefined> {
    if (!hay || obra) return;
    const w = ANCHO, h = Math.round((ANCHO * fondo.height) / fondo.width);
    const chico = document.createElement('canvas');
    chico.width = w;
    chico.height = h;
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
    const trabajo = obra = new Worker(new URL('./rellenar-obra.ts', import.meta.url), { type: 'module' });
    try {
      const listo = await new Promise<Uint8ClampedArray>((si, no) => {
        trabajo.onmessage = (e) => si(e.data);
        trabajo.onerror = no;
        senal.addEventListener('abort', () => no(new Error('cerrada')), { once: true });
        trabajo.postMessage({ data, w, h, mascara });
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
      f.drawImage(chico, 0, 0, fondo.width, fondo.height);
      // Se descuenta medio pincel, que siempre se pasa del borde del objeto.
      return { x: (x0 + x1) / 2 / w, y: y1 / h - GROSOR / 2 / trazo.height };
    } finally {
      trabajo.terminate();
      obra = undefined;
    }
  }
  return { congelar, limpiar, borrar };
}
