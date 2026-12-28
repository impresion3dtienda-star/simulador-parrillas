import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, I, polar, R } from './sector';

export const rejillaRadial: Pieza = {
  codigo: 'C-006',
  nombre: 'Rejilla radial de varillas',
  medidas: [527, 527, 11],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    arco(g, R - 24, 2, 88, 6, 12, material.inox);
    arco(g, I + 10, 2, 88, 6, 12, material.inox);
    for (let a = 5; a < 87; a += 5) barra(g, polar(I + 10, a, 10), polar(R - 24, a, 10), 7, material.inox, 8);
    for (const a of [2, 88]) barra(g, polar(I + 6, a, 6), polar(R - 20, a, 6), 11, material.inoxOscuro);
    return g;
  },
};
