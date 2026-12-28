// Borra objetos con inteligencia artificial (LaMa) dentro del mismo teléfono. La foto no sale de aquí.
// Trabaja aparte para que la pantalla no se quede pegada.
import * as ort from 'onnxruntime-web/webgpu';
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import mjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';

const LADO = 512; // el modelo trabaja siempre con una imagen de 512 × 512
export type Pedido = { tipo: 'preparar'; modelo: string } | { tipo: 'borrar'; data: Uint8ClampedArray; mascara: Uint8Array };
export type Aviso =
  | { tipo: 'avance'; parte: number } | { tipo: 'lista'; motor: string }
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
  const total = 36931151, partes: Uint8Array[] = [];
  let van = 0;
  for (const lector = r.body.getReader(); ;) {
    const { done, value } = await lector.read();
    if (done) break;
    partes.push(value);
    van += value.length;
    decir({ tipo: 'avance', parte: Math.min(1, van / total) });
  }
  const todo = new Uint8Array(van);
  let p = 0;
  for (const t of partes) { todo.set(t, p); p += t.length; }
  await caja?.put(url, new Response(todo)).catch(() => {});
  return todo;
}

async function preparar(modelo: string) {
  if (sesion) return;
  ort.env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href, mjs: new URL(mjs, self.location.href).href };
  ort.env.logLevel = 'error';
  const datos = await bajar(modelo);
  const abrir = (motor: string) => ort.InferenceSession.create(datos, { executionProviders: [motor], extra: { session: { disable_quant_qdq: '1' } } });
  let motor = 'gpu' in navigator ? 'webgpu' : 'wasm';
  try {
    sesion = await abrir(motor);
  } catch (error) {
    if (motor === 'wasm') throw error;
    motor = 'wasm';
    sesion = await abrir(motor);
  }
  decir({ tipo: 'lista', motor });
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
