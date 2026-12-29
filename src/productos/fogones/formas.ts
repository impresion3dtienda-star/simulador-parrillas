import * as THREE from 'three';
import type { Pieza, Punto } from '../../comun/pieza';
import { barra, caja, malla, punto, type P } from '../../comun/escena/formas';
import { trozoCarbon } from '../../comun/escena/desgaste';
import { azar, material } from '../../comun/escena/materiales';

type G = THREE.Object3D;
type M = THREE.Material;
// Nivel de la plazoleta del fogón, en milímetros, medido desde la superficie de las parrillas.
export const SUELO = -886;

// Pieza de un fogón; su posición se mide desde el suelo.
export const pieza = (
  codigo: string, nombre: string, medidas: Punto, [x, y, z]: Punto, dibujar: (g: THREE.Group) => void, grupo?: string,
): Pieza => ({
  codigo, nombre, medidas, grupo, para: codigo.slice(0, 3),
  encaje: { tipo: 'fija', posicion: [x, y, z + SUELO] },
  forma() {
    const g = new THREE.Group();
    dibujar(g);
    return g;
  },
});

// Perfil cerrado [radio, altura] que gira en torno al centro. Con pocos lados queda plegado.
export function torno(g: G, perfil: [number, number][], mat: M, lados = 72, ovalo = 1) {
  perfil.forEach(([r1, z1], i) => {
    const [r2, z2] = perfil[(i + 1) % perfil.length];
    if (r1 === 0 && r2 === 0) return;
    let t: THREE.BufferGeometry = new THREE.LatheGeometry([[r1, z1], [r2, z2]].map(([r, z]) => new THREE.Vector2(r / 1000, z / 1000)), lados);
    if (ovalo !== 1) t.scale(1, 1, ovalo);
    if (lados < 16) t = t.toNonIndexed();
    if (lados < 16 || ovalo !== 1) t.computeVertexNormals();
    g.add(malla(t, mat));
  });
}
export const anillo = (g: G, fuera: number, dentro: number, alto: number, z: number, mat: M, lados = 72) =>
  torno(g, [[dentro, z], [fuera, z], [fuera, z + alto], [dentro, z + alto]], mat, lados);
export const disco = (g: G, r: number, alto: number, z: number, mat: M, lados = 72, ovalo = 1) =>
  torno(g, [[0, z], [r, z], [r, z + alto], [0, z + alto]], mat, lados, ovalo);

// Marco rectangular.
export function marco(g: G, ancho: number, fondo: number, grosorX: number, grosorY: number, alto: number, z: number, mat: M) {
  for (const l of [-1, 1]) {
    caja(g, [ancho, grosorY, alto], [0, (l * (fondo - grosorY)) / 2, z], mat);
    caja(g, [grosorX, fondo - grosorY * 2, alto], [(l * (ancho - grosorX)) / 2, 0, z], mat);
  }
}
export function patas(g: G, ancho: number, fondo: number, alto: number, mat: M, z = 0) {
  for (const x of [-1, 1]) for (const y of [-1, 1]) caja(g, [43, 43, alto], [(x * ancho) / 2, (y * fondo) / 2, z], mat, 3);
}

export function parrillaRedonda(g: G, r: number, apoyo = 0, x0 = 0, z = 0) {
  const parte = new THREE.Group();
  parte.position.copy(punto([x0, 0, z]));
  g.add(parte);
  anillo(parte, r, r - 9, 9, 0, material.inox);
  const n = Math.floor((r - 14) / 24);
  for (let i = -n; i <= n; i++) {
    const y = Math.sqrt((r - 6) ** 2 - (i * 24) ** 2);
    barra(parte, [i * 24, -y, 5], [i * 24, y, 5], 7.6, material.inox, 8);
  }
  if (apoyo) for (const a of [45, 135, 225, 315]) {
    const t = (a * Math.PI) / 180, k = r - 12;
    barra(parte, [k * Math.cos(t), k * Math.sin(t), -apoyo], [k * Math.cos(t), k * Math.sin(t), 4], 9, material.inoxOscuro, 8);
  }
}
export function parrillaRecta(g: G, ancho: number, fondo: number) {
  marco(g, ancho, fondo, 9, 9, 9, 0, material.inox);
  const n = Math.floor((ancho / 2 - 14) / 25);
  for (let i = -n; i <= n; i++) barra(g, [i * 25, -fondo / 2 + 5, 5], [i * 25, fondo / 2 - 5, 5], 7.6, material.inox, 8);
}
export function bandejaCenizas(g: G, ancho: number, fondo: number, alto: number) {
  caja(g, [ancho, fondo, 4], [0, 0, 0], material.inoxOscuro, 1);
  marco(g, ancho, fondo, 4, 4, alto, 0, material.inoxOscuro);
  caja(g, [100, 14, Math.min(13, alto - 4)], [0, -fondo / 2 - 7, 2], material.fierro);
}
// Poste al borde con un brazo que sostiene una parrilla sobre las brasas.
export function brazo(g: G, r: number, alcance: number) {
  barra(g, [0, 0, 0], [0, 0, 245], 34, material.inoxOscuro, 24);
  barra(g, [0, 0, 226], [-alcance, 0, 226], 18, material.inoxOscuro);
  barra(g, [0, 0, 245], [0, 0, 262], 44, material.negro, 24);
  parrillaRedonda(g, r, 0, -alcance, 235);
}

// Cama de brasas de carbón dentro de un óvalo o un rectángulo.
export function brasas(g: G, rx: number, ry: number, z: number, recta = false) {
  const trozo = trozoCarbon(0.026), t = new THREE.Object3D();
  const cuantas = Math.round((rx * ry) / 480);
  [material.brasa, material.brasaSuave, material.carbon].forEach((mat, k) => {
    const m = new THREE.InstancedMesh(trozo, mat, cuantas);
    for (let i = 0; i < cuantas; i++) {
      const n = i + k * 700, a = azar(n + 0.3) * Math.PI * 2, r = Math.sqrt(azar(n)) * 0.94;
      const [u, v] = recta ? [azar(n) * 1.9 - 0.95, azar(n + 0.3) * 1.9 - 0.95] : [r * Math.cos(a), r * Math.sin(a)];
      // Más alta al centro.
      const p: P = [u * rx, v * ry, z + 14 + azar(n + 0.6) * 14 + 26 * (1 - Math.min(1, u * u + v * v))];
      t.position.copy(punto(p));
      t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
      t.scale.setScalar(0.55 + azar(n + 3) * 0.7);
      t.updateMatrix();
      m.setMatrixAt(i, t.matrix);
    }
    m.receiveShadow = true;
    g.add(m);
  });
}
