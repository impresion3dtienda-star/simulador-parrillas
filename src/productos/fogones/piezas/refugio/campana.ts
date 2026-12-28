import * as THREE from 'three';
import { malla, punto } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { pieza } from '../../formas';

export const campana = pieza('F06-03', 'Campana de transición', [680, 490, 180], [0, 0, 959], (g) => {
  // Tronco de pirámide, del ancho de la cámara al del conducto.
  const lado = (x: number, y: number, z: number) => [[-x, -y], [x, -y], [x, y], [-x, y]].map(([a, b]) => punto([a, b, z]));
  const abajo = lado(340, 245, 0), arriba = lado(110, 110, 180);
  const caras = [0, 1, 2, 3].flatMap((i) => {
    const j = (i + 1) % 4;
    return [abajo[i], abajo[j], arriba[j], abajo[i], arriba[j], arriba[i]];
  });
  const t = new THREE.BufferGeometry().setFromPoints(caras);
  t.computeVertexNormals();
  g.add(malla(t, material.grafito));
});
