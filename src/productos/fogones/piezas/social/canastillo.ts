import * as THREE from 'three';
import { barra } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { marco, parrillaRecta, pieza } from '../../formas';

export const canastillo = pieza('F05-07', 'Canastillo de verduras', [920, 170, 66], [0, 0, 585], (g) => {
  for (const y of [-55, 55]) barra(g, [-458, y, 5], [458, y, 5], 11, material.inoxOscuro);
  const cesto = new THREE.Group();
  cesto.position.y = 0.01;
  g.add(cesto);
  parrillaRecta(cesto, 260, 170);
  for (const z of [28, 52]) marco(cesto, 260, 170, 5, 5, 5, z, material.inox);
  for (const x of [-127, -64, 0, 64, 127]) for (const y of [-82, 82]) barra(cesto, [x, y, 2], [x, y, 55], 5, material.inox, 8);
  for (const x of [-127, 127]) for (const y of [-40, 0, 40]) barra(cesto, [x, y, 2], [x, y, 55], 5, material.inox, 8);
}, 'borde');
