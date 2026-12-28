import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, I, polar, R } from './sector';

export const rodillosSector: Pieza = {
  codigo: 'C-009',
  nombre: 'Rodillos giratorios de sector',
  medidas: [537, 575, 45],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    for (let x = I + 15; x < R - 50; x += 35) {
      const y = Math.sqrt((R - 27) ** 2 - x * x);
      barra(g, [x, 22, 18], [x, y, 18], 24, material.inox, 8);
    }
    arco(g, R - 23, 2, 88, 8, 12, material.inoxOscuro);
    arco(g, I + 10, 2, 88, 8, 12, material.inoxOscuro);
    for (let a = 57; a < 88; a += 6) barra(g, polar(I + 10, a, 8), polar(R - 25, a, 8), 7, material.inox, 8);
    caja(g, [R - I - 37, 30, 29], [(R + I) / 2, 8, 0], material.grafito, 6);
    caja(g, [60, 52, 45], [R - 35, -2, 0], material.negro, 10);
    return g;
  },
};
