import * as THREE from 'three';
import { crearObra, PISO, type Obra, type Terreno } from '../../../comun/escena/obra';
import { mapear, superficie as s } from '../../../comun/escena/superficies';
import { arbol, bola, cipres, enredadera, lavanda, podada, prado, rosal, seto } from '../../../comun/escena/natura';
import { azar } from '../../../comun/escena/materiales';
import { fundir } from '../../../comun/escena/fundir';
import { armarRincones } from './lugares';
import { hogar, pedestal } from './hogar';

const blanco = new THREE.MeshStandardMaterial({ color: '#ece6d8', roughness: 0.68 });
const verde = new THREE.MeshStandardMaterial({ color: '#3d4f43', roughness: 0.5 });
const bronce = new THREE.MeshStandardMaterial({ color: '#b08d4c', metalness: 0.9, roughness: 0.35 });
const caoba = new THREE.MeshStandardMaterial({ color: '#5a3320', roughness: 0.4 });
const azul = new THREE.MeshPhysicalMaterial({ color: '#2f4a7a', roughness: 0.2, clearcoat: 0.8 });
const loza = new THREE.MeshPhysicalMaterial({ color: '#efece4', roughness: 0.2, clearcoat: 0.8 });

const en = (r: number, grados: number): [number, number] => {
  const a = (grados * Math.PI) / 180;
  return [r * Math.cos(a), -r * Math.sin(a)];
};

function columna(o: Obra, x: number, z: number, y: number, alto: number, r = 0.115) {
  o.caja(r * 3, 0.09, r * 3, s.caliza(), x, y, z, 0.006);
  const h = alto - 0.17;
  o.torno([[0, 0], [r * 1.42, 0], [r * 1.45, 0.03], [r * 1.38, 0.06], [r * 1.12, 0.075], [r * 1.2, 0.1], [r * 1.02, 0.125],
    [r, 0.16], [r * 1.0, h * 0.35], [r * 0.84, h - 0.14], [r * 0.95, h - 0.125], [r * 0.95, h - 0.105], [r * 0.84, h - 0.095],
    [r * 0.86, h - 0.06], [r * 1.3, h - 0.01], [r * 1.3, h], [0, h]], blanco, x, y + 0.09, z);
  o.caja(r * 2.9, 0.08, r * 2.9, blanco, x, y + alto - 0.08, z, 0.006);
}

// Copa de jardín en piedra; devuelve dónde plantar.
function copon(o: Obra, x: number, y: number, z: number, r: number) {
  o.caja(r * 1.3, r * 0.22, r * 1.3, s.caliza(), x, y, z, 0.005);
  o.torno([[0, 0], [r * 0.52, 0], [r * 0.5, r * 0.1], [r * 0.22, r * 0.25], [r * 0.2, r * 0.42], [r * 0.6, r * 0.62], [r * 0.86, r * 1.05],
    [r * 0.88, r * 1.4], [r * 1.08, r * 1.5], [r * 1.08, r * 1.6], [r * 0.9, r * 1.6], [r * 0.85, r * 1.45], [0, r * 1.45]], blanco, x, y + r * 0.22, z);
  return PISO + y + r * 1.66;
}

// Arco con moldura, sobre un muro que mira a +z.
function arcada(o: Obra, x: number, y: number, z: number, ancho: number, alto: number, fondo: THREE.Material) {
  const forma = (a: number, h: number) => {
    const f = new THREE.Shape(), r = a / 2;
    f.moveTo(-r, 0);
    f.lineTo(r, 0);
    f.lineTo(r, h - r);
    f.absarc(0, h - r, r, 0, Math.PI, false);
    f.lineTo(-r, 0);
    return f;
  };
  const marco = forma(ancho + 0.2, alto + 0.1);
  marco.holes.push(forma(ancho, alto));
  o.poner(new THREE.ExtrudeGeometry(marco, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 28 }), blanco, x, y, z);
  o.poner(new THREE.ShapeGeometry(forma(ancho + 0.02, alto + 0.01), 28), fondo, x, y, z + 0.006);
  o.caja(0.11, 0.2, 0.1, blanco, x, y + alto - 0.05, z + 0.04, 0.008);
}

