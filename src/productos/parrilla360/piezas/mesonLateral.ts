import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const mesonLateral: Pieza = {
  codigo: 'C-014',
  nombre: 'Mesón lateral de madera 360',
  medidas: [423, 360, 191],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) caja(g, [73, 360, 30], [-815 + i * 75, 0, -30], material.madera, 5);
    for (const y of [-130, 130]) {
      barra(g, [-550, y, -44], [-800, y, -44], 18, material.fierro);
      tubo(g, [[-545, y, -44], [-440, y, -160], [-730, y, -44]], 16, material.fierro);
    }
    return g;
  },
};
