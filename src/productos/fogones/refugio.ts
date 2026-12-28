import { armarFogon } from './fogon';
import { brasas } from './formas';
import { base } from './piezas/refugio/base';
import { camara } from './piezas/refugio/camara';
import { campana } from './piezas/refugio/campana';
import { chimenea } from './piezas/refugio/chimenea';
import { parrilla } from './piezas/refugio/parrilla';
import { cenicero } from './piezas/refugio/cenicero';

export const refugio = armarFogon(
  'F06', 'Refugio', [680, 490, 1629],
  [base, camara, campana, chimenea],
  { z: 449, dibujar: (g, z) => brasas(g, 240, 160, z, true) },
  [parrilla, cenicero],
  ['F06-05', 'F06-06'], false,
);
