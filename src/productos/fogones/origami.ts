import { armarFogon } from './fogon';
import { brasas } from './formas';
import { cubetaOctogonal } from './piezas/origami/cubetaOctogonal';
import { basePatas } from './piezas/origami/basePatas';
import { rejillaBrasas } from './piezas/origami/rejillaBrasas';
import { parrilla } from './piezas/origami/parrilla';
import { cenicero } from './piezas/origami/cenicero';
import { tapa } from './piezas/origami/tapa';

export const origami = armarFogon(
  'F01', 'Origami', [800, 800, 358],
  [cubetaOctogonal, basePatas, rejillaBrasas],
  { z: 176, dibujar: (g, z) => brasas(g, 200, 200, z) },
  [parrilla, cenicero, tapa],
  ['F01-04', 'F01-05'],
);
