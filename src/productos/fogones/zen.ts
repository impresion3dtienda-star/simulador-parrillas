import { armarFogon } from './fogon';
import { brasas } from './formas';
import { cubeta } from './piezas/zen/cubeta';
import { carcasa } from './piezas/zen/carcasa';
import { aroSuperior } from './piezas/zen/aroSuperior';
import { baseRetraida } from './piezas/zen/baseRetraida';
import { parrilla } from './piezas/zen/parrilla';
import { acentoBronce } from './piezas/zen/acentoBronce';

export const zen = armarFogon(
  'F02', 'Zen', [880, 880, 329],
  [cubeta, carcasa, aroSuperior, baseRetraida],
  { z: 78, dibujar: (g, z) => brasas(g, 335, 335, z) },
  [parrilla, acentoBronce],
  ['F02-06'],
);
