import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { desdePiso, PATA } from '../medidas';

export const marco: Pieza = {
  codigo: 'P360-65-06',
  nombre: 'Marco superior desmontable',
  medidas: [630, 630, 545],
  encaje: { tipo: 'fija', posicion: desdePiso(0, 0, 755) },
  forma() {
    const g = new THREE.Group();
    const m = material.grafito, a = PATA;
    for (const x of [-a, a]) for (const y of [-a, a]) caja(g, [30, 30, 545], [x, y, 0], m, 3);
    for (const y of [-a, 0, a]) caja(g, [2 * a - 26, 25, 25], [0, y, 520], m, 3);
    for (const x of [-a, a]) caja(g, [25, 2 * a - 26, 25], [x, 0, 520], m, 3);
    return g;
  },
};
