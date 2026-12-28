import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { malla } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { casete } from './casete';

export const rejillaV: Pieza = {
  codigo: 'Q-003',
  nombre: 'Rejilla de perfiles en V',
  medidas: [298, 500, 40],
  encaje: { tipo: 'casete' },
  incluye: 'Q-004',
  forma() {
    const g = casete();
    const perfil = new THREE.Shape(
      [[-15, 17], [-12.5, 18], [0, 3], [12.5, 18], [15, 17], [0, 0]]
        .map(([x, z]) => new THREE.Vector2(x / 1000, z / 1000)),
    );
    const geometria = new THREE.ExtrudeGeometry(perfil, { depth: 0.505, bevelEnabled: false });
    for (let i = 0; i < 9; i++) {
      const m = malla(geometria, material.inox);
      // Bajan hacia el frente para llevar la grasa a la canaleta.
      m.position.set((-128 + i * 32) / 1000, 0.018, -0.495);
      m.rotation.x = 0.03;
      g.add(m);
    }
    return g;
  },
};
