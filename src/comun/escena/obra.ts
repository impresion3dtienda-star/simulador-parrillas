import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { material } from './materiales';
import { mapear, superficie } from './superficies';
import { sorteo } from './natura';
import type { Cielo } from './cielo';

export const PISO = -0.905; // el suelo, medido desde la superficie de cocción

export interface Terreno {
  grupo: THREE.Group;
  // Techo que se esconde si taparía la parrilla: borde delantero y su altura.
  techo?: { objeto: THREE.Object3D; borde: number; alto: number };
  sol: { desde: [number, number, number]; color: string; fuerza: number };
  contraluz: { desde: [number, number, number]; color: string; fuerza: number };
  cielo: Cielo;
  ambiente: number;
  exposicion: number;
  // Encuadre propio para ver las tres, si el ambiente lo necesita.
  panorama?: { direccion: [number, number, number]; mira: [number, number, number] };
  // Pedestal del mesón auxiliar, en el material de cada ambiente.
  soporte: THREE.Object3D;
}

const luzTibia = new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: '#ffa640', emissiveIntensity: 5 });
// Línea de luz moderna.
const led = new THREE.MeshStandardMaterial({ color: '#ffe6bf', emissive: '#ffbf78', emissiveIntensity: 2.6 });
const vidrio = new THREE.MeshPhysicalMaterial({
  color: '#ffffff', roughness: 0.04, transparent: true, opacity: 0.28, clearcoat: 1,
});
const vino = new THREE.MeshPhysicalMaterial({ color: '#16241a', roughness: 0.08, clearcoat: 1 });
const tinto = new THREE.MeshStandardMaterial({ color: '#4a0a14', roughness: 0.1 });
const fierro = new THREE.MeshStandardMaterial({ color: '#1c1a18', metalness: 0.7, roughness: 0.55 });
const lisos = new Map<string, THREE.MeshStandardMaterial>();
const liso = (color: string) => {
  let m = lisos.get(color);
  if (!m) lisos.set(color, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 })));
  return m;
};
const ajiRojo = new THREE.MeshPhysicalMaterial({ color: '#a11f12', roughness: 0.35, clearcoat: 0.5 });

