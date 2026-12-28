import type { Pieza } from '../pieza';

const formato = new Intl.NumberFormat('es-CL', {
  style: 'currency', currency: 'CLP', maximumFractionDigits: 0,
});

export const pesos = (valor: number) => formato.format(valor);

export const total = (piezas: Pieza[], precios: Record<string, number>) =>
  piezas.reduce((suma, p) => suma + (precios[p.codigo] ?? 0), 0);
