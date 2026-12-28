import type { Pieza, Punto } from '../../comun/pieza';
import type { Encuadre } from '../../comun/escena/escena';
import { lugares } from './escenarios/lugares';
import { cuerpoMovil } from './piezas/cuerpoMovil';
import { rejillaV } from './piezas/rejillaV';
import { espacios, fijas, opciones, seleccionInicial } from './parrilla';
import { modelo360 } from '../parrilla360/modelo360';

export interface Modelo {
  id: string;
  detalle: string;
  base: Pieza;
  // Piezas que se pueden poner en cada espacio.
  opciones: Pieza[];
  // En la circular, los espacios son sectores girados.
  giros?: number[];
  circular?: boolean;
  accesorios: Pieza[];
  // Accesorios que parten ocultos.
  ocultos: string[];
  espacios: Punto[];
  seleccion: (Pieza | undefined)[];
  // Superficie de cocción en metros.
  superficie: [ancho: number, fondo: number];
  // Nombre corto, lugar en el terreno (metros), hacia dónde mira y encuadre de la cámara.
  nombre: string;
  lugar: [x: number, z: number];
  giro: number;
  retrato: Encuadre;
  libre?: boolean;
}

const [base, ...accesorios] = fijas;

export const modelos: Modelo[] = [
  {
    id: 'empotrada',
    detalle: 'Empotrada · superficie 90 × 50 cm',
    base, accesorios, opciones,
    ocultos: [],
    espacios,
    seleccion: seleccionInicial,
    superficie: [0.9, 0.5],
    nombre: 'Empotrada',
    ...lugares.empotrada,
    retrato: { direccion: [0.42, 0.36, 0.85], mira: [0.04, 0.14, -0.25], distancia: 3.5 },
  },
  {
    // Según la foto. Medidas por confirmar.
    id: 'movil',
    detalle: 'Móvil con ruedas · superficie 60 × 50 cm',
    base: cuerpoMovil,
    opciones,
    accesorios: [],
    ocultos: [],
    espacios: [[-150, 0, 0], [150, 0, 0]],
    seleccion: [rejillaV, rejillaV],
    superficie: [0.6, 0.5],
    nombre: 'Móvil',
    ...lugares.movil,
    retrato: { direccion: [0.5, 0.34, 0.8], mira: [0.1, -0.3, -0.25], distancia: 3.1 },
  },
  modelo360,
];
