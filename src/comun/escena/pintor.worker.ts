import { calcular } from './recetas';

// Calcula las texturas en segundo plano, para no trabar la página.
self.onmessage = (e: MessageEvent<{ nombre: string; lado: number }>) => {
  const datos = calcular(e.data.nombre, e.data.lado);
  (self as unknown as Worker).postMessage({ nombre: e.data.nombre, ...datos },
    [datos.color.buffer, datos.normal.buffer, datos.aspero.buffer]);
};