const balaustre: [number, number][] = [[0, 0], [0.05, 0], [0.05, 0.04], [0.028, 0.06], [0.03, 0.09], [0.052, 0.19], [0.046, 0.27], [0.024, 0.38], [0.03, 0.42], [0.048, 0.44], [0.048, 0.48], [0, 0.48]];
const perfilBalaustre = new THREE.LatheGeometry(balaustre.map(([a, b]) => new THREE.Vector2(a, b)), 12);

// Puerta de mueble con tablero y tirador.
function puerta(o: Obra, x: number, y: number, z: number, ancho: number, alto: number) {
  o.caja(ancho, alto, 0.02, verde, x, y, z, 0.004);
  for (const l of [-1, 1]) {
    o.caja(0.06, alto, 0.012, verde, x + l * (ancho / 2 - 0.03), y, z + 0.014, 0.004);
    o.caja(ancho, 0.06, 0.012, verde, x, y + (l > 0 ? alto - 0.06 : 0), z + 0.014, 0.004);
  }
  o.caja(ancho - 0.17, alto - 0.17, 0.014, verde, x, y + 0.085, z + 0.012, 0.006);
  o.poner(new THREE.SphereGeometry(0.014, 14, 10), bronce, x + ancho / 2 - 0.03, y + alto * 0.62, z + 0.034);
}

