import { armarFogon } from './fogon';
import { brasas } from './formas';
import { paredExterior } from './piezas/zeroInox/paredExterior';
import { camaraInterior } from './piezas/zeroInox/camaraInterior';
import { aroSuperior } from './piezas/zeroInox/aroSuperior';
import { baseVentilada } from './piezas/zeroInox/baseVentilada';
import { rejillaBrasas } from './piezas/zeroInox/rejillaBrasas';
import { bandejaCeniza } from './piezas/zeroInox/bandejaCeniza';
import { parrilla } from './piezas/zeroInox/parrilla';
import { acentoBronce } from './piezas/zeroInox/acentoBronce';
import { planchaAnular } from './piezas/zeroInox/planchaAnular';

export const zeroInox = armarFogon(
  'F07', 'Zero Inox', [660, 660, 403],
  [paredExterior, camaraInterior, aroSuperior, baseVentilada, rejillaBrasas],
  { z: 114, dibujar: (g, z) => brasas(g, 262, 262, z) },
  [bandejaCeniza, parrilla, acentoBronce, planchaAnular],
  ['F07-07', 'F07-08'],
);
