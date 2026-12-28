// Hace el relleno aparte, para que la pantalla no se quede pegada mientras tanto.
import { rellenar, type Linea } from './rellenar';

self.onmessage = (e: MessageEvent<{ data: Uint8ClampedArray; w: number; h: number; mascara: Uint8Array; lineas: Linea[] }>) => {
  const { data, w, h, mascara, lineas } = e.data;
  postMessage(rellenar({ data, w, h }, mascara, lineas));
};
