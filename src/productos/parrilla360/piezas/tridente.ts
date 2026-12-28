import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { polar, R } from './sector';

export const tridente: Pieza = {
  codigo: 'C-017',
  nombre: 'Horquilla tridente con anclaje',
  medidas: [170, 75, 660],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    const [x, y] = polar(R - 40, 325);
    caja(g, [72, 72, 8], [x, y, 0], material.inoxOscuro);
    caja(g, [28, 28, 110], [x, y, 8], material.inox, 3);
    caja(g, [14, 14, 330], [x, y, 100], material.inox);
    caja(g, [165, 14, 14], [x, y, 425], material.inox);
    for (const d of [-75, 0, 75]) {
      caja(g, [12, 12, 240], [x + d, y, 435], material.inox);
      barra(g, [x + d, y, 675], [x + d, y, 715], 8, material.inox, 6);
    }
    return g;
  },
};
