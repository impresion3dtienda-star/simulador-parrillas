import type { Pieza, Punto } from '../../comun/pieza';
import { cuerpoMovil } from './piezas/cuerpoMovil';
import { rejillaV } from './piezas/rejillaV';
import { espacios, fijas, seleccionInicial } from './parrilla';

export interface Modelo {
  id: string;
  detalle: string;
  base: Pieza;
  accesorios: Pieza[];
  // Accesorios que parten ocultos.
  ocultos: string[];
  espacios: Punto[];
  seleccion: (Pieza | undefined)[];
  // Superficie de cocción en metros.
  superficie: [ancho: number, fondo: number];
  // Dónde está en la terraza (metros), hacia dónde mira la cámara y desde qué distancia.
  lugar: [x: number, z: number];
  giro: number;
  mira: [x: number, y: number, z: number];
  distancia: number;
}

const [base, ...accesorios] = fijas;

export const modelos: Modelo[] = [
  {
    id: 'empotrada',
    detalle: 'Empotrada · superficie 90 × 50 cm',
    base, accesorios,
    ocultos: ['Q-006', 'Q-007'],
    espacios,
    seleccion: seleccionInicial,
    superficie: [0.9, 0.5],
    lugar: [0, 0],
    giro: 0,
    mira: [0.08, 0.08, -0.25],
    distancia: 2.7,
  },
  {
    // Según la foto. Medidas por confirmar.
    id: 'movil',
    detalle: 'Móvil con ruedas · superficie 60 × 50 cm',
    base: cuerpoMovil,
    accesorios: [],
    ocultos: [],
    espacios: [[-150, 0, 0], [150, 0, 0]],
    seleccion: [rejillaV, rejillaV],
    superficie: [0.6, 0.5],
    lugar: [2.25, 0.6],
    giro: -0.4,
    mira: [0, -0.3, -0.25],
    distancia: 3,
  },
];
