import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { MODULO } from '../medidas';

export const plancha: Pieza = {
  codigo: 'P360-65-08',
  nombre: 'Plancha con reborde',
  medidas: [...MODULO, 12],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    const [w, d] = MODULO, m = material.fierro;
    caja(g, [w, d, 5], [0, 0, 0], m, 1);
    for (const s of [-1, 1]) {
      caja(g, [w, 5, 12], [0, s * (d / 2 - 2.5), 0], m, 1);
      caja(g, [5, d, 12], [s * (w / 2 - 2.5), 0, 0], m, 1);
    }
    return g;
  },
};
