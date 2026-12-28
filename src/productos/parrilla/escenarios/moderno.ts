import * as THREE from 'three';
import { crearObra, PISO, type Obra, type Terreno } from '../../../comun/escena/obra';
import { mapear, superficie as s } from '../../../comun/escena/superficies';
import { agave, arbol, arbusto, coiron, enredadera, prado, seto } from '../../../comun/escena/natura';
import { azar, material } from '../../../comun/escena/materiales';
import { fundir } from '../../../comun/escena/fundir';
import { armarRincones } from './lugares';
import { hogar, pedestal } from './hogar';

const acero = new THREE.MeshStandardMaterial({ color: '#222326', metalness: 0.5, roughness: 0.5 });
const mate = new THREE.MeshStandardMaterial({ color: '#2b2c2e', roughness: 0.62 });
const cristal = new THREE.MeshPhysicalMaterial({ color: '#0b0d10', roughness: 0.08, clearcoat: 1 });
const losa = new THREE.MeshStandardMaterial({ color: '#3a3b3d', roughness: 0.42 });
const ceramica = new THREE.MeshStandardMaterial({ color: '#dcd8cf', roughness: 0.5 });
const LINO = '#d6d0c4', GRIS = '#6f7173';

const maceta = (o: Obra, x: number, z: number, lado: number, alto: number, m: THREE.Material = mate) => {
  o.caja(lado, alto, lado, m, x, 0.01, z, 0.012);
  o.caja(lado * 0.86, 0.01, lado * 0.86, s.corteza(), x, alto + 0.006, z);
  return PISO + alto;
};

