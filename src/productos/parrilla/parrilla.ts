import type { Pieza, Punto } from '../../comun/pieza';
import { bandeja } from './piezas/bandeja';
import { rejillaRedonda } from './piezas/rejillaRedonda';
import { rejillaV } from './piezas/rejillaV';
import { canaleta } from './piezas/canaleta';
import { elevador } from './piezas/elevador';
import { campana } from './piezas/campana';
import { espiedo } from './piezas/espiedo';
import { rodillos } from './piezas/rodillos';
import { canastillo } from './piezas/canastillo';
import { plancha } from './piezas/plancha';
import { meson } from './piezas/meson';

export const piezas = [
  bandeja, rejillaRedonda, rejillaV, canaleta, elevador, campana,
  espiedo, rodillos, canastillo, plancha, meson,
];

// Tamaño estándar: 900 x 500 mm con 3 espacios. Centro de cada espacio:
export const espacios: Punto[] = [[-300, 0, 0], [0, 0, 0], [300, 0, 0]];

// Piezas fijas que se muestran siempre (por ahora).
export const fijas = [bandeja, elevador, espiedo, campana, meson];

// Piezas que el cliente puede poner en un espacio.
export const opciones = piezas.filter((p) => p.encaje.tipo === 'casete' && p !== canaleta);

// Armado de ejemplo con el que parte la vista.
export const seleccionInicial: (Pieza | undefined)[] = [rejillaV, rejillaRedonda, rodillos];

// Todo lo que va en un espacio: la pieza elegida y lo que ella incluye.
export function contenidoEspacio(pieza: Pieza | undefined): Pieza[] {
  if (!pieza) return [];
  const extra = piezas.find((p) => p.codigo === pieza.incluye);
  return extra ? [pieza, extra] : [pieza];
}
