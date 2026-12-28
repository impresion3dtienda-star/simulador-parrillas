import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const canaleta: Pieza = {
  codigo: 'Q-004',
  nombre: 'Canaleta recolectora de grasa',
  medidas: [298, 70, 30],
  encaje: { tipo: 'casete' },
  forma() {
    const g = new THREE.Group();
    // Ancho completo del espacio, para que varias juntas se vean continuas.
    caja(g, [299, 50, 3], [0, -34, -30], material.inox, 1);
    caja(g, [299, 3, 28], [0, -60, -30], material.inox, 1);
    caja(g, [299, 3, 22], [0, -9, -28], material.inox, 1);
    return g;
  },
};
