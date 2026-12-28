import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const espiedo: Pieza = {
  codigo: 'Q-007',
  nombre: 'Espiedo motorizado',
  medidas: [1070, 110, 285],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    for (const x of [-475, 475]) {
      caja(g, [48, 55, 8], [x, 250, 0], material.inoxOscuro);
      caja(g, [22, 32, 250], [x, 250, 6], material.inox, 4);
    }
    barra(g, [-535, 250, 238], [500, 250, 238], 12, material.inox);
    barra(g, [-600, 250, 238], [-535, 250, 238], 24, material.madera);
    for (const x of [-160, 160]) {
      barra(g, [x - 14, 250, 238], [x + 14, 250, 238], 34, material.inoxOscuro);
      const hacia = -Math.sign(x) * 70;
      for (const d of [-22, 22]) barra(g, [x, 250, 238 + d], [x + hacia, 250, 238 + d], 6, material.inox, 8);
    }
    // Carne de muestra.
    const carne = malla(new THREE.CapsuleGeometry(0.058, 0.16, 8, 24), material.carne);
    carne.position.copy(punto([0, 250, 238]));
    carne.rotation.z = Math.PI / 2;
    g.add(carne);
    for (let x = -80; x <= 80; x += 32) {
      const hilo = malla(new THREE.TorusGeometry(0.059, 0.0015, 6, 32), material.cuerda);
      hilo.position.copy(punto([x, 250, 238]));
      hilo.rotation.y = Math.PI / 2;
      g.add(hilo);
    }
    caja(g, [85, 105, 88], [520, 250, 194], material.negro, 18);
    barra(g, [478, 250, 238], [500, 250, 238], 44, material.fierro);
    return g;
  },
};
