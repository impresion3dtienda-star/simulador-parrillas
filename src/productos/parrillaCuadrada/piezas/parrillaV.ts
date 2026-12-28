import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { MODULO } from '../medidas';

export const parrillaV: Pieza = {
  codigo: 'P360-65-09',
  nombre: 'Parrilla de perfiles en V',
  medidas: [...MODULO, 12],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    const [w, d] = MODULO;
    for (const s of [-1, 1]) caja(g, [w, 12, 8], [0, s * (d / 2 - 6), 0], material.inox, 1);
    for (let x = -w / 2 + 12; x < w / 2 - 9; x += 24)
      for (const s of [-1, 1])
        caja(g, [13, d - 24, 2], [x + s * 4.6, 0, 6], material.inox, 0.5).rotation.z = s * 0.63;
    return g;
  },
};
