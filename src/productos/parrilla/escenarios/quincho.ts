import * as THREE from 'three';
import { PISO, type Obra } from '../../../comun/escena/obra';
import { superficie as s } from '../../../comun/escena/superficies';
import { arbusto, enredadera, lavanda } from '../../../comun/escena/natura';
import { azar, material } from '../../../comun/escena/materiales';
import { hogar } from './hogar';

// Empotrada: quincho de campo con techo de tejas. Devuelve el techo, que a veces se esconde.
export function quincho(o: Obra) {
  const { caja, cilindro } = o;
  const roble = s.roble(), vieja = s.maderaVieja(), ladrillo = s.ladrillo();

  caja(5.4, 0.04, 3, s.greda(), 0, 0, 0.6, 0.008);

  // Muro de piedra y obra de ladrillo.
  caja(5.1, 2.75, 0.3, s.piedra(), 0, 0, -0.85, 0.02);
  hogar(o, ladrillo, s.greda());

  // Mesones con cubierta gruesa y puertas de tabla.
  for (const l of [-1, 1]) {
    const x = l * 1.36, ancho = 1.52;
    caja(ancho, 0.61, 0.6, ladrillo, x, 0.03, -0.36);
    caja(ancho + 0.03, 0.055, 0.7, roble, x + l * 0.015, 0.64, -0.33, 0.012);
    for (let p = 0; p < 3; p++) {
      const px = x + (p - 1) * 0.48;
      caja(0.43, 0.5, 0.012, material.negro, px, 0.08, -0.056);
      for (let t = 0; t < 4; t++) caja(0.1, 0.48, 0.022, vieja, px - 0.156 + t * 0.104, 0.09, -0.046, 0.004);
      for (const y of [0.17, 0.45]) caja(0.41, 0.032, 0.012, o.fierro, px, y, -0.03, 0.002);
      o.aro(0.024, 0.004, o.fierro, px + 0.15, 0.34, -0.024).rotation.x = 0;
    }
  }
  // Sobre los mesones.
  o.tabla(-1.5, 0.695, -0.28, 0.25);
  o.botella(-1.0, 0.695, -0.52);
  o.botella(-0.9, 0.695, -0.45, 0.95);
  o.copa(-0.84, 0.695, -0.2);
  const saco = o.liso('#a98a60');
  caja(0.32, 0.42, 0.18, saco, -1.95, 0.695, -0.5, 0.05);
  caja(0.325, 0.15, 0.184, o.liso('#26211c'), -1.95, 0.78, -0.5, 0.05);
  o.farol(1.95, 0.695, -0.48, 1.25);
  for (let i = 0; i < 3; i++) o.torno([[0, 0], [0.05, 0], [0.075, 0.07], [0.055, 0.15], [0.06, 0.17], [0, 0.16]], s.barro(), 1.36 + i * 0.17, 0.695, -0.55);

  // Repisas de viga, con vajilla de greda y ristras.
  for (const l of [-1, 1]) {
    caja(1.15, 0.055, 0.24, vieja, l * 1.45, 1.5, -0.58, 0.01);
    for (const d of [-0.42, 0.42]) caja(0.05, 0.13, 0.16, vieja, l * 1.45 + d, 1.37, -0.62);
    for (let i = 0; i < 6; i++) {
      const x = l * 1.45 - 0.45 + i * 0.18;
      if (azar(i * 3 + l) > 0.55) o.botella(x, 1.555, -0.6, 0.85);
      else o.torno([[0, 0], [0.04, 0], [0.062, 0.06], [0.045, 0.12], [0.05, 0.14], [0, 0.13]], s.barro(), x, 1.555, -0.58);
    }
    o.ristra(l * 1.12, 1.4, -0.52, true, 3 + l);
    o.ristra(l * 1.3, 1.4, -0.52, false, 7 + l);
    o.ristra(l * 1.62, 1.4, -0.52, true, 11 + l);
  }

  // Techo de tejas sobre vigas y postes de tronco.
  for (const l of [-1, 1]) {
    cilindro(0.085, 0.1, 2.34, s.corteza(), l * 2.42, 0.2, 1.25);
    caja(0.32, 0.24, 0.32, s.piedra(), l * 2.42, 0, 1.25, 0.03);
  }
  const techo = new THREE.Group();
  o.en(techo, () => {
    cilindro(0.085, 0.085, 5.5, s.corteza(), 0, -0.17, 1.25).rotation.z = Math.PI / 2;
  });
  techo.children[0].position.y = PISO + 2.58;
  const agua = new THREE.Group();
  agua.position.set(0, PISO + 2.98, 0.22);
  agua.rotation.x = 0.2;
  techo.add(agua);
  const tabla = new THREE.BoxGeometry(0.17, 0.025, 2.75), viga = new THREE.BoxGeometry(0.09, 0.13, 2.8);
  for (let x = -2.7; x < 2.75; x += 0.175) {
    const t = new THREE.Mesh(tabla, vieja);
    t.position.x = x;
    agua.add(t);
  }
  for (let x = -2.5; x < 2.6; x += 0.625) {
    const v = new THREE.Mesh(viga, vieja);
    v.position.set(x, -0.078, 0);
    agua.add(v);
  }
  o.tejas(5.6, 10, agua, 9);
  techo.traverse((m) => (m.castShadow = false));
  // La sombra del techo se mantiene aunque el techo se esconda.
  const sombra = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 2.8),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  sombra.position.copy(agua.position);
  sombra.rotation.copy(agua.rotation);
  sombra.castShadow = true;
  o.sumar(techo, sombra);
  o.en(techo, () => {
    for (const x of [-1.5, 1.5]) {
      cilindro(0.004, 0.004, 0.55, o.fierro, x, 2.2, 0.35, 6);
      o.farol(x, 1.87, 0.35, 1.1);
    }
  });
  o.luz(0, 1.8, 0.95, 2.6);

  // Barril, plantas y árboles alrededor.
  o.barril(2.0, 0.04, 0.5);
  o.farol(2.0, 0.88, 0.5);
  for (const [x, z, r, n] of [[-2.25, 0.35, 0.2, 1], [-2.55, 0.85, 0.16, 2], [2.85, 0.95, 0.19, 3]]) {
    const y = o.maceta(x, 0.04, z, r);
    if (n === 1) o.sumar(arbusto(x, PISO + y - 0.05, z, 0.3, 21));
    else o.sumar(lavanda(x, PISO + y, z, r * 0.8, 20 + n));
  }
  o.sumar(enredadera([[-2.5, 0.2, -0.75, 0.3, 0.5], [-2.45, 0.8, -0.72, 0.36, 0.45], [-2.3, 1.35, -0.7, 0.34, 0.4], [-2.55, 1.8, -0.8, 0.34, 0.6]], 1900, 31));

  return { objeto: techo, borde: 1.5, alto: 1.5 };
}
