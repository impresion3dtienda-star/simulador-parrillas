import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja, punto } from '../../../comun/escena/formas';
import { azar, material } from '../../../comun/escena/materiales';

export const bandeja: Pieza = {
  codigo: 'Q-001',
  nombre: 'Bandeja brasero y bastidor',
  medidas: [930, 530, 205],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    // Piso de ladrillo refractario.
    caja(g, [928, 530, 6], [0, 250, -205], material.junta, 1);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++)
        caja(g, [112, 258, 22], [-409 + i * 117, 118 + j * 264, -200], material.refractario, 4);
    // Carbón encendido.
    const trozo = new THREE.DodecahedronGeometry(0.022);
    const materiales = [material.brasa, material.brasaSuave, material.carbon];
    materiales.forEach((mat, k) => {
      const brasas = new THREE.InstancedMesh(trozo, mat, 90);
      const t = new THREE.Object3D();
      for (let i = 0; i < 90; i++) {
        const n = i + k * 500;
        t.position.copy(punto([-400 + azar(n) * 800, 60 + azar(n + 0.3) * 380, -170 + azar(n + 0.6) * 16]));
        t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
        t.scale.setScalar(0.5 + azar(n + 3) * 0.8);
        t.updateMatrix();
        brasas.setMatrixAt(i, t.matrix);
      }
      g.add(brasas);
    });
    // Bastidor de acero.
    for (const x of [-450, -150, 150, 450]) caja(g, [10, 500, 12], [x, 250, -12], material.inox, 2);
    for (const y of [30, 470]) caja(g, [930, 14, 12], [0, y, -14], material.inox, 2);
    return g;
  },
};
