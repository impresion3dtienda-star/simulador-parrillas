import { armarFogon } from './fogon';
import { brasas } from './formas';
import { cubetaOval } from './piezas/nativo/cubetaOval';
import { baseApoyos } from './piezas/nativo/baseApoyos';
import { rejillaBrasas } from './piezas/nativo/rejillaBrasas';
import { miniParrilla } from './piezas/nativo/miniParrilla';
import { tapaOval } from './piezas/nativo/tapaOval';

export const nativo = armarFogon(
  'F03', 'Nativo', [1020, 700, 380],
  [cubetaOval, baseApoyos, rejillaBrasas],
  { z: 186, dibujar: (g, z) => brasas(g, 165, 150, z) },
  [miniParrilla, tapaOval],
  ['F03-04'], false,
);
