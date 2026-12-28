import * as THREE from 'three';
import { PISO, type Obra } from '../../../comun/escena/obra';
import { superficie as s } from '../../../comun/escena/superficies';
import { arbusto, coiron, enredadera, lavanda } from '../../../comun/escena/natura';
import { azar } from '../../../comun/escena/materiales';

// Móvil: patio de casa de campo, a cielo abierto y a plena luz.
export function patio(o: Obra) {
  const { caja, cilindro } = o;
  const roble = s.roble(), vieja = s.maderaVieja();

  // Tarima de madera bajo la parrilla.
  // Va enterrada para que las ruedas apoyen justo encima.
  caja(3.7, 0.05, 2.9, s.tablas(), 0, 0, 0.1, 0.006).position.y = PISO - 0.01;

  // Muro de adobe encalado con zócalo de piedra y coronación de tejas.
  caja(5, 2.05, 0.42, s.adobe(), 0.1, 0, -1.95, 0.05);
  caja(5.1, 0.42, 0.5, s.piedra(), 0.1, 0, -1.95, 0.03);
  for (const l of [-1, 1]) {
    const faldon = new THREE.Group();
    faldon.position.set(0.1, PISO + 2.13, -1.95 + l * 0.15);
    faldon.rotation.x = l * 0.42;
    o.sumar(faldon);
    o.tejas(5.2, 1, faldon, 12 + l);
  }
  const cumbrera = cilindro(0.085, 0.085, 5.2, s.barro(), 0.1, 0, -1.95);
  cumbrera.rotation.z = Math.PI / 2;
  cumbrera.position.y = PISO + 2.2;

  // Ventana antigua con postigos.
  caja(0.98, 1.08, 0.08, vieja, 1.55, 0.82, -1.73);
  caja(0.84, 0.94, 0.09, o.liso('#14110e'), 1.55, 0.89, -1.728);
  for (let i = 0; i < 5; i++) cilindro(0.009, 0.009, 0.94, o.fierro, 1.22 + i * 0.165, 0.89, -1.67, 10);
  for (const l of [-1, 1])
    for (let t = 0; t < 4; t++) caja(0.112, 1.04, 0.035, s.tablas(), 1.55 + l * (0.56 + t * 0.116), 0.84, -1.71, 0.004);
  caja(1.14, 0.07, 0.17, vieja, 1.55, 0.76, -1.68);

  // Mesa auxiliar con el asado listo.
  const mx = 1.28, mz = -0.55;
  for (let i = 0; i < 5; i++) caja(1.05, 0.045, 0.125, roble, mx, 0.79, mz - 0.26 + i * 0.13, 0.008);
  for (const a of [-0.45, 0.45]) {
    for (const b of [-0.24, 0.24]) caja(0.075, 0.78, 0.075, vieja, mx + a, 0.01, mz + b);
    caja(0.05, 0.08, 0.48, vieja, mx + a, 0.66, mz);
  }
  caja(0.95, 0.03, 0.46, vieja, mx, 0.22, mz);
  o.tabla(mx - 0.18, 0.835, mz + 0.06, -0.15);
  o.botella(mx + 0.28, 0.835, mz - 0.14);
  o.copa(mx + 0.2, 0.835, mz + 0.1);
  o.copa(mx + 0.35, 0.835, mz + 0.06);
  // Canasto con pan, abajo.
  o.torno([[0, 0], [0.13, 0], [0.18, 0.13], [0.165, 0.13], [0.12, 0.02], [0, 0.02]], s.roble(), mx - 0.22, 0.25, mz);
  for (let i = 0; i < 5; i++) {
    const pan = o.poner(new THREE.SphereGeometry(0.055, 18, 12), o.liso('#c08a4c'), mx - 0.22 + (azar(i) - 0.5) * 0.17, 0.37, mz + (azar(i + 5) - 0.5) * 0.17);
    pan.scale.y = 0.65;
  }
  caja(0.28, 0.36, 0.17, o.liso('#a98a60'), mx + 0.24, 0.25, mz, 0.05);
  caja(0.284, 0.12, 0.174, o.liso('#26211c'), mx + 0.24, 0.33, mz, 0.05);

  // Barril con farol y macetas.
  o.barril(-1.42, 0.02, -0.95);
  o.farol(-1.48, 0.86, -0.98, 1.2);
  o.botella(-1.27, 0.86, -0.85);
  for (const [x, z, r, n] of [[-2.05, -0.75, 0.22, 1], [-1.95, -0.2, 0.15, 2], [2.35, -1.15, 0.24, 3], [2.2, -0.55, 0.16, 4], [0.45, -1.5, 0.17, 5]]) {
    const y = PISO + o.maceta(x, 0.02, z, r);
    o.sumar(n % 2 ? (n === 3 ? arbusto(x, y - 0.06, z, 0.36, 71) : coiron(x, y - 0.02, z, 0.62, 72 + n)) : lavanda(x, y, z, r * 0.85, 70 + n));
  }

  // Buganvilia y parra sobre el muro.
  o.sumar(enredadera([[-2.2, -0.3, -1.7, 0.28, 0.35], [-2.15, 0.3, -1.7, 0.32, 0.3], [-1.95, 0.85, -1.68, 0.38, 0.3], [-1.45, 1.05, -1.68, 0.3, 0.3], [-0.95, 1.12, -1.7, 0.22, 0.4]], 2400, 81));
  o.hilo([[-2.2, 0, -1.66], [-2.1, 0.7, -1.7], [-2.2, 1.2, -1.7], [-1.8, 1.8, -1.7], [-0.9, 2.02, -1.7]], 0.025, s.corteza());


}