// Empotrada: pabellón de líneas rectas, hormigón, madera y luz escondida.
function pabellon(o: Obra) {
  const { caja, cilindro } = o;
  caja(5.6, 0.04, 3.2, s.porcelanato(), 0, 0, 0.6, 0.004);

  // Muro: losa oscura al centro y listones de madera a los lados.
  caja(5.1, 2.5, 0.2, s.hormigon(), 0, 0, -0.9, 0.004);
  caja(1.56, 2.46, 0.1, losa, 0, 0.04, -0.75, 0.003);
  for (const l of [-1, 1]) {
    caja(1.77, 2.46, 0.03, material.negro, l * 1.665, 0.04, -0.785, 0.002);
    for (let i = 0; i < 25; i++) caja(0.044, 2.42, 0.05, s.nogal(), l * (0.81 + i * 0.0715), 0.05, -0.75, 0.003);
  }
  hogar(o, s.hormigon(), losa, losa);

  // Losa detrás de la que va con bandeja.
  caja(1.3, 2.46, 0.06, losa, -1.66, 0.04, -0.715, 0.003);

  // Mesón: frentes lisos sin tiradores y cubierta que baja por el costado.
  {
    const l = 1, x = 1.36;
    caja(1.5, 0.08, 0.46, material.negro, x, 0.03, -0.4);
    caja(1.52, 0.5, 0.56, material.negro, x, 0.1, -0.38);
    for (let p = 0; p < 3; p++) if (p !== 2) caja(0.495, 0.47, 0.02, s.nogal(), x + (p - 1) * 0.503, 0.11, -0.09, 0.003);
    caja(1.5, 0.01, 0.012, o.led, x, 0.622, -0.075).castShadow = false;
    caja(1.56, 0.055, 0.7, s.hormigon(), x + l * 0.02, 0.64, -0.33, 0.004);
    caja(0.055, 0.6, 0.692, s.hormigon(), l * 2.109, 0.04, -0.33, 0.004);
  }
  // Cava de vinos con puerta de vidrio.
  const cx = 1.863;
  caja(0.49, 0.47, 0.02, acero, cx, 0.11, -0.09, 0.003);
  caja(0.42, 0.4, 0.012, cristal, cx, 0.145, -0.078, 0.002);
  for (let f = 0; f < 3; f++) {
    caja(0.4, 0.006, 0.006, material.inox, cx, 0.24 + f * 0.11, -0.07, 0.001);
    for (let i = 0; i < 5; i++) cilindro(0.026, 0.026, 0.006, o.liso(i % 2 ? '#5a1420' : '#28402f'), cx - 0.15 + i * 0.075, 0.27 + f * 0.11, -0.071, 14).rotation.x = Math.PI / 2;
  }
  cilindro(0.007, 0.007, 0.36, material.inox, cx - 0.21, 0.165, -0.05, 10);
  // Lavaplatos con grifería negra.
  caja(0.44, 0.004, 0.34, material.inox, 1.72, 0.694, -0.3, 0.001);
  caja(0.4, 0.004, 0.3, material.inoxOscuro, 1.72, 0.698, -0.3, 0.001);
  o.hilo([[1.72, 0.69, -0.55], [1.72, 0.98, -0.55], [1.72, 1.07, -0.5], [1.72, 1.07, -0.41], [1.72, 1.0, -0.38]], 0.011, acero);

  o.tabla(1.32, 0.695, -0.22, 0.12);
  o.botella(1.12, 0.695, -0.5);
  o.copa(1.24, 0.695, -0.48);
  o.copa(1.35, 0.695, -0.5);
  for (let i = 0; i < 4; i++) o.plato(2.0, 0.695 + i * 0.012, -0.2, 0.09);
  o.sumar(agave(2.02, PISO + 0.79, -0.52, 0.16, 5));
  caja(0.13, 0.1, 0.13, ceramica, 2.02, 0.695, -0.52, 0.01);

  // Repisa delgada con luz por debajo.
  {
    const l = 1;
    caja(1.5, 0.025, 0.22, acero, l * 1.62, 1.5, -0.62, 0.003);
    caja(1.44, 0.008, 0.014, o.led, l * 1.62, 1.492, -0.68).castShadow = false;
    for (let i = 0; i < 6; i++) {
      const x = l * 1.62 - 0.6 + i * 0.24, a = azar(i * 5 + l * 3);
      if (a > 0.62) o.botella(x, 1.525, -0.62, 0.85);
      else if (a > 0.3) o.torno([[0, 0], [0.045, 0], [0.06, 0.07], [0.03, 0.15], [0.026, 0.2], [0.02, 0.2], [0, 0.03]], i % 2 ? ceramica : mate, x, 1.525, -0.62);
      else {
        caja(0.1, 0.09, 0.1, ceramica, x, 1.525, -0.62, 0.01);
        o.sumar(arbusto(x, PISO + 1.59, -0.62, 0.075, 40 + i));
      }
    }
  }

  for (const l of [-1, 1]) caja(0.09, 2.46, 0.09, acero, l * 2.6, 0.02, 1.62, 0.004);
  // Techo plano: marco de acero, cielo de madera y dos líneas de luz.
  const techo = new THREE.Group();
  o.en(techo, () => {
    caja(5.7, 0.2, 2.86, acero, 0, 2.5, 0.37, 0.006);
    for (let i = 0; i < 48; i++) caja(0.094, 0.03, 2.7, s.nogal(), -2.6 + i * 0.1106, 2.475, 0.37, 0.004);
    for (const z of [-0.2, 0.95]) caja(4.6, 0.02, 0.035, o.led, 0, 2.462, z, 0.004);
  });
  techo.traverse((m) => (m.castShadow = false));
  // La sombra se mantiene aunque el techo se esconda.
  const sombra = o.poner(new THREE.BoxGeometry(5.6, 0.05, 2.8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, 2.6, 0.37);
  sombra.receiveShadow = false;
  o.sumar(techo);
  o.luz(0, 2.1, 0.75, 4.2, 5);

  for (const [x, z, n] of [[-2.5, 0.7, 1], [2.35, 0.35, 2]]) {
    const y = maceta(o, x, z, 0.4, 0.42);
    o.sumar(n === 1 ? agave(x, y, z, 0.4, 11) : coiron(x, y, z, 0.75, 12));
  }
  return { objeto: techo, borde: 1.8, alto: 1.5 };
}

// Butaca baja de terraza, mirando hacia +z.
function butaca(o: Obra, x: number, z: number, giro: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = giro;
  o.en(g, () => {
    for (const l of [-1, 1]) {
      for (const f of [-0.33, 0.33]) o.caja(0.03, 0.56, 0.03, acero, l * 0.36, 0.01, f, 0.003);
      o.caja(0.05, 0.03, 0.72, s.nogal(), l * 0.36, 0.56, 0, 0.006);
      o.caja(0.03, 0.03, 0.66, acero, l * 0.36, 0.24, 0, 0.003);
    }
    o.caja(0.7, 0.03, 0.66, acero, 0, 0.24, 0, 0.003);
    o.caja(0.66, 0.15, 0.64, o.liso(LINO), 0, 0.27, 0.01, 0.05);
    o.caja(0.66, 0.46, 0.15, o.liso(LINO), 0, 0.4, -0.27, 0.06).rotation.x = -0.18;
    o.caja(0.36, 0.3, 0.1, o.liso(GRIS), 0.06, 0.43, -0.13, 0.05).rotation.x = -0.25;
  });
}

// Móvil: terraza abierta con muro blanco y jardín vertical.
function terraza(o: Obra) {
  const { caja } = o;
  caja(3.7, 0.05, 2.9, s.deck(), 0, 0, 0.1, 0.004).position.y = PISO - 0.01;
  caja(5, 2.25, 0.24, s.estuco(), 0.1, 0, -1.95, 0.006);
  caja(5.04, 0.04, 0.28, acero, 0.1, 2.25, -1.95, 0.004);
  // Zócalo con luz rasante.
  caja(4.96, 0.012, 0.014, o.led, 0.1, 0.05, -1.82).castShadow = false;

  // Jardín vertical enmarcado.
  caja(1.72, 1.42, 0.12, acero, 1.4, 0.66, -1.8, 0.006);
  caja(1.62, 1.32, 0.02, s.corteza(), 1.4, 0.71, -1.735);
  const zonas: [number, number, number, number, number][] = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) zonas.push([0.76 + i * 0.32, PISO + 0.88 + j * 0.32, -1.72, 0.2, 0.42]);
  o.sumar(enredadera(zonas, 5200, 61));

  // Jardinera larga de hormigón con pastos en fila.
  caja(2.3, 0.42, 0.42, s.hormigon(), -1.1, 0.01, -1.55, 0.008);
  caja(2.2, 0.01, 0.32, s.corteza(), -1.1, 0.425, -1.55);
  for (let i = 0; i < 5; i++) o.sumar(coiron(-2 + i * 0.45, PISO + 0.42, -1.55, 0.62, 300 + i));

  // Mesa auxiliar de acero y madera con el asado listo.
  const mx = 1.28, mz = -0.55;
  caja(1.1, 0.045, 0.62, s.nogal(), mx, 0.79, mz, 0.005);
  for (const a of [-0.51, 0.51]) {
    for (const b of [-0.27, 0.27]) caja(0.035, 0.78, 0.035, acero, mx + a, 0.01, mz + b, 0.003);
    caja(0.035, 0.035, 0.56, acero, mx + a, 0.2, mz, 0.003);
  }
  caja(1.02, 0.025, 0.54, acero, mx, 0.22, mz, 0.003);
  o.tabla(mx - 0.2, 0.835, mz + 0.06, -0.12);
  o.botella(mx + 0.3, 0.835, mz - 0.16);
  o.copa(mx + 0.2, 0.835, mz + 0.1);
  o.copa(mx + 0.36, 0.835, mz + 0.05);
  caja(0.32, 0.24, 0.32, s.nogal(), mx - 0.25, 0.245, mz, 0.008);
  for (let i = 0; i < 3; i++) o.plato(mx + 0.22, 0.247 + i * 0.012, mz, 0.13);

  butaca(o, -1.35, -0.72, 0.55);
  o.cilindro(0.17, 0.17, 0.42, s.hormigon(), -1.98, 0.01, -0.35, 40);
  o.farol(-1.98, 0.43, -0.35, 0.95);
  const y = maceta(o, 2.35, -1.05, 0.44, 0.48, s.hormigon());
  o.sumar(agave(2.35, y, -1.05, 0.42, 63));
}

