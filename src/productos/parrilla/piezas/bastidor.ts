import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { carbonEncendido } from './carbonEncendido';

// Marco de acero donde calzan las parrillas.
export function marcoBastidor(g: THREE.Object3D) {
  for (const x of [-450, -150, 150, 450]) caja(g, [10, 500, 12], [x, 250, -12], material.inox, 2);
  for (const y of [30, 470]) caja(g, [930, 14, 12], [0, y, -14], material.inox, 2);
}

// Para obra de ladrillo: el fuego va sobre el piso refractario, sin bandeja.
export const bastidor: Pieza = {
  codigo: 'Q-012',
  nombre: 'Bastidor para obra de ladrillo',
  medidas: [930, 500, 14],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    caja(g, [928, 530, 6], [0, 250, -205], material.junta, 1);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++)
        caja(g, [112, 258, 22], [-409 + i * 117, 118 + j * 264, -200], material.refractario, 4);
    carbonEncendido(g, -170);
    marcoBastidor(g);
    return g;
  },
};
