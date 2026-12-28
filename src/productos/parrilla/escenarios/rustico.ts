import * as THREE from 'three';
import { crearObra, PISO, type Obra, type Terreno } from '../../../comun/escena/obra';
import { mapear, superficie as s } from '../../../comun/escena/superficies';
import { alamo, arbol, coiron, enredadera, follaje, lavanda, palma, prado, rosal, type Bola } from '../../../comun/escena/natura';
import { azar } from '../../../comun/escena/materiales';
import { fundir } from '../../../comun/escena/fundir';
import { armarRincones } from './lugares';
import { hogar, pedestal } from './hogar';

// Colores de casa patronal del valle central.
const colonial = new THREE.MeshStandardMaterial({ color: '#8a3a2c', roughness: 0.9 });
const azulColonial = new THREE.MeshStandardMaterial({ color: '#3c5f78', roughness: 0.75 });
const gredaNegra = new THREE.MeshStandardMaterial({ color: '#2b2625', roughness: 0.55 });
const uva = new THREE.MeshPhysicalMaterial({ color: '#3a1f3d', roughness: 0.35, clearcoat: 0.4 });
const [rojo, blanco, azul] = ['#b3322a', '#efe9dd', '#2b4a86'].map((color) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide }));

const en = (r: number, grados: number): [number, number] => {
  const a = (grados * Math.PI) / 180;
  return [r * Math.cos(a), -r * Math.sin(a)];
};

// Greda de Pomaire.
const olla = (o: Obra, x: number, y: number, z: number, r: number, m: THREE.Material = s.barro()) => {
  o.torno([[0, 0], [r * 0.6, 0], [r, r * 0.55], [r * 0.95, r * 0.95], [r * 0.78, r * 1.15], [r * 0.86, r * 1.25], [r * 0.74, r * 1.22], [0, r * 0.9]], m, x, y, z);
  for (const l of [-1, 1]) o.aro(r * 0.2, r * 0.06, m, x + l * r * 1.0, y + r * 0.9, z).rotation.x = 0;
};
const fuente = (o: Obra, x: number, y: number, z: number, r: number, m: THREE.Material = s.barro()) =>
  o.torno([[0, 0], [r * 0.55, 0], [r, r * 0.42], [r * 0.92, r * 0.42], [r * 0.5, r * 0.1], [0, r * 0.1]], m, x, y, z);
const jarro = (o: Obra, x: number, y: number, z: number, t = 1) => {
  o.torno([[0, 0], [0.055, 0], [0.085, 0.07], [0.075, 0.13], [0.045, 0.18], [0.055, 0.22], [0.045, 0.22], [0, 0.1]].map(([a, b]) => [a * t, b * t] as [number, number]), s.barro(), x, y, z);
  o.aro(0.05 * t, 0.009 * t, s.barro(), x + 0.075 * t, y + 0.14 * t, z).rotation.x = 0;
};
const tinaja = (o: Obra, x: number, z: number, alto: number) =>
  o.torno([[0, 0], [0.16, 0], [0.34, 0.3], [0.38, 0.52], [0.31, 0.78], [0.18, 0.92], [0.21, 1], [0.16, 1], [0.14, 0.9], [0, 0.8]].map(([a, b]) => [a * alto, b * alto] as [number, number]), s.barro(), x, 0.01, z);

// Saco de carbón de espino.
function saco(o: Obra, x: number, y: number, z: number, giro = 0) {
  o.caja(0.3, 0.4, 0.18, o.liso('#a98a60'), x, y, z, 0.06).rotation.y = giro;
  o.cilindro(0.05, 0.09, 0.07, o.liso('#8f7450'), x, y + 0.38, z, 12);
}

function empanadas(o: Obra, x: number, y: number, z: number, cuantas: number) {
  for (let i = 0; i < cuantas; i++) {
    const e = o.poner(new THREE.SphereGeometry(0.07, 18, 10, 0, Math.PI), o.liso(i % 2 ? '#d1994f' : '#c0853f'),
      x + (i % 3 - 1) * 0.09, y + 0.022 + Math.floor(i / 3) * 0.028, z + (azar(i) - 0.5) * 0.05);
    e.scale.set(1, 0.95, 0.42);
    e.rotation.set(-Math.PI / 2, 0, azar(i + 3) * 0.8, 'YXZ');
  }
}

