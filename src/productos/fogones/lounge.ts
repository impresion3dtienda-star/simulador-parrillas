import { armarFogon } from './fogon';
import { brasas } from './formas';
import { marcoMesa } from './piezas/lounge/marcoMesa';
import { cubetaRectangular } from './piezas/lounge/cubetaRectangular';
import { cubiertaPerimetral } from './piezas/lounge/cubiertaPerimetral';
import { tapaCentral } from './piezas/lounge/tapaCentral';
import { parrilla } from './piezas/lounge/parrilla';
import { molduraBronce } from './piezas/lounge/molduraBronce';

export const lounge = armarFogon(
  'F04', 'Lounge', [1250, 760, 358],
  [marcoMesa, cubetaRectangular, cubiertaPerimetral],
  { z: 158, dibujar: (g, z) => brasas(g, 340, 185, z, true) },
  [tapaCentral, parrilla, molduraBronce],
  ['F04-06'], false,
);
