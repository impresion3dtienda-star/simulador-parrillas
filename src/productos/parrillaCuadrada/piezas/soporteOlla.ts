import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { desdePiso } from '../medidas';

export const soporteOlla: Pieza = {
  codigo: 'P360-65-14',
  nombre: 'Soporte central para olla',
  medidas: [146.4, 619, 8],
  encaje: { tipo: 'fija', posicion: desdePiso(0, 0, 800) },
  forma() {
    const g = new THREE.Group();
    const m = material.fierro, w = 146.4, d = 618;
    for (const s of [-1, 1]) {
      caja(g, [w, 15, 8], [0, s * (d / 2 - 7), 0], m, 1);
      caja(g, [10, d, 8], [s * (w / 2 - 5), 0, 0], m, 1);
      caja(g, [w, 12, 8], [0, s * 65, 0], m, 1);
    }
    return g;
  },
};