// Banderines tricolores entre dos puntos.
function banderines(o: Obra, desde: [number, number, number], hasta: [number, number, number], caida: number, n: number) {
  const punto = (t: number): [number, number, number] => [desde[0] + (hasta[0] - desde[0]) * t,
    desde[1] + (hasta[1] - desde[1]) * t - Math.sin(Math.PI * t) * caida, desde[2] + (hasta[2] - desde[2]) * t];
  o.hilo(Array.from({ length: 13 }, (_, i) => punto(i / 12)), 0.004, o.liso('#d9cdb4'));
  const forma = new THREE.Shape([[-0.075, 0], [0.075, 0], [0, -0.19]].map(([x, y]) => new THREE.Vector2(x, y)));
  const giro = -Math.atan2(hasta[2] - desde[2], hasta[0] - desde[0]);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = punto((i + 0.5) / n);
    o.poner(new THREE.ShapeGeometry(forma), [rojo, blanco, azul][i % 3], x, y, z).rotation.set((azar(i) - 0.5) * 0.4, giro, 0, 'YXZ');
  }
}

// Techo de tejas sobre vigas, con sus dos faroles.
function techoTejas(o: Obra) {
  const { cilindro } = o, vieja = s.maderaVieja();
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
  return techo;
}

// Empotrada: corredor de casa patronal, con adobe blanco, zócalo de color y tejas.
function corredor(o: Obra) {
  const { caja, cilindro } = o;
  const roble = s.roble(), vieja = s.maderaVieja(), cal = s.estuco();
  caja(5.6, 0.04, 3.2, s.greda(), 0, 0, 0.6, 0.008);
  caja(5.1, 2.75, 0.3, cal, 0, 0, -0.95, 0.03);
  caja(5.13, 0.95, 0.32, colonial, 0, 0, -0.945, 0.01);
  caja(1.5, 2.72, 0.12, s.piedra(), 0, 0.03, -0.76, 0.02);
  hogar(o, s.ladrillo(), s.greda());

  // Muro de piedra detrás de la que va con bandeja.
  caja(1.3, 2.72, 0.12, s.piedra(), -1.66, 0.03, -0.76, 0.02);

  // Mesón de obra encalada, abierto, con cubierta de roble.
  {
    const l = 1, x = 1.36;
    caja(1.5, 0.12, 0.56, cal, x, 0.03, -0.38, 0.01);
    caja(1.5, 0.52, 0.03, o.liso('#3a2f28'), x, 0.13, -0.63);
    for (const p of [-0.7, 0, 0.7]) caja(0.12, 0.61, 0.6, cal, x + p, 0.03, -0.37, 0.015);
    caja(1.46, 0.03, 0.46, vieja, x, 0.4, -0.4, 0.005);
    for (let t = 0; t < 4; t++) caja(1.56, 0.055, 0.172, roble, x + l * 0.02, 0.64, -0.592 + t * 0.176, 0.008);
  }
  for (const [x, r] of [[1.65, 0.08], [1.05, 0.075], [1.85, 0.075]]) olla(o, x, 0.43, -0.34, r);
  olla(o, 1.7, 0.15, -0.3, 0.13);
  saco(o, 1.02, 0.15, -0.32, -0.1);

  // Sobre los mesones: asado, empanadas, pebre y vino.
  o.tabla(1.34, 0.695, -0.24, 0.12);
  o.botella(1.2, 0.695, -0.5);
  jarro(o, 1.42, 0.695, -0.5);
  o.copa(1.62, 0.695, -0.5);
  o.copa(1.73, 0.695, -0.46);
  fuente(o, 1.8, 0.695, -0.24, 0.13);
  empanadas(o, 1.8, 0.72, -0.24, 6);
  o.farol(1.98, 0.695, -0.48, 1.15);

  // Ristras de ají y ajo, y ventana con barrotes.
  for (const [x, aji, n] of [[0.84, true, 1], [0.94, false, 2]] as const) o.ristra(x, 1.75, -0.755, aji, n);
  caja(1.12, 1.12, 0.1, azulColonial, 1.62, 1.12, -0.77, 0.008);
  caja(0.94, 0.94, 0.02, o.liso('#171310'), 1.62, 1.21, -0.715);
  for (let i = 0; i < 6; i++) cilindro(0.018, 0.018, 0.96, azulColonial, 1.25 + i * 0.148, 1.2, -0.69, 10);
  caja(1.3, 0.05, 0.2, vieja, 1.62, 1.07, -0.7, 0.008);

  // Pies derechos de madera con zapata y base de piedra.
  for (const l of [-1, 1]) {
    caja(0.3, 0.26, 0.3, s.piedra(), l * 2.42, 0, 1.25, 0.03);
    caja(0.17, 2.1, 0.17, vieja, l * 2.42, 0.24, 1.25, 0.012);
    caja(0.72, 0.13, 0.16, vieja, l * 2.42, 2.33, 1.25, 0.03);
  }
  const techo = techoTejas(o);
  o.luz(0, 1.8, 0.95, 2.6);

  olla(o, 1.36, 0.15, -0.3, 0.12, gredaNegra);
  tinaja(o, -2.62, 0.75, 0.75);
  o.barril(2.0, 0.04, 0.5);
  o.farol(2.0, 0.88, 0.5);
  const y = PISO + o.maceta(2.85, 0.02, 0.95, 0.2);
  o.sumar(rosal(2.85, y - 0.05, 0.95, 0.28, 21, ['#c8452f', '#d8603f', '#b53527']));
  return { objeto: techo, borde: 1.5, alto: 1.5 };
}

