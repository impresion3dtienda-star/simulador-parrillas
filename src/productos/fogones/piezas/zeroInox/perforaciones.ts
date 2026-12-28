import * as THREE from 'three';
import { malla } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';

// Corrida de agujeros para el aire, a la altura indicada (mm).
export function perforaciones(g: THREE.Object3D, r: number, z: number) {
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18, m = malla(new THREE.CylinderGeometry(0.0055, 0.0055, 0.002, 12).rotateX(Math.PI / 2), material.negro);
    m.position.set((r / 1000) * Math.sin(a), z / 1000, (r / 1000) * Math.cos(a));
    m.rotation.y = a;
    m.castShadow = false;
    g.add(m);
  }
}
