import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { R } from './sector';

export const elevador360: Pieza = {
  codigo: 'C-015',
  nombre: 'Elevador con manivela 360',
  medidas: [853, 46, 307],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    const y = R * 0.68;
    const x0 = Math.sqrt((R - 35) ** 2 - y * y);
    for (const x of [-x0, x0]) {
      caja(g, [50, 46, 7], [x, y, 0], material.inoxOscuro);
      caja(g, [25, 28, 300], [x, y, 7], material.inox, 4);
    }
    barra(g, [-x0 - 35, y, 290], [x0 + 50, y, 290], 20, material.inox);
    tubo(g, [[x0 + 50, y, 290], [x0 + 50, y, 215], [x0 + 110, y, 215]], 15, material.inox);
    barra(g, [x0 + 60, y, 215], [x0 + 120, y, 215], 26, material.negro);
    return g;
  },
};