// Circular: plaza de hormigón hundida en el jardín, con banca curva y luz baja.
function plaza(o: Obra) {
  const { caja, cilindro, disco, arco } = o;
  const en = (r: number, grados: number): [number, number] => {
    const a = (grados * Math.PI) / 180;
    return [r * Math.cos(a), -r * Math.sin(a)];
  };
  // Cada capa del suelo va unos milímetros sobre la anterior: a la misma altura parpadean.
  disco(2.8, s.hormigon(), 0.018);
  // Anillos de acero embutidos.
  for (const r of [0.95, 1.85, 2.8]) disco(r + 0.012, acero, 0.024, r - 0.012);

  arco(2.06, 2.5, 28, 152, 0.3, mate, 0.012);
  arco(1.98, 2.54, 27, 153, 0.09, s.hormigon(), 0.31, 0.006);
  const linea = Array.from({ length: 30 }, (_, i): [number, number, number] => {
    const [x, z] = en(2.045, 29 + i * 4.2);
    return [x, 0.295, z];
  });
  o.hilo(linea, 0.009, o.led).castShadow = false;
  // Cojines corridos y respaldos.
  for (let i = 0; i < 4; i++) arco(2.02, 2.44, 31 + i * 30, 59.5 + i * 30, 0.1, o.liso(LINO), 0.4, 0.03);
  for (const [a, color] of [[40, GRIS], [52, LINO], [84, '#9a7b5c'], [96, GRIS], [128, LINO], [140, '#9a7b5c']] as const) {
    const [x, z] = en(2.4, a);
    caja(0.44, 0.38, 0.14, o.liso(color), x, 0.49, z, 0.06).rotation.set(-0.22, (a - 90) * (Math.PI / 180), 0, 'YXZ');
  }

  // Mesas cilíndricas en vez de troncos.
  for (const [a, r, alto, radio] of [[6, 2.15, 0.42, 0.2], [-10, 2.35, 0.3, 0.26], [174, 2.15, 0.42, 0.2], [190, 2.35, 0.3, 0.26]]) {
    const [x, z] = en(r, a);
    cilindro(radio, radio, alto, radio > 0.22 ? s.hormigon() : mate, x, 0.012, z, 44);
  }
  const [bx, bz] = en(2.15, 6);
  o.botella(bx - 0.06, 0.432, bz - 0.04);
  o.copa(bx + 0.07, 0.432, bz);
  o.copa(bx - 0.01, 0.432, bz + 0.09);

  // Balizas de jardín.
  for (const a of [14, 166, 212, -32]) {
    const [x, z] = en(2.98, a);
    caja(0.085, 0.72, 0.085, acero, x, 0, z, 0.004);
    caja(0.092, 0.05, 0.092, o.led, x, 0.6, z, 0.004).castShadow = false;
  }
  o.luz(0, 1.6, -1.6, 2.4, 4);
  for (let i = 0; i < 16; i++) {
    const [x, z] = en(2.86 + (i % 2) * 0.32, 24 + i * 8.8);
    o.sumar(coiron(x, PISO, z, i % 2 ? 1.05 : 0.75, 320 + i));
  }
}

