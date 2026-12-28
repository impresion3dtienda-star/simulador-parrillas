import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const meson: Pieza = {
  codigo: 'Q-011',
  nombre: 'Mesón auxiliar de madera',
  medidas: [450, 500, 36],
  encaje: { tipo: 'fija', posicion: [815, 0, 0] },
  forma() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) caja(g, [73, 500, 36], [-187.5 + i * 75, 250, 0], material.madera, 5);
    tubo(g, [[-150, 4, 18], [-150, -40, 18], [150, -40, 18], [150, 4, 18]], 14, material.inox);
    return g;
  },
};
