import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const campana: Pieza = {
  codigo: 'Q-006',
  nombre: 'Campana extractora de humo',
  medidas: [1080, 620, 520],
  encaje: { tipo: 'fija', posicion: [0, 0, 780] },
  forma() {
    const g = new THREE.Group();
    // Cajón negro, abierto por abajo.
    for (const y of [-10, 604]) caja(g, [1080, 8, 520], [0, y, 0], material.negro, 3);
    for (const x of [-536, 536]) caja(g, [8, 620, 520], [x, 297, 0], material.negro, 3);
    caja(g, [1080, 620, 8], [0, 297, 512], material.negro, 3);
    barra(g, [0, 400, 515], [0, 400, 760], 200, material.blanco, 32);
    for (const x of [-170, 170]) {
      caja(g, [40, 40, 280], [x, 500, 515], material.negro);
      caja(g, [40, 220, 30], [x, 560, 770], material.negro);
      // Brazos que la fijan al muro.
      for (const z of [80, 420]) caja(g, [50, 110, 40], [x * 2, 652, z], material.negro);
    }
    return g;
  },
};
