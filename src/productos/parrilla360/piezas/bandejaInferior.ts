import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, corona, polar } from './sector';

export const bandejaInferior: Pieza = {
  codigo: 'C-003',
  nombre: 'Bandeja inferior desmontable',
  medidas: [580, 450, 88],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    corona(g, 292, 1, -28, 208, -710, 8, material.grafito);
    for (let z = -702; z <= -630; z += 24) arco(g, 288, -28, 208, z, 10, material.fierro);
    barra(g, polar(288, -28, -690), polar(288, 208, -690), 14, material.inox);
    return g;
  },
};
