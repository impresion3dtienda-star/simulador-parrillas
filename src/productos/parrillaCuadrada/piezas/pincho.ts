import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { desdePiso } from '../medidas';

export const pincho: Pieza = {
  codigo: 'P360-65-11',
  nombre: 'Pincho vertical para piña',
  medidas: [30, 30, 278],
  encaje: { tipo: 'fija', posicion: desdePiso(0, 0, 1180) },
  requiere: 'P360-65-10',
  forma() {
    const g = new THREE.Group();
    barra(g, [0, 0, -260], [0, 0, 0], 8, material.inox, 10);
    caja(g, [30, 3, 3], [0, 0, -110], material.inox, 1);
    caja(g, [3, 30, 3], [0, 0, -110], material.inox, 1);
    const argolla = malla(new THREE.TorusGeometry(0.009, 0.002, 8, 20), material.inox);
    argolla.position.copy(punto([0, 0, 7]));
    g.add(argolla);
    // Piña pelada, dorada al fuego.
    const pina = malla(new THREE.CapsuleGeometry(0.043, 0.045, 10, 24),
      new THREE.MeshStandardMaterial({ color: '#d99a2b', roughness: 0.6 }));
    pina.position.copy(punto([0, 0, -180]));
    g.add(pina);
    return g;
  },
};