// Techo de pizarra de cuatro aguas.
function cuatroAguas(ancho: number, fondo: number, alto: number, cumbrera: number) {
  const a = ancho / 2, f = fondo / 2, c = cumbrera / 2, pos: number[] = [], uv: number[] = [], e = s.pizarra().userData.escala as number;
  const cara = (p: THREE.Vector3[]) => {
    const eje = p[1].clone().sub(p[0]).normalize(), normal = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    const sube = normal.clone().cross(eje);
    for (let i = 1; i + 1 < p.length; i++)
      for (const q of [p[0], p[i], p[i + 1]]) {
        pos.push(q.x, q.y, q.z);
        uv.push(q.clone().sub(p[0]).dot(eje) / e, q.clone().sub(p[0]).dot(sube) / e);
      }
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  cara([v(-a, 0, f), v(a, 0, f), v(c, alto, 0), v(-c, alto, 0)]);
  cara([v(a, 0, -f), v(-a, 0, -f), v(-c, alto, 0), v(c, alto, 0)]);
  cara([v(a, 0, f), v(a, 0, -f), v(c, alto, 0)]);
  cara([v(-a, 0, -f), v(-a, 0, f), v(-c, alto, 0)]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Empotrada: galería con columnas, cornisa y piso de damero.
function galeria(o: Obra) {
  const { caja, cilindro } = o;
  caja(5.6, 0.04, 3.2, s.caliza(), 0, 0, 0.6, 0.008);
  caja(5.2, 0.006, 2.6, s.damero(), 0, 0.038, 0.55, 0.002);

  // Muro con zócalo, pilastras y chimenea de piedra al centro.
  caja(5.1, 2.6, 0.3, s.estucoCrema(), 0, 0, -0.95, 0.004);
  caja(1.5, 2.6, 0.14, s.caliza(), 0, 0.04, -0.77, 0.006);
  for (const l of [-1, 1]) {
    caja(0.24, 2.45, 0.07, blanco, l * 2.4, 0.04, -0.775, 0.006);
    caja(0.28, 0.09, 0.1, blanco, l * 2.4, 2.32, -0.77, 0.006);
    // Hornacina con repisa de mármol y loza.
    const x = l * 1.52;
    arcada(o, x, 0.86, -0.8, 1.0, 1.36, verde);
    caja(0.98, 0.03, 0.16, s.marmol(), x, 1.42, -0.72, 0.005);
    caja(0.98, 0.012, 0.012, bronce, x, 1.408, -0.64, 0.002);
    for (let i = 0; i < 4; i++) {
      const px = x - 0.34 + i * 0.225;
      if (i % 2) {
        const p = o.torno([[0, 0], [0.05, 0.002], [0.1, 0.014], [0.1, 0.02], [0.05, 0.008], [0, 0.008]], i === 1 ? azul : loza, px, 1.552, -0.765);
        p.rotation.x = Math.PI / 2 - 0.2;
      } else o.torno([[0, 0], [0.034, 0], [0.06, 0.06], [0.055, 0.12], [0.026, 0.17], [0.036, 0.2], [0, 0.19]], i ? azul : loza, px, 1.45, -0.72);
    }
  }
  hogar(o, s.caliza(), s.marmol());

  // Muebles con tableros, tiradores de bronce y cubierta de mármol.
  for (const l of [-1, 1]) {
    const x = l * 1.36;
    caja(1.52, 0.09, 0.54, s.caliza(), x, 0.03, -0.38, 0.004);
    caja(1.52, 0.52, 0.6, verde, x, 0.12, -0.38, 0.004);
    for (let p = 0; p < 3; p++) puerta(o, x + (p - 1) * 0.5, 0.135, -0.072, 0.47, 0.47);
    caja(1.56, 0.025, 0.68, blanco, x + l * 0.015, 0.63, -0.35, 0.008);
    caja(1.6, 0.04, 0.73, s.marmol(), x + l * 0.03, 0.655, -0.335, 0.012);
  }
  o.tabla(-1.4, 0.695, -0.26, 0.2);
  o.botella(-0.86, 0.695, -0.5);
  o.copa(-0.84, 0.695, -0.28);
  o.copa(-0.96, 0.695, -0.34);
  for (let i = 0; i < 5; i++) o.plato(-1.95, 0.695 + i * 0.012, -0.4, 0.13);
  // Frutero y jarrón con flores.
  o.torno([[0, 0], [0.07, 0], [0.02, 0.03], [0.02, 0.07], [0.15, 0.12], [0.16, 0.14], [0.14, 0.13], [0, 0.09]], loza, 1.5, 0.695, -0.3);
  for (let i = 0; i < 6; i++) o.poner(new THREE.SphereGeometry(0.04, 18, 14), o.liso(['#c9a227', '#d98a2b', '#a63a22'][i % 3]), 1.5 + Math.cos(i * 1.05) * 0.075 * (i < 5 ? 1 : 0), 0.695 + (i < 5 ? 0.145 : 0.195), -0.3 + Math.sin(i * 1.25) * 0.075 * (i < 5 ? 1 : 0));
  o.torno([[0, 0], [0.06, 0], [0.09, 0.09], [0.05, 0.2], [0.065, 0.24], [0.05, 0.24], [0, 0.1]], azul, 1.98, 0.695, -0.45);
  o.sumar(rosal(1.98, PISO + 0.9, -0.45, 0.15, 21));

  // Columnas, entablamento con dentículos, frontón y techo de pizarra.
  for (const l of [-1, 1]) columna(o, l * 2.45, 1.45, 0.04, 2.36);
  const techo = new THREE.Group();
  o.en(techo, () => {
    caja(5.5, 0.05, 2.75, blanco, 0, 2.52, 0.3, 0.004);
    for (const z of [1.45]) caja(5.3, 0.3, 0.3, blanco, 0, 2.4, z, 0.008);
    for (const l of [-1, 1]) caja(0.3, 0.3, 2.2, blanco, l * 2.5, 2.4, 0.25, 0.008);
    caja(5.36, 0.03, 0.34, blanco, 0, 2.53, 1.45, 0.006);
    for (let i = 0; i < 48; i++) caja(0.055, 0.05, 0.05, blanco, -2.585 + i * 0.11, 2.65, 1.61, 0.004);
    caja(5.75, 0.06, 3.15, blanco, 0, 2.7, 0.35, 0.012);
    caja(5.95, 0.07, 3.35, blanco, 0, 2.76, 0.35, 0.02);
    o.poner(cuatroAguas(5.85, 3.25, 0.95, 2.7), s.pizarra(), 0, 2.83, 0.35);
    // Frontón central con medallón.
    const f = new THREE.Shape([[-1.25, 0], [1.25, 0], [0, 0.58]].map(([x, y]) => new THREE.Vector2(x, y)));
    const hueco = new THREE.Path([[-0.98, 0.07], [0, 0.5], [0.98, 0.07]].map(([x, y]) => new THREE.Vector2(x, y)));
    f.holes.push(hueco);
    o.poner(new THREE.ExtrudeGeometry(f, { depth: 0.16, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), blanco, 0, 2.84, 1.84);
    o.poner(new THREE.ExtrudeGeometry(new THREE.Shape([[-1.2, 0.01], [1.2, 0.01], [0, 0.55]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.1, bevelEnabled: false }), s.estucoCrema(), 0, 2.84, 0.8);
    o.poner(new THREE.TorusGeometry(0.1, 0.018, 10, 32), bronce, 0, 3.05, 1.92);
    for (const x of [-1.4, 1.4]) {
      cilindro(0.005, 0.005, 0.42, bronce, x, 2.12, 0.5, 8);
      o.farol(x, 1.78, 0.5, 1.15);
    }
  });
  techo.traverse((m) => (m.castShadow = false));
  const sombra = o.poner(new THREE.BoxGeometry(5.7, 0.05, 3), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, 2.75, 0.35);
  sombra.receiveShadow = false;
  o.sumar(techo);
  o.luz(0, 1.9, 0.9, 2.8, 5);

  for (const l of [-1, 1]) {
    const y = copon(o, l * 2.32, 0.04, 0.42, 0.21);
    o.sumar(bola(l * 2.32, y - 0.03, 0.42, 0.24, 30 + l));
  }
  return { objeto: techo, borde: 1.95, alto: 1.42 };
}

// Móvil: terraza de piedra frente a un muro con cornisa, postigos y rosas.
function terraza(o: Obra) {
  const { caja } = o;
  caja(3.7, 0.05, 2.9, s.caliza(), 0, 0, 0.1, 0.006).position.y = PISO - 0.01;
  caja(5, 2.05, 0.3, s.estucoCrema(), 0.1, 0, -1.95, 0.005);
  caja(5.08, 0.34, 0.4, s.caliza(), 0.1, 0, -1.95, 0.012);
  caja(5.12, 0.09, 0.42, blanco, 0.1, 1.98, -1.95, 0.012);
  caja(5.24, 0.06, 0.54, blanco, 0.1, 2.07, -1.95, 0.02);
  for (const x of [-2.2, 0.35, 2.4]) {
    caja(0.26, 1.66, 0.09, blanco, x, 0.34, -1.78, 0.006);
    caja(0.32, 0.08, 0.13, blanco, x, 1.9, -1.78, 0.008);
  }
  for (const x of [-2.2, 2.4]) o.sumar(bola(x, copon(o, x, 2.13, -1.95, 0.16) - 0.02, -1.95, 0.17, 60 + x));

  // Ventana en arco con postigos.
  arcada(o, 1.4, 0.72, -1.8, 0.72, 1.12, o.liso('#20272a'));
  for (const d of [-0.12, 0.12]) caja(0.02, 0.9, 0.02, blanco, 1.4 + d, 0.74, -1.78, 0.003);
  for (const y of [1.0, 1.3, 1.58]) caja(0.7, 0.02, 0.02, blanco, 1.4, y, -1.78, 0.003);
  caja(1.04, 0.06, 0.16, blanco, 1.4, 0.66, -1.75, 0.01);
  for (const l of [-1, 1]) {
    const x = 1.4 + l * 0.62;
    caja(0.3, 0.96, 0.03, verde, x, 0.72, -1.78, 0.005);
    for (let i = 0; i < 15; i++) caja(0.23, 0.045, 0.014, verde, x, 0.76 + i * 0.058, -1.758, 0.003).rotation.x = 0.4;
  }
  // Farol de muro.
  caja(0.05, 0.2, 0.03, bronce, -0.35, 1.38, -1.79, 0.008);
  o.hilo([[-0.35, 1.5, -1.79], [-0.35, 1.62, -1.7], [-0.35, 1.6, -1.6], [-0.35, 1.52, -1.58]], 0.009, bronce);
  o.farol(-0.35, 1.19, -1.58, 1);

  // Mesa auxiliar con patas torneadas y cubierta de mármol.
  const mx = 1.28, mz = -0.55;
  caja(1.08, 0.035, 0.64, s.marmol(), mx, 0.8, mz, 0.012);
  caja(0.98, 0.09, 0.54, caoba, mx, 0.71, mz, 0.006);
  for (const a of [-0.45, 0.45]) for (const b of [-0.23, 0.23])
    o.torno([[0, 0], [0.022, 0], [0.03, 0.05], [0.02, 0.08], [0.034, 0.16], [0.026, 0.2], [0.03, 0.22], [0.024, 0.4], [0.036, 0.58], [0.026, 0.62], [0.036, 0.65], [0.036, 0.72], [0, 0.72]], caoba, mx + a, 0.01, mz + b);
  caja(0.9, 0.025, 0.46, caoba, mx, 0.2, mz, 0.006);
  o.tabla(mx - 0.2, 0.835, mz + 0.06, -0.15);
  o.botella(mx + 0.3, 0.835, mz - 0.15);
  o.copa(mx + 0.2, 0.835, mz + 0.1);
  o.copa(mx + 0.36, 0.835, mz + 0.05);
  for (let i = 0; i < 5; i++) o.plato(mx + 0.18, 0.225 + i * 0.012, mz, 0.13);
  caja(0.34, 0.2, 0.3, s.roble(), mx - 0.22, 0.225, mz, 0.02);

  // Velador redondo de mármol y fierro.
  o.torno([[0, 0], [0.2, 0], [0.2, 0.02], [0.05, 0.05], [0.028, 0.12], [0.045, 0.2], [0.025, 0.3], [0.03, 0.6], [0.09, 0.68], [0, 0.68]], o.fierro, -1.42, 0.012, -0.95);
  o.cilindro(0.33, 0.33, 0.03, s.marmol(), -1.42, 0.69, -0.95, 48);
  o.farol(-1.5, 0.72, -1.02, 1.15);
  o.botella(-1.26, 0.72, -0.9);
  o.copa(-1.36, 0.72, -0.76);

  // Copones con boj, lavandas y rosal trepador.
  o.sumar(bola(-2.0, copon(o, -2.0, 0.01, -0.35, 0.2) - 0.03, -0.35, 0.23, 71));
  o.sumar(bola(2.35, copon(o, 2.35, 0.01, -1.05, 0.22) - 0.03, -1.05, 0.26, 72));
  for (let i = 0; i < 4; i++) o.sumar(lavanda(-1.5 + i * 0.42, PISO, -1.55, 0.18, 73 + i));
  const guia: [number, number, number, number, number][] = [[-1.8, -0.35, -1.72, 0.22, 0.35], [-1.75, 0.2, -1.72, 0.26, 0.3], [-1.6, 0.7, -1.72, 0.28, 0.3], [-1.2, 0.95, -1.72, 0.22, 0.35]];
  o.sumar(enredadera(guia, 1700, 81));
  o.sumar(rosal(-1.7, PISO + 0.95, -1.62, 0.2, 82), rosal(-1.35, PISO + 1.55, -1.62, 0.18, 83));
}

// Circular: glorieta de piedra con balaustrada, banca curva y faroles.
function glorieta(o: Obra) {
  const { caja, disco, arco } = o;
  disco(2.95, s.caliza(), 0.018);
  const banda = o.liso('#8d8270');
  for (const [a, b] of [[0.92, 1.02], [1.78, 1.88], [2.82, 2.95]]) disco(b, banda, 0.024, a);
  // Rayos que ordenan el piso.
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5, [x, z] = en(1.4, a), p = o.poner(new THREE.PlaneGeometry(0.76, 0.07).rotateX(-Math.PI / 2), banda, x, 0.024, z);
    p.rotation.y = (a * Math.PI) / 180;
    p.castShadow = false;
  }

  // Banca curva con cubierta volada y cojines.
  arco(2.06, 2.42, 28, 152, 0.36, s.caliza(), 0.012);
  arco(1.98, 2.48, 27, 153, 0.07, blanco, 0.37, 0.014);
  for (const [a, color] of [[42, '#7a2f33'], [54, '#dccfb4'], [84, '#4a5e50'], [96, '#dccfb4'], [126, '#7a2f33'], [138, '#4a5e50']] as const) {
    const [x, z] = en(2.33, a);
    caja(0.42, 0.4, 0.14, o.liso(color), x, 0.45, z, 0.06).rotation.set(-0.22, (a - 90) * (Math.PI / 180), 0, 'YXZ');
  }

  // Balaustrada detrás, con pilares y copones.
  arco(2.62, 2.82, 24, 156, 0.14, s.caliza(), 0.012, 0.008);
  arco(2.6, 2.84, 24, 156, 0.08, blanco, 0.63, 0.016);
  for (let i = 0; i < 40; i++) {
    const a = 26.5 + i * 3.26, [x, z] = en(2.72, a);
    if (Math.abs(a - 68) < 2.6 || Math.abs(a - 112) < 2.6) continue;
    o.poner(perfilBalaustre, blanco, x, 0.15, z);
  }
  for (const a of [22.5, 68, 112, 157.5]) {
    const [x, z] = en(2.72, a), g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ((a - 90) * Math.PI) / 180;
    o.en(g, () => {
      caja(0.27, 0.72, 0.27, s.caliza(), 0, 0.012, 0, 0.008);
      caja(0.34, 0.06, 0.34, blanco, 0, 0.73, 0, 0.012);
      if (a > 60 && a < 120) o.sumar(bola(0, copon(o, 0, 0.79, 0, 0.14) - 0.02, 0, 0.16, 90 + a));
      else o.farol(0, 0.79, 0, 1.35);
    });
  }

  // Taburetes de piedra y copones al frente.
  for (const [a, r] of [[4, 2.15], [176, 2.15]]) {
    const [x, z] = en(r, a);
    o.torno([[0, 0], [0.19, 0], [0.19, 0.05], [0.13, 0.09], [0.16, 0.22], [0.13, 0.34], [0.2, 0.38], [0.2, 0.43], [0, 0.43]], blanco, x, 0.012, z);
  }
  const [bx, bz] = en(2.15, 4);
  o.botella(bx - 0.06, 0.442, bz - 0.04);
  o.copa(bx + 0.07, 0.442, bz);
  o.copa(bx - 0.01, 0.442, bz + 0.09);
  for (const a of [208, -28]) {
    const [x, z] = en(2.62, a);
    o.sumar(bola(x, copon(o, x, 0.012, z, 0.23) - 0.03, z, 0.27, 100 + a));
  }
  // Farolas de fierro.
  for (const a of [6, 174]) {
    const [x, z] = en(3.15, a);
    o.torno([[0, 0], [0.12, 0], [0.12, 0.08], [0.06, 0.14], [0.05, 0.4], [0.065, 0.44], [0.032, 0.5], [0.026, 1.9], [0.05, 1.96], [0.02, 2.0], [0, 2.0]], o.fierro, x, 0, z);
    o.farol(x, 2.0, z, 1.6);
  }
  o.luz(0, 1.6, -1.6, 2.2, 4);

  for (let i = 0; i < 14; i++) {
    const [x, z] = en(3.2 + azar(i) * 0.15, 28 + i * 9.6);
    o.sumar(i % 2 ? lavanda(x, PISO, z, 0.26, 110 + i) : rosal(x, PISO, z, 0.34, 110 + i));
  }
}

export function clasico(): Terreno {
  const o = crearObra();
  o.disco(80, s.cesped(), 0);
  // Patio ovalado de gravilla con solera de piedra y sendero al centro.
  const ovalo = (a: number, b: number) => new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2).scale(a, 1, b);
  o.poner(mapear(ovalo(9.42, 5.72), s.caliza()), s.caliza(), 0.4, 0.004, 2.7).castShadow = false;
  o.poner(mapear(ovalo(9.25, 5.55), s.gravillaClara()), s.gravillaClara(), 0.4, 0.009, 2.7).castShadow = false;
  o.caja(2.3, 0.024, 6.3, s.caliza(), 0, 0, 5.3, 0.004);
  o.sumar(prado(PISO, 15, (x, z) =>
    ((x - 0.4) / 9.5) ** 2 + ((z - 2.7) / 5.8) ** 2 > 1 && !(Math.abs(x) < 1.75 && z > 0), true));

  const techo = armarRincones(o, { empotrada: galeria, movil: terraza, circular: glorieta });

  // Setos de boj bordeando el sendero, con bolas en las puntas.
  for (const l of [-1, 1]) {
    o.sumar(seto(l * 1.42, PISO, 6.1, 0.32, 0.34, 3.3, 500 + l));
    for (const z of [4.3, 7.9]) o.sumar(bola(l * 1.42, PISO, z, 0.3, 510 + z * 10 + l));
  }
  // Cipreses al fondo y conos podados junto a la galería.
  for (const [x, z, h] of [[-8.6, -1.5, 4], [-7.1, -2.7, 4.4], [-5.5, -3.5, 4.7], [5.5, -3.4, 4.7], [7.4, -2.7, 4.4], [9.1, -1.5, 4]]) o.sumar(cipres(x, PISO, z, h, 520 + x * 3));
  o.sumar(arbol(-2.2, PISO, -5, 5.2, 531), arbol(2.6, PISO, -5.2, 5.4, 532));
  for (const l of [-1, 1])
    o.sumar(podada(new THREE.ConeGeometry(0.42, 1.5, 24).translate(l * 3.15, PISO + 0.75, -0.35), 2600, 540 + l));
  o.sumar(seto(-5.4, PISO, -2.35, 3.6, 0.55, 0.4, 550, 0.25), seto(6, PISO, -2.3, 3.6, 0.55, 0.4, 551, -0.25));
  for (let i = 0; i < 6; i++) o.sumar(rosal((i < 3 ? -4.4 - i * 0.95 : 4.6 + (i - 3) * 1.05), PISO, -1.85 + (i % 3) * 0.24, 0.4, 560 + i));

  fundir(techo.objeto);
  fundir(o.grupo, techo.objeto);
  // Mañana de sol claro.
  return {
    grupo: o.grupo, techo, soporte: pedestal(s.caliza()),
    sol: { desde: [3.4, 5.2, 5], color: '#fff0d8', fuerza: 3.5 },
    contraluz: { desde: [-4, 3, -2], color: '#d8e4f8', fuerza: 0.6 },
    cielo: { cenit: '#3f7cc0', horizonte: '#dfe5e6', resplandor: '#fff0d0', cerros: '#6f82a0', suelo: '#8a8678', nubes: 0.85, fuerza: 1.05 },
    ambiente: 0.72, exposicion: 0.74,
  };
}
