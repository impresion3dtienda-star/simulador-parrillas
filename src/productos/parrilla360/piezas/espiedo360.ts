import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const espiedo360: Pieza = {
  codigo: 'C-011',
  nombre: 'Espiedo motorizado 360',
  medidas: [1214, 95, 254],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    for (const x of [-532, 532]) {
      caja(g, [42, 46, 7], [x, 0, 0], material.inoxOscuro);
      caja(g, [20, 34, 220], [x, 0, 7], material.inox, 4);
    }
    barra(g, [-572, 0, 215], [560, 0, 215], 14, material.inox);
    barra(g, [-640, 0, 215], [-572, 0, 215], 26, material.madera);
    const carne = malla(new THREE.CapsuleGeometry(0.06, 0.18, 8, 24), material.carne);
    carne.position.copy(punto([0, 0, 215]));
    carne.rotation.z = Math.PI / 2;
    g.add(carne);
    for (const x of [-170, 170])
      for (const d of [-25, 25]) barra(g, [x, 0, 215 + d], [x - Math.sign(x) * 60, 0, 215 + d], 6, material.inox, 8);
    caja(g, [83, 95, 76], [592, 0, 177], material.negro, 18);
    return g;
  },
};
