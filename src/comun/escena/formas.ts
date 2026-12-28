import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Ayudas para modelar. Todo en milímetros: x = derecha, y = fondo, z = arriba.
export type P = [x: number, y: number, z: number];

export const punto = ([x, y, z]: P) => new THREE.Vector3(x / 1000, z / 1000, -y / 1000);

export function malla(geometria: THREE.BufferGeometry, mat: THREE.Material) {
  const m = new THREE.Mesh(geometria, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Caja con cantos redondeados, ubicada por su centro en x/y y su base en z.
export function caja(
  g: THREE.Object3D, [ancho, fondo, alto]: P, [x, y, z]: P, mat: THREE.Material, radio = 2,
) {
  const r = Math.min(radio, ancho / 2.1, fondo / 2.1, alto / 2.1);
  const m = malla(new RoundedBoxGeometry(ancho / 1000, alto / 1000, fondo / 1000, 2, r / 1000), mat);
  m.position.copy(punto([x, y, z + alto / 2]));
  g.add(m);
  return m;
}

// Barra redonda entre dos puntos.
export function barra(
  g: THREE.Object3D, desde: P, hasta: P, diametro: number, mat: THREE.Material, lados = 16,
) {
  const a = punto(desde);
  const dir = punto(hasta).sub(a);
  const r = diametro / 2000;
  const m = malla(new THREE.CylinderGeometry(r, r, dir.length(), lados), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.add(m);
  return m;
}

// Tubo doblado que pasa por varios puntos (manillas, bordes).
export function tubo(g: THREE.Object3D, puntos: P[], diametro: number, mat: THREE.Material) {
  const camino = new THREE.CurvePath<THREE.Vector3>();
  const v = puntos.map(punto);
  for (let i = 1; i < v.length; i++) camino.add(new THREE.LineCurve3(v[i - 1], v[i]));
  for (let i = 1; i < v.length; i++) barra(g, puntos[i - 1], puntos[i], diametro, mat, 12);
  for (const p of v.slice(1, -1)) {
    const codo = malla(new THREE.SphereGeometry(diametro / 2000, 12, 8), mat);
    codo.position.copy(p);
    g.add(codo);
  }
}
