import * as THREE from 'three';
import { punto } from '../../../comun/escena/formas';
import { trozoCarbon } from '../../../comun/escena/desgaste';
import { azar, material } from '../../../comun/escena/materiales';

// Cama de carbón encendido bajo la parrilla de 90 cm, a la altura indicada (mm).
export function carbonEncendido(g: THREE.Object3D, z: number) {
  const trozo = trozoCarbon(0.022), t = new THREE.Object3D();
  [material.brasa, material.brasaSuave, material.carbon].forEach((mat, k) => {
    const brasas = new THREE.InstancedMesh(trozo, mat, 90);
    for (let i = 0; i < 90; i++) {
      const n = i + k * 500;
      t.position.copy(punto([-400 + azar(n) * 800, 60 + azar(n + 0.3) * 380, z + azar(n + 0.6) * 16]));
      t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
      t.scale.setScalar(0.5 + azar(n + 3) * 0.8);
      t.updateMatrix();
      brasas.setMatrixAt(i, t.matrix);
    }
    g.add(brasas);
  });
}
