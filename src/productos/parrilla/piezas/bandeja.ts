import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { marcoBastidor } from './bastidor';
import { carbonEncendido } from './carbonEncendido';

// Bandeja de acero de 970 x 560 x 205 mm, sobre patas: no necesita obra.
export const bandeja: Pieza = {
  codigo: 'Q-001',
  nombre: 'Bandeja brasero y bastidor, con patas',
  medidas: [970, 560, 205],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    const acero = material.grafito;
    caja(g, [970, 560, 8], [0, 250, -205], acero);
    for (const x of [-480, 480]) caja(g, [10, 560, 197], [x, 250, -197], acero);
    caja(g, [950, 10, 197], [0, 525, -197], acero);
    // El frente es más bajo: deja pasar la canaleta y ver las brasas.
    caja(g, [950, 10, 157], [0, -25, -197], acero);
    caja(g, [950, 16, 8], [0, -25, -42], material.inoxOscuro);
    // Escuadras que sostienen el bastidor.
    for (const x of [-463, 463]) caja(g, [26, 500, 5], [x, 250, -19], material.fierro, 1);
    marcoBastidor(g);
    carbonEncendido(g, -180);
    // Patas y travesaños; el piso está 865 mm más abajo.
    for (const x of [-455, 455]) {
      for (const y of [0, 500]) {
        caja(g, [40, 40, 656], [x, y, -861], material.inoxOscuro, 3);
        caja(g, [54, 54, 5], [x, y, -865], material.negro, 2);
      }
      for (const z of [-245, -700]) caja(g, [30, 460, 30], [x, 250, z], material.inoxOscuro, 3);
    }
    for (const y of [0, 500]) caja(g, [870, 30, 30], [0, y, -245], material.inoxOscuro, 3);
    caja(g, [870, 30, 30], [0, 250, -700], material.inoxOscuro, 3);
    return g;
  },
};
