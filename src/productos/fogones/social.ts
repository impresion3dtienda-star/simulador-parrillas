import { armarFogon } from './fogon';
import { brasas } from './formas';
import { brasero } from './piezas/social/brasero';
import { pedestal } from './piezas/social/pedestal';
import { rejillaBrasas } from './piezas/social/rejillaBrasas';
import { brazoParrilla } from './piezas/social/brazoParrilla';
import { plancha } from './piezas/social/plancha';
import { soporteOlla } from './piezas/social/soporteOlla';
import { canastillo } from './piezas/social/canastillo';

export const social = armarFogon(
  'F05', 'Social', [930, 930, 585],
  [brasero, pedestal, rejillaBrasas],
  { z: 417, dibujar: (g, z) => brasas(g, 215, 215, z) },
  [brazoParrilla, plancha, soporteOlla, canastillo],
  ['F05-04', 'F05-07'],
);
