import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { MODULO } from '../medidas';

export const parrillaVarilla: Pieza = {
  codigo: 'P360-65-07',
  nombre: 'Parrilla de varillas',
  medidas: [...MODULO, 9],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    const [w, d] = MODULO;
    for (const s of [-1, 1]) caja(g, [w, 12, 8], [0, s * (d / 2 - 6), 0], material.inox, 1);
    for (let x = -w / 2 + 8; x < w / 2 - 4; x += 15)
      barra(g, [x, -d / 2 + 12, 5], [x, d / 2 - 12, 5], 8, material.inox, 10);
    return g;
  },
};
