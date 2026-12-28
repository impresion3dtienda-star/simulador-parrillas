import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { tubo, type P } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { arco, polar, R } from './sector';

export const domo: Pieza = {
  codigo: 'C-012',
  nombre: 'Domo Halo con ganchos',
  medidas: [940, 940, 831],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    const radio = R * 0.74;
    for (const a of [30, 120, 210, 300]) {
      const puntos: P[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        puntos.push(polar(R - 25 - (R - 25 - radio) * t ** 1.65, a, 820 * t));
      }
      tubo(g, puntos, 24, material.grafito);
    }
    arco(g, radio, 0, 360, 820, 30, material.grafito);
    for (const a of [40, 130, 220]) {
      const [x, y] = polar(radio, a);
      const gancho = (dx: number, z: number): P => [x + dx, y, z];
      tubo(g, [gancho(14, 800), gancho(16, 835), gancho(0, 842), gancho(-4, 815), gancho(0, 760),
        gancho(14, 735), gancho(6, 715), gancho(-12, 725)], 8, material.inox);
    }
    return g;
  },
};