// Móvil: patio de ladrillo a cielo abierto, con el parrón detrás.
function patio(o: Obra) {
  const { caja, cilindro } = o;
  const vieja = s.maderaVieja(), roble = s.roble();
  caja(3.7, 0.05, 2.9, s.ladrillo(), 0, 0, 0.1, 0.006).position.y = PISO - 0.005;

  // Parrón: postes, travesaños, hojas y racimos.
  const zonas: Bola[] = [], r0 = -1.5, r1 = -2.95;
  for (const x of [-2.2, 0.1, 2.4]) {
    for (const z of [r0, r1]) cilindro(0.055, 0.065, 2.2, vieja, x, 0, z, 12);
    cilindro(0.045, 0.045, 1.9, vieja, x, 0, (r0 + r1) / 2, 10).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 5; i++) {
    const v = cilindro(0.038, 0.038, 5.1, vieja, 0.1, 0, r0 - i * 0.3625, 10);
    v.rotation.z = Math.PI / 2;
    v.position.y = PISO + 2.24;
  }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++)
    zonas.push([-2.3 + i * 0.435, PISO + 2.36 + azar(i + j * 7) * 0.08, r0 - j * 0.48, 0.3, 1]);
  for (const x of [-2.2, 2.4]) for (let k = 0; k < 4; k++) zonas.push([x, PISO + 0.6 + k * 0.45, r0, 0.13 + k * 0.03, 1]);
  o.sumar(enredadera(zonas, 9000, 81));
  for (const x of [-2.13, 2.33]) o.hilo([[x, 0, r0], [x + 0.06, 0.8, r0 + 0.05], [x - 0.03, 1.6, r0 - 0.04], [x, 2.25, r0]], 0.028, s.corteza());
  for (let i = 0; i < 15; i++) {
    const x = -2.1 + azar(i) * 4.3, z = r0 - azar(i + 20) * 1.1;
    for (let k = 0; k < 16; k++) {
      const f = Math.floor(k / 4), a = k * 1.7;
      o.poner(new THREE.SphereGeometry(0.02, 8, 6), uva, x + Math.cos(a) * 0.032 * (1 - f * 0.22), 2.1 - f * 0.034, z + Math.sin(a) * 0.032 * (1 - f * 0.22));
    }
  }
  banderines(o, [-2.2, 2.1, r0 + 0.1], [0.1, 2.1, r0 + 0.1], 0.16, 11);
  banderines(o, [0.1, 2.1, r0 + 0.1], [2.4, 2.1, r0 + 0.1], 0.16, 11);

  // Muro bajo de adobe que cierra el patio.
  caja(5, 1.35, 0.32, s.estuco(), 0.1, 0, -3.3, 0.04);
  caja(5.03, 0.42, 0.35, colonial, 0.1, 0, -3.3, 0.02);
  for (const l of [-1, 1]) {
    const faldon = new THREE.Group();
    faldon.position.set(0.1, PISO + 1.42, -3.3 + l * 0.13);
    faldon.rotation.x = l * 0.42;
    o.sumar(faldon);
    o.tejas(5.1, 1, faldon, 14 + l);
  }

  // Banca bajo el parrón, con manta.
  caja(1.7, 0.07, 0.38, roble, -0.75, 0.42, -2.35, 0.012);
  for (const d of [-0.65, 0.65]) caja(0.1, 0.42, 0.34, vieja, -0.75 + d, 0, -2.35, 0.01);
  manta(o, -1.05, 0.49, -2.35, 0.4, 0.4);
  tinaja(o, 1.75, -2.2, 0.95);

  // Mesa auxiliar con el asado.
  const mx = 1.28, mz = -0.55;
  for (let i = 0; i < 5; i++) caja(1.05, 0.045, 0.125, roble, mx, 0.79, mz - 0.26 + i * 0.13, 0.008);
  for (const a of [-0.45, 0.45]) for (const b of [-0.24, 0.24]) caja(0.075, 0.78, 0.075, vieja, mx + a, 0.01, mz + b);
  caja(0.95, 0.03, 0.46, vieja, mx, 0.22, mz);
  o.tabla(mx - 0.22, 0.835, mz + 0.06, -0.15);
  fuente(o, mx + 0.18, 0.835, mz - 0.13, 0.085);
  o.cilindro(0.066, 0.06, 0.012, o.liso('#7c8a3a'), mx + 0.18, 0.856, mz - 0.13);
  o.botella(mx + 0.4, 0.835, mz - 0.14);
  o.copa(mx + 0.24, 0.835, mz + 0.12);
  o.copa(mx + 0.38, 0.835, mz + 0.07);
  saco(o, mx + 0.22, 0.25, mz);
  olla(o, mx - 0.22, 0.25, mz, 0.14);

  o.barril(-1.42, 0.02, -0.95);
  jarro(o, -1.5, 0.86, -1.0, 1.1);
  o.farol(-1.32, 0.86, -0.88, 1.05);
  for (const [x, z, n] of [[-2.15, -0.45, 1], [2.3, -0.9, 2]]) {
    const y = PISO + o.maceta(x, 0.02, z, 0.22);
    o.sumar(rosal(x, y - 0.05, z, 0.3, 30 + n, ['#c8452f', '#d8603f', '#b53527']));
  }
}

