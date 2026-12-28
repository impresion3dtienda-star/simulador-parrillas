import * as THREE from 'three';
import { malla } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { pieza } from '../../formas';

export const plancha = pieza('F05-05', 'Plancha semicircular', [920, 460, 8], [0, 0, 585], (g) => {
  const forma = new THREE.Shape().absarc(0, 0, 0.46, 0, Math.PI, false) as THREE.Shape;
  const m = malla(new THREE.ExtrudeGeometry(forma, { depth: 0.008, bevelEnabled: false, curveSegments: 48 }), material.fierro);
  m.rotation.x = -Math.PI / 2;
  g.add(m);
}, 'borde');
