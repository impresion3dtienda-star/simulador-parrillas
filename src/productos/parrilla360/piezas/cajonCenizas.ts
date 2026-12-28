import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

export const cajonCenizas: Pieza = {
  codigo: 'C-004',
  nombre: 'Cajón recolector de cenizas',
  medidas: [490, 395, 92],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    caja(g, [380, 340, 4], [0, -130, -815], material.inoxOscuro);
    for (const x of [-188, 188]) caja(g, [4, 340, 70], [x, -130, -815], material.inoxOscuro);
    caja(g, [380, 4, 70], [0, 40, -815], material.inoxOscuro);
    caja(g, [400, 8, 86], [0, -300, -818], material.inox, 3);
    tubo(g, [[-60, -304, -770], [-60, -335, -770], [60, -335, -770], [60, -304, -770]], 12, material.inox);
    return g;
  },
};
