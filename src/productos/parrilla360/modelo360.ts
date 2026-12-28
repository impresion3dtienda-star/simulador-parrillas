import type { Modelo } from '../parrilla/modelos';
import { lugares } from '../parrilla/escenarios/lugares';
import { brasero } from './piezas/brasero';
import { bandejaInferior } from './piezas/bandejaInferior';
import { cajonCenizas } from './piezas/cajonCenizas';
import { rejillaRadial } from './piezas/rejillaRadial';
import { planchaSector } from './piezas/planchaSector';
import { canastilloSector } from './piezas/canastilloSector';
import { rodillosSector } from './piezas/rodillosSector';
import { mediaLuna } from './piezas/mediaLuna';
import { espiedo360 } from './piezas/espiedo360';
import { domo } from './piezas/domo';
import { mesonLateral } from './piezas/mesonLateral';
import { elevador360 } from './piezas/elevador360';
import { tridente } from './piezas/tridente';

export const modelo360: Modelo = {
  id: 'circular',
  detalle: 'Origen 360 · circular de 110 cm de diámetro',
  base: brasero,
  opciones: [rejillaRadial, planchaSector, canastilloSector, rodillosSector],
  accesorios: [domo, mediaLuna, mesonLateral, espiedo360, elevador360, tridente, bandejaInferior, cajonCenizas],
  ocultos: [],
  // Cuatro sectores de 90 grados alrededor del mismo centro.
  espacios: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]],
  giros: [0, Math.PI / 2, Math.PI, -Math.PI / 2],
  circular: true,
  seleccion: [rejillaRadial, rejillaRadial, planchaSector, canastilloSector],
  superficie: [1.1, 1.1],
  nombre: 'Circular 360',
  ...lugares.circular,
  libre: true,
  retrato: { direccion: [0.38, 0.4, 0.83], mira: [0, 0, 0], distancia: 3.4 },
};
