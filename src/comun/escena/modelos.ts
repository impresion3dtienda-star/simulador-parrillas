import type * as THREE from 'three';
import type { Pieza } from '../pieza';

const guardados = new Map<string, THREE.Group>();

// Cada pieza se modela una sola vez; luego se copia.
export function crearModelo(pieza: Pieza) {
  let modelo = guardados.get(pieza.codigo);
  if (!modelo) guardados.set(pieza.codigo, (modelo = pieza.forma()));
  return modelo.clone();
}