// Manta tejida a franjas, tendida sobre un asiento.
function manta(o: Obra, x: number, y: number, z: number, ancho: number, fondo: number, giro = 0) {
  const g = new THREE.Group(), tonos = ['#7e2a26', '#2a2523', '#d8c7a4', '#7e2a26', '#b98a3e', '#2a2523', '#7e2a26'];
  g.position.set(x, 0, z);
  g.rotation.y = giro;
  o.en(g, () => tonos.forEach((c, i) => {
    const w = ancho / tonos.length, px = -ancho / 2 + w * (i + 0.5);
    o.caja(w, 0.014, fondo + 0.03, o.liso(c), px, y, 0, 0.004);
    o.caja(w, 0.2, 0.014, o.liso(c), px, y - 0.19, fondo / 2 + 0.012, 0.004);
  }));
}

// Circular: ruedo de piedra huevillo con bancas de roble, para la ronda del asado.
function ruedo(o: Obra) {
  const { caja, cilindro, disco } = o;
  const roble = s.roble(), vieja = s.maderaVieja();
  disco(2.8, s.huevillo(), 0.018);
  for (let i = 0; i < 58; i++) {
    const [x, z] = en(2.84, (i / 58) * 360);
    const b = o.poner(mapear(new THREE.SphereGeometry(0.15, 14, 10), s.hormigon()), s.hormigon(), x, 0.03, z);
    b.scale.set(0.85 + azar(i) * 0.3, 0.5 + azar(i + 3) * 0.25, 0.85 + azar(i + 6) * 0.3);
    b.rotation.y = azar(i + 9) * 6;
  }
  [38, 73, 107, 142].forEach((a, i) => {
    const [x, z] = en(2.24, a), g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ((a - 90) * Math.PI) / 180;
    o.en(g, () => {
      caja(1.18, 0.09, 0.4, roble, 0, 0.39, 0, 0.02);
      for (const d of [-0.4, 0.4]) cilindro(0.13, 0.15, 0.38, s.corteza(), d, 0.012, 0, 18);
    });
    if (i !== 1) manta(o, x, 0.482, z, 0.46, 0.4, ((a - 90) * Math.PI) / 180);
  });
  for (const [a, r, alto] of [[6, 2.2, 0.43], [-12, 2.35, 0.38], [174, 2.2, 0.44], [193, 2.35, 0.4]]) {
    const [x, z] = en(r, a);
    cilindro(0.2, 0.22, alto, s.corteza(), x, 0.01, z, 28);
    cilindro(0.185, 0.185, 0.008, roble, x, alto + 0.008, z, 28);
  }
  const [bx, bz] = en(2.2, 6);
  jarro(o, bx - 0.05, 0.448, bz - 0.03);
  o.copa(bx + 0.09, 0.448, bz + 0.03);

  const postes = [18, 66, 114, 162].map((a) => en(3.02, a));
  for (const [x, z] of postes) cilindro(0.045, 0.06, 2.75, vieja, x, 0, z, 14);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [postes[i], postes[i + 1]];
    o.guirnalda([a[0], 2.68, a[1]], [b[0], 2.68, b[1]], 0.36, 8);
  }
  for (const [a, r, t] of [[215, 2.4, 1.4], [-35, 2.4, 1.4]]) {
    const [x, z] = en(r, a);
    o.farol(x, 0.02, z, t);
  }
  o.luz(0, 1.6, -1.6, 2.4, 4);
  for (let i = 0; i < 14; i++) {
    const [x, z] = en(3.15 + azar(i) * 0.25, 26 + i * 9.8);
    o.sumar(i % 3 === 1 ? rosal(x, PISO, z, 0.32, 110 + i, ['#7f93c9', '#9aa9d6', '#b9a3cf']) : coiron(x, PISO, z, 0.7 + azar(i + 3) * 0.3, 110 + i));
  }
}

