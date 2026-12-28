import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { azar, material } from './materiales';

// Piscina hundida, a la izquierda. Límites en metros.
const PISCINA = { x1: -4.4, x2: -2.45, z1: -1.4, z2: 2 };

// Terraza de referencia, en colores suaves para que destaquen las parrillas.
export function crearTerraza(piso: number) {
  const g = new THREE.Group();
  const mat = (color: string, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
  const pasto = mat('#7d8a68', 1);
  const losa = mat('#a9a398');
  const borde = mat('#d3cec2');
  const azulejo = mat('#4d93a6', 0.4);
  const agua = new THREE.MeshStandardMaterial({
    color: '#5fbccd', roughness: 0.05, transparent: true, opacity: 0.72,
  });
  const hoja = mat('#55704a');
  const tronco = mat('#5d4632');
  const maceta = mat('#8d8880');
  const tela = mat('#cfc9bd');

  function poner(geometria: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) {
    const malla = new THREE.Mesh(geometria, m);
    malla.position.set(x, piso + y, z);
    malla.castShadow = malla.receiveShadow = true;
    g.add(malla);
    return malla;
  }
  // Caja ubicada por su centro en x/z y su BASE en y, para que nada quede en el aire.
  const caja = (a: number, al: number, f: number, m: THREE.Material, x: number, base: number, z: number) =>
    poner(new RoundedBoxGeometry(a, al, f, 2, Math.min(0.012, al / 2.5)), m, x, base + al / 2, z);
  const cilindro = (r1: number, r2: number, al: number, m: THREE.Material, x: number, base: number, z: number) =>
    poner(new THREE.CylinderGeometry(r1, r2, al, 20), m, x, base + al / 2, z);

  // Suelo con el hueco de la piscina.
  const { x1, x2, z1, z2 } = PISCINA;
  const suelo = new THREE.Shape().absarc(0, 0, 16, 0, Math.PI * 2);
  const hueco = new THREE.Path();
  hueco.moveTo(x1, -z2);
  for (const [x, y] of [[x2, -z2], [x2, -z1], [x1, -z1], [x1, -z2]]) hueco.lineTo(x, y);
  suelo.holes.push(hueco);
  poner(new THREE.ShapeGeometry(suelo, 48), pasto, 0, 0, 0).rotation.x = -Math.PI / 2;

  // Piscina: fondo, paredes, agua y borde.
  const ancho = x2 - x1, largo = z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  caja(ancho, 0.05, largo, azulejo, cx, -0.75, cz);
  for (const x of [x1 - 0.03, x2 + 0.03]) caja(0.06, 0.7, largo, azulejo, x, -0.7, cz);
  for (const z of [z1 - 0.03, z2 + 0.03]) caja(ancho, 0.7, 0.06, azulejo, cx, -0.7, z);
  poner(new THREE.PlaneGeometry(ancho, largo), agua, cx, -0.1, cz).rotation.x = -Math.PI / 2;
  for (const x of [x1 - 0.13, x2 + 0.13]) caja(0.26, 0.04, largo + 0.52, borde, x, 0, cz);
  for (const z of [z1 - 0.13, z2 + 0.13]) caja(ancho, 0.04, 0.26, borde, cx, 0, z);
  // Escalera: cada pasamano baja hasta el borde por un lado y hasta el agua por el otro.
  for (const z of [1, 1.35]) {
    cilindro(0.018, 0.018, 0.4, material.inox, x2 + 0.16, 0.04, z);
    cilindro(0.018, 0.018, 0.9, material.inox, x2 - 0.16, -0.46, z);
    poner(new THREE.TorusGeometry(0.16, 0.018, 8, 24, Math.PI), material.inox, x2, 0.44, z);
  }

  // Losas bajo las dos parrillas.
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++) caja(0.68, 0.015, 0.68, losa, -1.75 + i * 0.7, 0, -0.75 + j * 0.7);

  // Mesa con cuatro sillas, apartada al fondo a la derecha.
  const mx = 4.9, mz = -1.3;
  caja(0.9, 0.05, 1.5, material.madera, mx, 0.71, mz);
  for (const dx of [-0.38, 0.38])
    for (const dz of [-0.66, 0.66]) caja(0.06, 0.71, 0.06, material.grafito, mx + dx, 0, mz + dz);
  for (const lado of [-1, 1])
    for (const dz of [-0.38, 0.38]) {
      const x = mx + lado * 0.66, z = mz + dz;
      for (const a of [-0.17, 0.17])
        for (const b of [-0.17, 0.17]) caja(0.035, 0.43, 0.035, material.grafito, x + a, 0, z + b);
      caja(0.42, 0.05, 0.42, tela, x, 0.43, z);
      caja(0.05, 0.42, 0.42, tela, x + lado * 0.2, 0.47, z);
    }

  // Cierro y arbustos al fondo.
  const cierro = mat('#8c7a66');
  for (let x = -8; x <= 8; x += 0.17) caja(0.14, 1.2, 0.04, cierro, x, 0, -3.4);
  const mata = new THREE.IcosahedronGeometry(1, 1);
  const follaje = (x: number, y: number, z: number, r: number) => {
    poner(mata, hoja, x, y, z).scale.setScalar(r);
  };
  for (let i = 0; i < 30; i++) {
    const r = 0.22 + azar(i) * 0.16;
    follaje(-7.5 + i * 0.52, r * 0.7, -3.1, r);
  }

  // Maceteros: el tronco une las hojas con la maceta.
  for (const [x, z] of [[-1.9, -0.75], [1.75, -0.75]]) {
    cilindro(0.2, 0.14, 0.4, maceta, x, 0, z);
    cilindro(0.025, 0.035, 0.45, tronco, x, 0.38, z);
    follaje(x, 0.92, z, 0.22);
    follaje(x - 0.12, 0.8, z + 0.05, 0.14);
    follaje(x + 0.12, 0.84, z - 0.04, 0.14);
  }
  return g;
}

// Degradado de cielo para el fondo.
export function crearCielo() {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 256;
  const c = canvas.getContext('2d')!;
  const degradado = c.createLinearGradient(0, 0, 0, 256);
  degradado.addColorStop(0, '#8fb0cc');
  degradado.addColorStop(1, '#dfe2dd');
  c.fillStyle = degradado;
  c.fillRect(0, 0, 2, 256);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}
