import * as THREE from 'three';
import { barra, malla, type P } from '../../../comun/escena/formas';

// Medidas del kit (mm): radio exterior y radio del hueco central.
export const R = 550;
export const I = 231;

export const polar = (r: number, grados: number, z = 0): P => {
  const a = (grados * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a), z];
};

// Trozo de corona entre dos ángulos, con su grosor hacia arriba.
export function corona(
  g: THREE.Object3D, ro: number, ri: number, a0: number, a1: number,
  z: number, alto: number, mat: THREE.Material,
) {
  const rad = Math.PI / 180;
  const forma = new THREE.Shape();
  forma.absarc(0, 0, ro / 1000, a0 * rad, a1 * rad, false);
  forma.absarc(0, 0, ri / 1000, a1 * rad, a0 * rad, true);
  const m = malla(
    new THREE.ExtrudeGeometry(forma, { depth: alto / 1000, bevelEnabled: false, curveSegments: 48 }),
    mat,
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = z / 1000;
  g.add(m);
}

// Arco hecho con barras cortas.
export function arco(
  g: THREE.Object3D, r: number, a0: number, a1: number, z: number,
  diametro: number, mat: THREE.Material,
) {
  const pasos = Math.max(4, Math.round((a1 - a0) / 6));
  for (let i = 0; i < pasos; i++)
    barra(g, polar(r, a0 + ((a1 - a0) * i) / pasos, z),
      polar(r, a0 + ((a1 - a0) * (i + 1)) / pasos, z), diametro, mat, 8);
}
