// Borra objetos con inteligencia artificial (LaMa) dentro del mismo teléfono. La foto no sale de aquí.
// Trabaja aparte para que la pantalla no se quede pegada.
// Se usa el motor simple (sin tarjeta gráfica): el otro hace que Safari de iOS 26 agote la memoria
// y cierre la página. https://github.com/microsoft/onnxruntime/issues/26827
import * as ort from 'onnxruntime-web/wasm';
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import mjs from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url';

const PESO = 36931151; // bytes de lama.onnx
const LADO = 512; // el modelo trabaja siempre con una imagen de 512 × 512
export type Pedido = { tipo: 'preparar'; modelo: string } | { tipo: 'borrar'; data: Uint8ClampedArray; mascara: Uint8Array };
export type Aviso =
  | { tipo: 'avance'; parte: number } | { tipo: 'lista' }
  | { tipo: 'imagen'; data: Uint8ClampedArray } | { tipo: 'error'; texto: string };

const decir = (a: Aviso) => postMessage(a);
let sesion: ort.InferenceSession | undefined;

async function bajar(url: string) {
  // Se guarda en el teléfono para no descargarlo cada vez.
  const caja = await caches.open('ia-1').catch(() => undefined);
  const guardado = await caja?.match(url);
  if (guardado) return new Uint8Array(await guardado.arrayBuffer());
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`descarga ${r.status}`);
  // Se escribe directo en su lugar definitivo, para no tener copias.
  const todo = new Uint8Array(PESO);
  let van = 0;
  for (const lector = r.body.getReader(); ;) {
    const { done, value } = await lector.read();
    if (done) break;
    todo.set(value, van);
    van += value.length;
    decir({ tipo: 'avance', parte: van / PESO });
  }
  if (van !== PESO) throw new Error('descarga incompleta');
  await caja?.put(url, new Response(todo)).catch(() => {});
  return todo;
}

async function preparar(modelo: string) {
  if (sesion) return;
  ort.env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href, mjs: new URL(mjs, self.location.href).href };
  ort.env.logLevel = 'error';
  ort.env.wasm.numThreads = 1;
  // Con estos ajustes el modelo queda comprimido en memoria: 350 MB en total, en vez de 940.
  sesion = await ort.InferenceSession.create(await bajar(modelo), {
    executionProviders: ['wasm'], enableCpuMemArena: false, enableMemPattern: false,
    extra: { session: { disable_prepacking: '1' } },
  });
  decir({ tipo: 'lista' });
}

async function borrar(data: Uint8ClampedArray, mascara: Uint8Array) {
  const n = LADO * LADO, imagen = new Float32Array(n * 3), hueco = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    hueco[i] = mascara[i] ? 1 : 0;
    for (let q = 0; q < 3; q++) imagen[q * n + i] = data[i * 4 + q] / 255;
  }
  const { output } = await sesion!.run({
    image: new ort.Tensor('float32', imagen, [1, 3, LADO, LADO]),
    mask: new ort.Tensor('float32', hueco, [1, 1, LADO, LADO]),
  });
  const s = (await output.getData()) as Float32Array, listo = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    for (let q = 0; q < 3; q++) listo[i * 4 + q] = s[q * n + i];
    listo[i * 4 + 3] = 255;
  }
  output.dispose();
  decir({ tipo: 'imagen', data: listo });
}

let cola = Promise.resolve();
self.onmessage = ({ data: p }: MessageEvent<Pedido>) => {
  cola = cola.then(() => (p.tipo === 'preparar' ? preparar(p.modelo) : borrar(p.data, p.mascara)))
    .catch((e) => { console.error(e); decir({ tipo: 'error', texto: String(e) }); });
};
