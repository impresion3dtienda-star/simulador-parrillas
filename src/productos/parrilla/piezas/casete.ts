import * as THREE from 'three';
import { caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

// Marco común de las piezas que se encajan: 298 x 500 mm con manilla al frente.
export function casete() {
  const g = new THREE.Group();
  for (const x of [-145, 145]) caja(g, [8, 500, 16], [x, 250, 0], material.inox, 1.5);
  for (const y of [22, 478]) caja(g, [282, 8, 14], [0, y, 0], material.inox, 1.5);
  tubo(g, [[-42, 20, 8], [-42, -12, 10], [42, -12, 10], [42, 20, 8]], 8, material.inox);
  return g;
}
