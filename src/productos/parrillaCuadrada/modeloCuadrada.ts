import type { Modelo } from '../parrilla/modelos';
import { lugares } from '../parrilla/escenarios/lugares';
import { COCCION, DESVIO, LADO, MODULO } from './medidas';
import { base } from './piezas/base';
import { parrillaVarilla } from './piezas/parrillaVarilla';
import { parrillaV } from './piezas/parrillaV';
import { plancha } from './piezas/plancha';
import { marco } from './piezas/marco';
import { ganchos } from './piezas/ganchos';
import { pincho } from './piezas/pincho';
import { espiedo } from './piezas/espiedo';
import { canastillo } from './piezas/canastillo';
import { soporteOlla } from './piezas/soporteOlla';

export const modeloCuadrada: Modelo = {
  id: 'cuadrada',
  detalle: 'Cuadrada 360 · 65 × 65 cm, con marco superior',
  base,
  opciones: [parrillaVarilla, parrillaV, plancha],
  accesorios: [marco, ganchos, espiedo, canastillo, pincho, soporteOlla],
  ocultos: [espiedo.codigo, canastillo.codigo, pincho.codigo, soporteOlla.codigo],
  espacios: [[-DESVIO, 0, COCCION], [DESVIO, 0, COCCION]],
  casete: [MODULO[0] / 1000, MODULO[1] / 1000],
  seleccion: [parrillaVarilla, plancha],
  superficie: [LADO / 1000, LADO / 1000],
  nombre: 'Cuadrada 360',
  ...lugares.cuadrada,
  libre: true,
  retrato: { direccion: [0.42, 0.36, 0.83], mira: [0, -0.17, 0], distancia: 3.5 },
};
