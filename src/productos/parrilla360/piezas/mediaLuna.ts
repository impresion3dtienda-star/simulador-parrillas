import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, I, polar } from './sector';

export const mediaLuna: Pieza = {
  codigo: 'C-010',
  nombre: 'Parrilla interior media luna',
  medidas: [426, 219, 45],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    const r = I - 18;
    arco(g, r, 0, 180, 52, 10, material.inox);
    barra(g, [-r, 0, 52], [r, 0, 52], 12, material.inoxOscuro);
    for (let x = -r + 14; x < r - 5; x += 18) {
      const y = Math.sqrt((r - 4) ** 2 - x * x);
      barra(g, [x, 0, 54], [x, y, 54], 7, material.inox, 8);
    }
    for (const a of [0, 90, 180]) barra(g, polar(r - 6, a, -4), polar(r - 6, a, 52), 10, material.inoxOscuro);
    return g;
  },
};