// Fogón: ruedo chico de piedra con bancas y troncos en ronda.
function ronda(o: Obra) {
  const roble = s.roble();
  o.disco(1.75, s.huevillo(), 0.018);
  for (let i = 0; i < 38; i++) {
    const [x, z] = en(1.78, (i / 38) * 360);
    const b = o.poner(mapear(new THREE.SphereGeometry(0.13, 12, 8), s.hormigon()), s.hormigon(), x, 0.02, z);
    b.scale.set(0.85 + azar(i + 2) * 0.3, 0.5 + azar(i + 5) * 0.25, 0.85 + azar(i + 8) * 0.3);
  }
  for (const a of [50, 130]) {
    const [x, z] = en(1.38, a), g = new THREE.Group(), giro = ((a - 90) * Math.PI) / 180;
    g.position.set(x, 0, z);
    g.rotation.y = giro;
    o.en(g, () => {
      o.caja(1.05, 0.09, 0.36, roble, 0, 0.36, 0, 0.02);
      for (const d of [-0.35, 0.35]) o.cilindro(0.12, 0.14, 0.35, s.corteza(), d, 0.012, 0, 18);
    });
    if (a === 130) manta(o, x, 0.452, z, 0.46, 0.36, giro);
  }
  for (const a of [4, 176]) {
    const [x, z] = en(1.42, a);
    o.cilindro(0.19, 0.21, 0.4, s.corteza(), x, 0.01, z, 28);
    o.cilindro(0.175, 0.175, 0.008, roble, x, 0.408, z, 28);
  }
  const [fx, fz] = en(1.4, 90);
  o.farol(fx, 0.018, fz, 1.2);
}

// Mesa larga al centro: el almuerzo de domingo.
function mesaLarga(o: Obra) {
  const { caja } = o, roble = s.roble(), vieja = s.maderaVieja(), z = 5.5;
  for (let i = 0; i < 6; i++) caja(2.7, 0.05, 0.138, roble, 0, 0.72, z - 0.355 + i * 0.142, 0.008);
  for (const x of [-1.05, 1.05]) {
    for (const l of [-1, 1]) caja(0.09, 0.72, 0.09, vieja, x, 0, z + l * 0.3, 0.008);
    caja(0.08, 0.09, 0.7, vieja, x, 0.62, z, 0.006);
    for (const l of [-1, 1]) caja(0.08, 0.42, 0.24, vieja, x * 0.9, 0, z + l * 0.78, 0.008);
  }
  for (const l of [-1, 1]) caja(2.5, 0.06, 0.32, roble, 0, 0.42, z + l * 0.78, 0.012);
  for (const x of [-0.92, 0, 0.92]) for (const l of [-1, 1]) {
    o.plato(x, 0.772, z + l * 0.26, 0.12);
    o.copa(x + 0.19, 0.772, z + l * 0.2);
  }
  // Ensalada a la chilena, pebre, empanadas y pan amasado.
  fuente(o, -0.46, 0.772, z, 0.15);
  for (let i = 0; i < 16; i++) o.cilindro(0.032, 0.032, 0.009, o.liso(i % 3 ? '#c23a2b' : '#ece4d8'), -0.46 + (azar(i) - 0.5) * 0.17, 0.81 + azar(i + 5) * 0.02, z + (azar(i + 9) - 0.5) * 0.17, 14).rotation.x = azar(i) * 0.6;
  fuente(o, 0.42, 0.772, z + 0.03, 0.17);
  empanadas(o, 0.42, 0.8, z + 0.03, 7);
  fuente(o, -0.02, 0.772, z, 0.08);
  o.cilindro(0.062, 0.056, 0.012, o.liso('#7c8a3a'), -0.02, 0.792, z);
  for (let i = 0; i < 5; i++) o.poner(new THREE.SphereGeometry(0.06, 16, 10), o.liso('#d2ab72'), -1.0 + (i % 3) * 0.1, 0.795, z - 0.04 + Math.floor(i / 3) * 0.1).scale.y = 0.42;
  o.botella(0.72, 0.772, z - 0.04);
  o.botella(-0.72, 0.772, z + 0.05);
  jarro(o, 1.1, 0.772, z);
}

