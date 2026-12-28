import type * as THREE from 'three';
import type { Pieza } from '../pieza';
import { fundir } from './fundir';

const guardados = new Map<string, THREE.Group>();

// Cada pieza se modela una sola vez; luego se copia.
export function crearModelo(pieza: Pieza) {
  let modelo = guardados.get(pieza.codigo);
  if (!modelo) {
    guardados.set(pieza.codigo, (modelo = pieza.forma()));
    fundir(modelo);
  }
  return modelo.clone();
}
