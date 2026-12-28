import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { tubo, type P } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { desdePiso } from '../medidas';

// Los tres ganchos van a la misma distancia que el pincho y el canastillo que cuelgan de ellos.
export const GANCHOS = [-149.5, 0, 149.5];

export const ganchos: Pieza = {
  codigo: 'P360-65-10',
  nombre: 'Juego de 3 ganchos',
  medidas: [334, 6, 124],
  encaje: { tipo: 'fija', posicion: desdePiso(0, 0, 1240) },
  requiere: 'P360-65-06',
  forma() {
    const g = new THREE.Group(), r = 17;
    for (const x of GANCHOS) {
      const curva = (lado: number): P[] => Array.from({ length: 9 }, (_, i) => {
        const a = (i / 8) * Math.PI;
        return [x + lado * (-r + r * Math.cos(a)), 0, lado * (42 + r * Math.sin(a))];
      });
      tubo(g, [...curva(1).reverse(), ...curva(-1)], 6, material.inox);
    }
    return g;
  },
};