// Herramientas para armar escenarios. Metros; la altura se mide desde el suelo.
export function crearObra() {
  const grupo = new THREE.Group();
  let destino: THREE.Object3D = grupo;

  function poner<G extends THREE.BufferGeometry>(g: G, m: THREE.Material, x: number, y: number, z: number) {
    const malla = new THREE.Mesh(g, m);
    malla.position.set(x, PISO + y, z);
    malla.castShadow = malla.receiveShadow = true;
    destino.add(malla);
    return malla;
  }
  // Por su centro en x/z y su base en y.
  const caja = (a: number, al: number, f: number, m: THREE.Material, x: number, y: number, z: number, canto = 0.006) =>
    poner(mapear(new RoundedBoxGeometry(a, al, f, 2, Math.min(canto, a / 2.2, al / 2.2, f / 2.2)), m), m, x, y + al / 2, z);
  const cilindro = (r1: number, r2: number, al: number, m: THREE.Material, x: number, y: number, z: number, lados = 24) => {
    const g = new THREE.CylinderGeometry(r1, r2, al, lados);
    const e = m.userData.escala as number | undefined;
    if (e) {
      const uv = g.attributes.uv, vueltas = Math.max(1, Math.round((Math.PI * 2 * r2) / e));
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * vueltas, (uv.getY(i) * al) / e);
    }
    return poner(g, m, x, y + al / 2, z);
  };
  const torno = (perfil: [number, number][], m: THREE.Material, x: number, y: number, z: number) =>
    poner(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 32), m, x, y, z);
  const aro = (r: number, grueso: number, m: THREE.Material, x: number, y: number, z: number) => {
    const t = poner(new THREE.TorusGeometry(r, grueso, 8, 40), m, x, y, z);
    t.rotation.x = Math.PI / 2;
    return t;
  };
  // Suelo plano: disco, o disco con hueco.
  const disco = (r: number, m: THREE.Material, y: number, dentro = 0, x = 0, z = 0) => {
    const g = dentro ? new THREE.RingGeometry(dentro, r, 72) : new THREE.CircleGeometry(r, 72);
    g.rotateX(-Math.PI / 2);
    const d = poner(mapear(g, m), m, x, y, z);
    d.castShadow = false;
    return d;
  };
  const hilo = (puntos: [number, number, number][], grueso: number, m: THREE.Material) =>
    poner(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), 48, grueso, 8), m, 0, 0, 0);

  // Tramo de anillo macizo; en grados, 90 = al fondo.
  const arco = (r1: number, r2: number, desde: number, hasta: number, alto: number, m: THREE.Material, y: number, canto = 0) => {
    const g = (a: number) => (a * Math.PI) / 180, f = new THREE.Shape();
    f.absarc(0, 0, r2 - canto, g(desde), g(hasta), false);
    f.absarc(0, 0, r1 + canto, g(hasta), g(desde), true);
    const e = new THREE.ExtrudeGeometry(f, {
      depth: alto - canto * 2, curveSegments: 40, bevelEnabled: canto > 0, bevelSize: canto, bevelThickness: canto, bevelSegments: 3,
    });
    return poner(mapear(e.rotateX(-Math.PI / 2), m), m, 0, y + canto, 0);
  };

  const luz = (x: number, y: number, z: number, fuerza: number, alcance = 4) => {
    const l = new THREE.PointLight('#ffc78e', fuerza, alcance);
    l.position.set(x, PISO + y, z);
    destino.add(l);
  };

  function farol(x: number, y: number, z: number, t = 1) {
    caja(0.15 * t, 0.02 * t, 0.15 * t, fierro, x, y, z);
    for (const a of [-1, 1]) for (const b of [-1, 1])
      caja(0.012 * t, 0.2 * t, 0.012 * t, fierro, x + a * 0.062 * t, y + 0.02 * t, z + b * 0.062 * t);
    caja(0.118 * t, 0.2 * t, 0.118 * t, vidrio, x, y + 0.02 * t, z).castShadow = false;
    cilindro(0.028 * t, 0.028 * t, 0.09 * t, liso('#eadfc6'), x, y + 0.02 * t, z);
    const llama = poner(new THREE.SphereGeometry(0.014 * t, 12, 10), luzTibia, x, y + 0.135 * t, z);
    llama.scale.y = 1.9;
    llama.castShadow = false;
    const tapa = cilindro(0.025 * t, 0.115 * t, 0.07 * t, fierro, x, y + 0.22 * t, z, 4);
    tapa.rotation.y = Math.PI / 4;
    aro(0.035 * t, 0.005 * t, fierro, x, y + 0.32 * t, z).rotation.x = 0;
  }

  function guirnalda(desde: [number, number, number], hasta: [number, number, number], caida: number, luces: number) {
    const en = (t: number): [number, number, number] => [
      desde[0] + (hasta[0] - desde[0]) * t,
      desde[1] + (hasta[1] - desde[1]) * t - Math.sin(Math.PI * t) * caida,
      desde[2] + (hasta[2] - desde[2]) * t,
    ];
    hilo(Array.from({ length: 13 }, (_, i) => en(i / 12)), 0.006, fierro);
    for (let i = 0; i < luces; i++) {
      const [x, y, z] = en((i + 0.5) / luces);
      cilindro(0.014, 0.014, 0.04, fierro, x, y - 0.045, z, 10);
      const b = poner(new THREE.SphereGeometry(0.03, 14, 12), luzTibia, x, y - 0.072, z);
      b.scale.y = 1.25;
      b.castShadow = false;
    }
  }

  function barril(x: number, y: number, z: number, t = 1) {
    const duelas = torno([[0, 0], [0.225 * t, 0], [0.262 * t, 0.16 * t], [0.285 * t, 0.42 * t], [0.262 * t, 0.68 * t], [0.225 * t, 0.84 * t], [0.21 * t, 0.84 * t], [0.21 * t, 0.82 * t], [0, 0.82 * t]], superficie.roble(), x, y, z);
    const uv = duelas.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3);
    for (const [r, h] of [[0.236, 0.05], [0.262, 0.16], [0.281, 0.31], [0.281, 0.53], [0.262, 0.68], [0.236, 0.79]]) {
      const a = cilindro(r * t + 0.003, r * t + 0.003, 0.035 * t, fierro, x, y + h * t - 0.017 * t, z, 40);
      a.geometry = new THREE.CylinderGeometry(r * t + 0.004, r * t + 0.004, 0.035 * t, 40, 1, true);
    }
  }

  function maceta(x: number, y: number, z: number, r: number) {
    torno([[0, 0], [r * 0.62, 0], [r * 0.92, r * 1.25], [r * 1.06, r * 1.27], [r * 1.06, r * 1.55], [r * 0.93, r * 1.55], [r * 0.9, r * 1.35], [0, r * 1.35]], superficie.barro(), x, y, z);
    return y + r * 1.35;
  }

  const botella = (x: number, y: number, z: number, t = 1) =>
    torno([[0, 0], [0.037 * t, 0], [0.038 * t, 0.19 * t], [0.03 * t, 0.215 * t], [0.0145 * t, 0.245 * t], [0.0145 * t, 0.305 * t], [0, 0.305 * t]], vino, x, y, z);
  const copa = (x: number, y: number, z: number) => {
    const c = torno([[0.034, 0.002], [0.005, 0.006], [0.004, 0.09], [0.03, 0.115], [0.04, 0.15], [0.033, 0.205]], vidrio, x, y, z);
    c.castShadow = false;
    (c.material as THREE.Material).side = THREE.DoubleSide;
    torno([[0, 0.1], [0.028, 0.118], [0.037, 0.142], [0, 0.142]], tinto, x, y, z);
  };
  const plato = (x: number, y: number, z: number, r = 0.13) =>
    torno([[0, 0.004], [r * 0.6, 0.004], [r, 0.022], [r * 0.98, 0.026], [r * 0.6, 0.01], [0, 0.01]], liso('#d9cbb2'), x, y, z);

  // Tabla con carne asada y cuchillo.
  function tabla(x: number, y: number, z: number, giro: number) {
    const antes = destino, g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = giro;
    antes.add(g);
    destino = g;
    caja(0.46, 0.03, 0.27, superficie.roble(), 0, y, 0, 0.012);
    const r = sorteo(4);
    for (let i = 0; i < 5; i++) {
      const c = poner(mapear(new THREE.SphereGeometry(0.06, 24, 16), superficie.carne()), superficie.carne(), -0.13 + i * 0.045, y + 0.055, (r() - 0.5) * 0.02);
      c.scale.set(0.32, 0.48, 1.05);
      c.rotation.z = 0.5;
    }
    const pieza = poner(mapear(new THREE.SphereGeometry(0.07, 28, 20), superficie.carne()), superficie.carne(), 0.11, y + 0.06, 0);
    pieza.scale.set(1, 0.52, 1.05);
    caja(0.17, 0.003, 0.028, material.inox, 0.02, y + 0.031, 0.115, 0.001);
    caja(0.1, 0.016, 0.022, superficie.maderaVieja(), 0.155, y + 0.03, 0.115, 0.005);
    destino = antes;
  }

  function ristra(x: number, y: number, z: number, aji: boolean, semilla: number) {
    const r = sorteo(semilla), m = aji ? ajiRojo : liso('#e2d7bd');
    cilindro(0.003, 0.003, 0.12, liso('#8a7752'), x, y, z, 6);
    for (let i = 0; i < (aji ? 30 : 16); i++) {
      const k = i / (aji ? 30 : 16);
      const b = poner(new THREE.SphereGeometry(aji ? 0.012 : 0.026, 12, 10), m,
        x + (r() - 0.5) * 0.06, y - k * 0.36, z + (r() - 0.2) * 0.04);
      if (aji) { b.scale.y = 4.2; b.rotation.z = (r() - 0.5) * 1.1; } else b.scale.y = 0.9;
    }
  }

  // Corrida de tejas de greda, una por una.
  function tejas(ancho: number, filas: number, donde: THREE.Object3D, semilla: number, invertidas = true) {
    const r = sorteo(semilla), paso = 0.16, largo = 0.36, cols = Math.round(ancho / paso);
    const g = new THREE.CylinderGeometry(0.088, 0.07, largo, 14, 1, true, Math.PI / 2, Math.PI);
    g.rotateX(Math.PI / 2);
    const m = superficie.barro();
    const n = cols * filas * (invertidas ? 2 : 1), inst = new THREE.InstancedMesh(g, m, n);
    const t = new THREE.Object3D(), c = new THREE.Color(), tonos = ['#ffffff', '#e8cdb8', '#c9a48c', '#f4dcc6', '#b48c78'];
    let k = 0;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < filas; j++)
        for (const abajo of invertidas ? [false, true] : [false]) {
          t.position.set(-ancho / 2 + paso * (i + (abajo ? 1 : 0.5)), abajo ? 0.075 : 0.045 + r() * 0.006,
            (j - (filas - 1) / 2) * largo * 0.8 + (r() - 0.5) * 0.012);
          t.rotation.set(0.05, (r() - 0.5) * 0.05, abajo ? Math.PI : 0);
          t.updateMatrix();
          inst.setMatrixAt(k, t.matrix);
          inst.setColorAt(k++, c.set(tonos[Math.floor(r() * tonos.length)]));
        }
    inst.castShadow = inst.receiveShadow = true;
    donde.add(inst);
  }

  return {
    grupo, sumar: (...cosas: THREE.Object3D[]) => void destino.add(...cosas),
    poner, caja, cilindro, torno, aro, disco, hilo, luz, farol, guirnalda, barril, maceta, botella, copa,
    plato, tabla, ristra, tejas, fierro, liso, arco, led, vidrio,
    // Lo que se dibuje dentro queda en ese grupo.
    en(g: THREE.Object3D, hacer: () => void) {
      const antes = destino;
      antes.add(g);
      destino = g;
      hacer();
      destino = antes;
    },
  };
}

export type Obra = ReturnType<typeof crearObra>;
