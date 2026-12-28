import type { Pieza, Punto } from '../../comun/pieza';
import type { Encuadre } from '../../comun/escena/escena';
import { lugares } from './escenarios/lugares';
import { cuerpoMovil } from './piezas/cuerpoMovil';
import { rejillaV } from './piezas/rejillaV';
import { conBandeja, enLadrillo, espacios, opciones, seleccionInicial } from './parrilla';
import { modeloFogon } from '../fogones/modeloFogon';
import { modeloCuadrada } from '../parrillaCuadrada/modeloCuadrada';
import { modelo360 } from '../parrilla360/modelo360';

export interface Modelo {
  id: string;
  detalle: string;
  // Los fogones no la usan: cada opción ya es el fogón completo.
  base?: Pieza;
  // Piezas que se pueden poner en cada espacio.
  opciones: Pieza[];
  // En la circular, los espacios son sectores girados.
  giros?: number[];
  circular?: boolean;
  // Parrilla centrada en su lugar: ancho y fondo (metros) de cada módulo.
  casete?: [number, number];
  fogon?: boolean;
  alto?: number;
  fuego?: number;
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
  bajoTecho?: boolean;
}

const [base, ...accesorios] = enLadrillo;
const [baseBandeja, ...accesoriosBandeja] = conBandeja;

export const modelos: Modelo[] = [
  {
    id: 'empotrada',
    detalle: 'Empotrada en ladrillo · superficie 90 × 50 cm',
    base, accesorios, opciones,
    ocultos: [],
    espacios,
    seleccion: seleccionInicial,
    superficie: [0.9, 0.5],
    nombre: 'En ladrillo',
    ...lugares.empotrada,
    bajoTecho: true,
    retrato: { direccion: [0.42, 0.36, 0.85], mira: [0.04, 0.14, -0.25], distancia: 3.5 },
  },
  {
    // La misma parrilla sin obra: se ve la bandeja completa.
    id: 'bandeja',
    detalle: 'Empotrada con bandeja · superficie 90 × 50 cm',
    base: baseBandeja, accesorios: accesoriosBandeja, opciones,
    ocultos: [],
    espacios,
    seleccion: seleccionInicial,
    superficie: [0.9, 0.5],
    nombre: 'Con bandeja',
    ...lugares.bandeja,
    bajoTecho: true,
    retrato: { direccion: [0.36, 0.34, 0.87], mira: [0.1, -0.12, -0.25], distancia: 3.7 },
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
  modeloCuadrada,
  modeloFogon,
];
