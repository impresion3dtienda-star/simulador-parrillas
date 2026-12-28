import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { desdePiso, LADO, PATA } from '../medidas';

export const espiedo: Pieza = {
  codigo: 'P360-65-12',
  nombre: 'Espiedo manual con manivela',
  medidas: [815, 60, 244],
  encaje: { tipo: 'fija', posicion: desdePiso(0, -175.5, 800) },
  forma() {
    const g = new THREE.Group();
    const m = material.inox, w = LADO;
    barra(g, [-w / 2 - 20, 0, 165], [w / 2 + 80, 0, 165], 12, m);
    for (const x of [-PATA, PATA]) {
      caja(g, [45, 40, 5], [x, 0, 0], m, 1);
      caja(g, [8, 30, 170], [x, 0, 5], m, 2);
      barra(g, [x - 7, 0, 165], [x + 7, 0, 165], 22, m);
    }
    for (const s of [-1, 1]) {
      caja(g, [5, 60, 6], [s * 125, 0, 162], m, 1);
      for (const y of [-27, 27]) barra(g, [s * 125, y, 165], [s * 65, y, 165], 6, m, 8);
    }
    const carne = malla(new THREE.CapsuleGeometry(0.05, 0.13, 8, 24), material.carne);
    carne.position.copy(punto([0, 0, 165]));
    carne.rotation.z = Math.PI / 2;
    g.add(carne);
    caja(g, [10, 9, 79], [w / 2 + 80, 0, 160], m, 2);
    barra(g, [w / 2 + 75, 0, 235], [w / 2 + 145, 0, 235], 18, material.madera);
    return g;
  },
};
