import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, I, polar, R } from './sector';

export const canastilloSector: Pieza = {
  codigo: 'C-008',
  nombre: 'Canastillo para vegetales de sector',
  medidas: [515, 515, 52],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    const m = material.inox;
    for (let a = 6; a < 87; a += 5) barra(g, polar(I + 17, a, 6), polar(R - 28, a, 6), 5, m, 8);
    for (let r = I + 22; r < R - 25; r += 30) arco(g, r, 3, 87, 6, 5, m);
    for (const r of [I + 17, R - 28]) {
      arco(g, r, 3, 87, 52, 9, m);
      for (let a = 3; a <= 87; a += 7) barra(g, polar(r, a, 4), polar(r, a, 52), 4, m, 8);
    }
    for (const a of [3, 87]) barra(g, polar(I + 17, a, 52), polar(R - 28, a, 52), 9, m);
    return g;
  },
};
