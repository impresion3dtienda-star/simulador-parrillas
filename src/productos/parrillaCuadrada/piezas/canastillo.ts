import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, malla, punto } from '../../../comun/escena/formas';
import { azar, material } from '../../../comun/escena/materiales';
import { desdePiso } from '../medidas';

export const canastillo: Pieza = {
  codigo: 'P360-65-13',
  nombre: 'Canastillo colgante para verduras',
  medidas: [159, 49, 213],
  encaje: { tipo: 'fija', posicion: desdePiso(149.5, 0, 974) },
  requiere: 'P360-65-10',
  forma() {
    const g = new THREE.Group();
    const m = material.inox, w = 155, d = 45, h = 150;
    for (const y of [-d / 2, d / 2]) {
      for (let i = 0; i < 7; i++) barra(g, [-w / 2 + (i * w) / 6, y, 0], [-w / 2 + (i * w) / 6, y, h], 4, m, 6);
      for (let i = 0; i < 8; i++) barra(g, [-w / 2, y, (i * h) / 7], [w / 2, y, (i * h) / 7], 4, m, 6);
    }
    for (const x of [-w / 2, w / 2])
      for (let i = 0; i < 5; i++) barra(g, [x, -d / 2, (i * h) / 4], [x, d / 2, (i * h) / 4], 4, m, 6);
    barra(g, [0, 0, h], [0, 0, h + 60], 6, m, 8);
    barra(g, [-w / 4, 0, h + 58], [w / 4, 0, h + 58], 6, m, 8);
    // Verduras asadas.
    ['#b5321f', '#4f7a2c', '#d8a02c'].forEach((color, k) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
      for (let i = 0; i < 5; i++) {
        const n = i * 3 + k, r = 13 + azar(n) * 4;
        const v = malla(new THREE.SphereGeometry(r / 1000, 12, 8), mat);
        v.position.copy(punto([-58 + (n % 5) * 29, (azar(n + 4) - 0.5) * 10, 18 + Math.floor(n / 5) * 30]));
        g.add(v);
      }
    });
    return g;
  },
};
