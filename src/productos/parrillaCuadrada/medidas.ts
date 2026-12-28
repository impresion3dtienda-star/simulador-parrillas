import type { Punto } from '../../comun/pieza';

// Parrilla 360 cuadrada de 65 cm (archivos "360_65"). También existe de 50 y 80 cm.
export const LADO = 650;
// Centro de las patas y de los postes.
export const PATA = LADO / 2 - 25;
// Cada módulo de cocción: 220 × 618 mm, uno a cada lado, con el centro abierto.
export const MODULO: [ancho: number, fondo: number] = [219.6, 618];
export const DESVIO = 195.2;
// El archivo mide desde el piso; en el simulador el piso está a -905 mm.
export const desdePiso = (x: number, y: number, z: number): Punto => [x, y, z - 905];
// Altura donde se cocina: 80 cm.
export const COCCION = 800 - 905;