// Piscina: bordes del agua, en metros.
const pileta = { x0: -1.3, x1: 1.5, z0: 3.25, z1: 7.15 };

// Suelo plano con el hueco de la piscina.
function sueloConHueco(o: Obra, forma: THREE.Shape, m: THREE.Material, y: number) {
  const { x0, x1, z0, z1 } = pileta;
  forma.holes.push(new THREE.Path([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]].map(([a, b]) => new THREE.Vector2(a, b))));
  o.poner(mapear(new THREE.ShapeGeometry(forma, 72).rotateX(-Math.PI / 2), m), m, 0, y, 0).castShadow = false;
}

function piscina(o: Obra) {
  const { caja } = o, { x0, x1, z0, z1 } = pileta;
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, a = x1 - x0, f = z1 - z0, hondo = 1.25, mosaico = s.mosaico();
  // Vaso bajo el nivel del suelo; las paredes llegan justo hasta el borde.
  caja(a + 0.3, 0.1, f + 0.3, mosaico, mx, -hondo - 0.1, mz);
  for (const x of [x0 - 0.075, x1 + 0.075]) caja(0.15, hondo, f + 0.3, mosaico, x, -hondo, mz);
  for (const z of [z0 - 0.075, z1 + 0.075]) caja(a, hondo, 0.15, mosaico, mx, -hondo, z);
  // Escalones del lado del pabellón.
  for (let i = 0; i < 3; i++) caja(a, hondo - 0.32 - i * 0.28, 0.34, mosaico, mx, -hondo, z0 + 0.17 + i * 0.34);

  // Borde de hormigón, con una línea de luz escondida debajo.
  const alto = 0.05, vuelo = 0.03, ancho = 0.38;
  caja(a + ancho * 2, alto, z0 + vuelo - 2.22, s.hormigon(), mx, 0, (z0 + vuelo + 2.22) / 2, 0.006);
  caja(a + ancho * 2, alto, ancho + vuelo, s.hormigon(), mx, 0, z1 + (ancho - vuelo) / 2, 0.006);
  for (const [x, l] of [[x0, -1], [x1, 1]])
    caja(ancho + vuelo, alto, f - vuelo * 2, s.hormigon(), x + (l * (ancho - vuelo)) / 2, 0, mz, 0.006);
  for (const x of [x0 + 0.008, x1 - 0.008]) caja(0.012, 0.014, f - 0.1, o.led, x, -0.022, mz, 0.002).castShadow = false;

  const agua = s.agua();
  agua.transparent = true;
  agua.envMapIntensity = 1.6;
  agua.normalScale.setScalar(1.6);
  // De frente deja ver el fondo; de lado refleja el cielo, como el agua real.
  agua.onBeforeCompile = (p) => {
    p.fragmentShader = p.fragmentShader.replace('#include <opaque_fragment>', `
      float deLado = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
      outgoingLight += vec3(0.62, 0.78, 0.9) * deLado * 0.75;
      diffuseColor.a = mix(0.62, 0.97, clamp(deLado * 1.6, 0.0, 1.0));
      #include <opaque_fragment>`);
  };
  const espejo = o.poner(mapear(new THREE.PlaneGeometry(a, f).rotateX(-Math.PI / 2), agua), agua, mx, -0.035, mz);
  espejo.castShadow = false;
}

