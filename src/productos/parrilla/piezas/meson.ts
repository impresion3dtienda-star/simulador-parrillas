import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { caja, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

const crear = (codigo: string, conPatas: boolean): Pieza => ({
  codigo,
  nombre: 'Mesón auxiliar de madera',
  medidas: [450, 500, 36],
  encaje: { tipo: 'fija', posicion: [815, 0, 0] },
  forma() {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) caja(g, [73, 500, 36], [-187.5 + i * 75, 250, 0], material.madera, 5);
    tubo(g, [[-150, 4, 18], [-150, -40, 18], [150, -40, 18], [150, 4, 18]], 14, material.inox);
    if (conPatas) {
      for (const x of [-190, 190]) for (const y of [35, 465]) caja(g, [36, 36, 866], [x, y, -865], material.inoxOscuro, 3);
      for (const y of [35, 465]) caja(g, [350, 28, 28], [0, y, -700], material.inoxOscuro, 3);
    }
    return g;
  },
});

// Sobre la obra.
export const meson = crear('Q-011', false);
// Con patas propias, para la que va con bandeja.
export const mesonPatas = crear('Q-011B', true);
