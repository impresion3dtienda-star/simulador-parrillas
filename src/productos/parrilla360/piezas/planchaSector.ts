import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, corona, I, polar, R } from './sector';

export const planchaSector: Pieza = {
  codigo: 'C-007',
  nombre: 'Plancha lisa de sector',
  medidas: [525, 525, 14],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    corona(g, R - 19, I + 4, 1.5, 88.5, 0, 10, material.fierro);
    arco(g, R - 22, 2, 88, 14, 10, material.fierro);
    for (const a of [2, 88]) barra(g, polar(I + 6, a, 13), polar(R - 21, a, 13), 8, material.fierro);
    return g;
  },
};