// Reposera de madera con colchoneta; la cabecera queda hacia +x.
function reposera(o: Obra, x: number, z: number, toalla: boolean) {
  const { caja } = o, g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = Math.PI;
  o.en(g, () => {
    for (const l of [-1, 1]) {
      caja(1.9, 0.06, 0.04, s.nogal(), 0, 0.24, l * 0.3, 0.004);
      for (const p of [-0.85, 0.85]) caja(0.05, 0.24, 0.04, s.nogal(), p, 0.008, l * 0.3, 0.004);
    }
    for (let i = 0; i < 11; i++) caja(0.09, 0.02, 0.58, s.nogal(), -0.26 + i * 0.115, 0.285, 0, 0.003);
    caja(1.24, 0.08, 0.56, o.liso(LINO), 0.32, 0.305, 0, 0.03);
    // Respaldo inclinado, apoyado en el bastidor.
    const r = new THREE.Group();
    r.position.set(-0.3, PISO + 0.3, 0);
    r.rotation.z = -0.55;
    o.en(r, () => {
      caja(0.72, 0.025, 0.58, s.nogal(), -0.36, -PISO - 0.02, 0, 0.004);
      caja(0.72, 0.08, 0.56, o.liso(LINO), -0.36, -PISO + 0.005, 0, 0.03);
      caja(0.2, 0.08, 0.42, o.liso(GRIS), -0.56, -PISO + 0.08, 0, 0.035);
    });
    caja(0.04, 0.3, 0.5, s.nogal(), -0.82, 0.29, 0, 0.004);
    if (toalla) caja(0.34, 0.05, 0.4, o.liso('#4f8f98'), 0.6, 0.383, 0, 0.022);
  });
}

