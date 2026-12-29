import type { Pieza } from '../pieza';

const formato = new Intl.NumberFormat('es-CL', {
  style: 'currency', currency: 'CLP', maximumFractionDigits: 0,
});

export const pesos = (valor: number) => formato.format(valor);

export const total = (piezas: Pieza[], precios: Record<string, number>) =>
  piezas.reduce((suma, p) => suma + (precios[p.codigo] ?? 0), 0);

export interface Cotizacion {
  modelo: string;
  lineas: { nombre: string; detalle: string; valor: string }[];
  total: string;
  monto: number;
  // IVA, entrega, garantía y vigencia.
  condiciones?: string[];
  // Lo que el cliente quiso contar de sí mismo, una línea por dato.
  cliente?: string[];
}

export const AVISO = 'Cotización referencial con precios de ejemplo. Diseño y medidas por confirmar.';

export function mensajeWhatsapp(numero: string, c: Cotizacion) {
  const texto = [
    'Hola, quiero cotizar este pedido:',
    c.modelo,
    '',
    ...c.lineas.map((l) => `• ${l.nombre} (${l.detalle}): ${l.valor}`),
    '',
    `Total referencial: ${c.total}`,
    ...(c.condiciones?.length ? ['', ...c.condiciones] : []),
    ...(c.cliente?.length ? ['', ...c.cliente] : []),
  ].join('\n');
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