// Ambiente rústico: campo chileno, con los cuatro rincones alrededor de un patio de maicillo.
export function rustico(): Terreno {
  const o = crearObra();
  o.disco(80, s.pasto(), 0);
  // Patio de maicillo.
  const patioComun = new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2).scale(9.3, 1, 6.7);
  o.poner(mapear(patioComun, s.maicillo()), s.maicillo(), 0.4, 0.006, 3.5).castShadow = false;
  o.sumar(prado(PISO, 15, (x, z) => ((x - 0.4) / 9.4) ** 2 + ((z - 3.5) / 6.8) ** 2 > 1));

  const techo = armarRincones(o, { empotrada: corredor, movil: patio, circular: ruedo, fogon: ronda });
  mesaLarga(o);

  // Al fondo: viña, álamos, palma chilena y hortensias.
  o.sumar(palma(10.2, PISO, -5.6, 4.6, 601), arbol(-8.8, PISO, -2.2, 4.8, 602, true), arbol(3.6, PISO, -3.6, 4.4, 603, true));
  // Las hileras dejan un claro al centro para ver la cordillera.
  for (let i = 0; i < 12; i++) {
    const k = i % 6, l = i < 6 ? -1 : 1;
    o.sumar(alamo(l * (7.2 + k * 1.75) + azar(i) * 0.4, PISO, -12.5 - azar(i + 2), 6.2 + azar(i + 4) * 1.5, 620 + i));
  }
  const parras: Bola[] = [];
  for (let f = 0; f < 4; f++) for (let i = 0; i < 26; i++) {
    const x = -13 + i * 1.05, z = -5.2 - f * 1.5;
    parras.push([x, PISO + 0.85, z, 0.42, 0.55], [x + 0.5, PISO + 1.05, z, 0.36, 0.55]);
    if (i % 3 === 0) o.cilindro(0.03, 0.035, 1.45, s.maderaVieja(), x, 0, z, 6);
  }
  o.sumar(follaje(parras, 15000, 0.12, ['#5f7a32', '#77903c', '#4d6529', '#94a04a'], 640));
  for (let i = 0; i < 8; i++) {
    const x = i < 4 ? -3.5 - i * 1.15 : 3.4 + (i - 4) * 1.2;
    o.sumar(rosal(x, PISO, -1.75 + (i % 4) * 0.42, 0.42, 650 + i, ['#7f93c9', '#9aa9d6', '#b9a3cf']));
  }

  for (const l of [-1, 1]) for (let i = 0; i < 4; i++) o.sumar(lavanda(l * 1.85, PISO, 6.1 + i * 0.5, 0.2, 670 + i + l * 9));

  fundir(techo.objeto);
  fundir(o.grupo, techo.objeto);
  // Tarde de primavera, con la cordillera nevada a la vista.
  return {
    grupo: o.grupo, techo, soporte: pedestal(s.ladrillo()),
    panorama: { direccion: [0.02, 0.19, 0.98], mira: [0.4, 0.85, 1.9] },
    sol: { desde: [2.9, 4.4, 5.2], color: '#ffe8cb', fuerza: 3.8 },
    contraluz: { desde: [4, 3, -2], color: '#d8dff5', fuerza: 0.6 },
    cielo: { cenit: '#3b74b4', horizonte: '#dbe1e6', resplandor: '#ffe2b8', cerros: '#42567c', suelo: '#7c766a', nubes: 0.35, fuerza: 1.05, bruma: 0.15 },
    ambiente: 0.75, exposicion: 0.78,
  };
}