// Fogón: plazoleta redonda con butacas en ronda.
function ronda(o: Obra) {
  o.disco(1.75, s.hormigon(), 0.018);
  for (const r of [0.85, 1.75]) o.disco(r + 0.012, acero, 0.024, r - 0.012);
  for (const a of [28, 90, 152]) {
    const t = (a * Math.PI) / 180;
    butaca(o, 1.36 * Math.cos(t), -1.36 * Math.sin(t), t - Math.PI / 2);
  }
  for (const [a, copas] of [[59, true], [121, false]] as const) {
    const t = (a * Math.PI) / 180, x = 1.4 * Math.cos(t), z = -1.4 * Math.sin(t);
    o.cilindro(0.16, 0.16, 0.42, mate, x, 0.018, z, 40);
    if (copas) {
      o.copa(x - 0.05, 0.438, z);
      o.copa(x + 0.06, 0.438, z + 0.03);
    } else o.farol(x, 0.438, z, 0.9);
  }
}

export function moderno(): Terreno {
  const o = crearObra();
  sueloConHueco(o, new THREE.Shape().absarc(0, 0, 80, 0, Math.PI * 2, false) as THREE.Shape, s.cesped(), 0);
  // Patio recto de gravilla clara con borde de acero.
  const x0 = -8.7, x1 = 9.5, z0 = -2.3, z1 = 9.7, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  sueloConHueco(o, new THREE.Shape([[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]].map(([a, b]) => new THREE.Vector2(a, b))), s.gravillaClara(), 0.01);
  for (const z of [z0, z1]) o.caja(x1 - x0 + 0.03, 0.045, 0.03, acero, mx, 0, z, 0.002);
  for (const x of [x0, x1]) o.caja(0.03, 0.045, z1 - z0 + 0.03, acero, x, 0, mz, 0.002);
  piscina(o);
  reposera(o, 3.5, 7.4, true);
  reposera(o, 3.5, 8.6, false);
  o.cilindro(0.17, 0.17, 0.34, s.hormigon(), 3.85, 0.008, 8, 40);
  o.copa(3.8, 0.348, 7.98);
  o.copa(3.91, 0.348, 8.04);
  o.sumar(prado(PISO, 15, (x, z) => (x < x0 || x > x1 || z < z0 || z > z1), true));

  const techo = armarRincones(o, { empotrada: pabellon, movil: terraza, circular: plaza, fogon: ronda });

  // Setos rectos, hileras de pasto y árboles livianos.
  o.sumar(
    seto(-5.7, PISO, -2.75, 5.6, 0.95, 0.5, 401), seto(6.3, PISO, -2.75, 6.2, 0.95, 0.5, 402),
    seto(-9.2, PISO, 0.2, 0.5, 0.95, 5.4, 403), seto(10, PISO, 0.6, 0.5, 0.95, 6.2, 404),
    arbol(-7.4, PISO, -3.9, 4.8, 411, true), arbol(-3.9, PISO, -4.3, 5.2, 412, true),
    arbol(4.2, PISO, -4.1, 5, 413, true), arbol(7.9, PISO, -3.9, 4.6, 414, true),
  );
  for (let i = 0; i < 3; i++) o.sumar(coiron(2.3, PISO, 5.75 + i * 0.5, 0.5, 420 + i));
  for (const x of [-1.95, 2.15]) {
    o.caja(0.085, 0.5, 0.085, acero, x, 0, 7.4, 0.004);
    o.caja(0.092, 0.04, 0.092, o.led, x, 0.42, 7.4, 0.004).castShadow = false;
  }

  fundir(techo.objeto);
  fundir(o.grupo, techo.objeto);
  // Atardecer despejado: cielo azul arriba, borde cálido y las luces ya encendidas.
  return {
    grupo: o.grupo, techo, soporte: pedestal(s.hormigon()),
    sol: { desde: [-3.6, 4, 5], color: '#ffe6cc', fuerza: 3.5 },
    contraluz: { desde: [4, 3, 3], color: '#bcd0f5', fuerza: 0.7 },
    cielo: { cenit: '#3a5f96', horizonte: '#dcd8d2', resplandor: '#ffcfa4', cerros: '#5a6582', suelo: '#75736f', nubes: 0.35, fuerza: 0.95 },
    ambiente: 0.85, exposicion: 0.86,
  };
}
