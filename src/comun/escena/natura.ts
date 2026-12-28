import * as THREE from 'three';
import { esTelefono, superficie } from './superficies';

// Números al azar que salen siempre en el mismo orden.
export const sorteo = (semilla: number) => () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const parte = esTelefono ? 0.45 : 1;

const formaHoja = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(
    [0, 0, 0, 0.26, 0.09, 0.4, 0, 0, 1, -0.26, 0.09, 0.4], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
})();
const verde = new THREE.MeshStandardMaterial({ roughness: 0.62, side: THREE.DoubleSide });

export type Bola = [x: number, y: number, z: number, radio: number, achate?: number];

// Follaje hecho hoja por hoja: más claro por fuera y arriba, más oscuro por dentro.
export function follaje(bolas: Bola[], cantidad: number, tamano: number, tonos: string[], semilla = 1) {
  const r = sorteo(semilla), n = Math.round(cantidad * parte), t = new THREE.Object3D();
  const m = new THREE.InstancedMesh(formaHoja, verde, n);
  const colores = tonos.map((c) => new THREE.Color(c)), color = new THREE.Color();
  const dir = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const [x, y, z, radio, achate = 1] = bolas[Math.floor(r() * bolas.length)];
    dir.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    const k = 0.45 + 0.6 * Math.sqrt(r());
    t.position.set(x + dir.x * radio * k, y + dir.y * radio * k, z + dir.z * radio * k * achate);
    t.lookAt(t.position.x + dir.x + r() - 0.5, t.position.y + dir.y * 0.5 - 0.35 + r() * 0.5, t.position.z + dir.z + r() - 0.5);
    t.rotateZ((r() - 0.5) * 2);
    t.scale.setScalar(tamano * (0.7 + r() * 0.7) / Math.sqrt(parte));
    t.updateMatrix();
    m.setMatrixAt(i, t.matrix);
    m.setColorAt(i, color.copy(colores[Math.floor(r() * colores.length)])
      .multiplyScalar((0.35 + 0.65 * k) * (0.7 + 0.3 * dir.y + r() * 0.2)));
  }
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

const OLIVO = ['#7d8a5c', '#98a077', '#66754a', '#a9ad86'];
const VERDES = ['#5c7a34', '#74903f', '#48652b', '#8ba04a'];

export function arbol(x: number, piso: number, z: number, alto: number, semilla: number, olivo = false) {
  const g = new THREE.Group(), r = sorteo(semilla), bolas: Bola[] = [];
  g.position.set(x, piso, z);
  const rama = (desde: THREE.Vector3, hasta: THREE.Vector3, r1: number, r2: number) => {
    const medio = desde.clone().lerp(hasta, 0.5).add(new THREE.Vector3((r() - 0.5) * 0.15, 0, (r() - 0.5) * 0.15));
    const pasos = [desde, medio, hasta], radios = [r1, (r1 + r2) / 2, r2];
    for (let i = 0; i < 2; i++) {
      const v = pasos[i + 1].clone().sub(pasos[i]);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(radios[i + 1], radios[i], v.length() * 1.04, 10), superficie.corteza());
      m.position.copy(pasos[i]).addScaledVector(v, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
  };
  const horqueta = new THREE.Vector3((r() - 0.5) * 0.2, alto * 0.42, (r() - 0.5) * 0.2);
  rama(new THREE.Vector3(), horqueta, alto * 0.045, alto * 0.032);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r(), lejos = alto * (0.16 + r() * 0.16);
    const punta = new THREE.Vector3(Math.cos(a) * lejos, alto * (0.66 + r() * 0.24), Math.sin(a) * lejos);
    rama(horqueta, punta, alto * 0.02, alto * 0.006);
    bolas.push([punta.x, punta.y, punta.z, alto * (0.13 + r() * 0.07)]);
  }
  bolas.push([0, alto * 0.88, 0, alto * 0.2]);
  g.add(follaje(bolas, 3000, alto * 0.04, olivo ? OLIVO : VERDES, semilla));
  return g;
}

export function arbusto(x: number, piso: number, z: number, radio: number, semilla: number, tonos = VERDES) {
  const r = sorteo(semilla), bolas: Bola[] = [];
  for (let i = 0; i < 5; i++)
    bolas.push([x + (r() - 0.5) * radio, piso + radio * (0.45 + r() * 0.5), z + (r() - 0.5) * radio, radio * (0.45 + r() * 0.25)]);
  return follaje(bolas, 900, 0.03 + radio * 0.09, tonos, semilla);
}

const hebra = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 1, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.5;
    p.setXYZ(i, p.getX(i) * (1 - y * 0.92), y - y * y * 0.18, y * y * 0.42);
  }
  g.computeVertexNormals();
  return g;
})();
const seco = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });

function hebras(n: number, tonos: string[], semilla: number,
  ubicar: (t: THREE.Object3D, r: () => number) => void) {
  const r = sorteo(semilla), t = new THREE.Object3D(), color = new THREE.Color();
  const m = new THREE.InstancedMesh(hebra, seco, n);
  for (let i = 0; i < n; i++) {
    t.rotation.set(0, r() * Math.PI * 2, 0);
    ubicar(t, r);
    t.updateMatrix();
    m.setMatrixAt(i, t.matrix);
    m.setColorAt(i, color.set(tonos[Math.floor(r() * tonos.length)]).multiplyScalar(0.7 + r() * 0.5));
  }
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

// Prado: solo crece donde la función lo permite.
export function prado(piso: number, radio: number, crece: (x: number, z: number) => boolean, corto = false) {
  const tonos = corto ? ['#5f7a34', '#6f8a3e', '#527030'] : ['#5f7030', '#75803c', '#4d5e28', '#8f8c4c'];
  return hebras(esTelefono ? 6000 : 22000, tonos, 5, (t, r) => {
    let x = 0, z = 0;
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2, d = radio * Math.pow(r(), 0.7);
      x = Math.cos(a) * d;
      z = Math.sin(a) * d;
      if (crece(x, z)) break;
      x = 0; z = -radio;
    }
    t.position.set(x, piso, z);
    t.scale.set(0.012 + r() * 0.01, (0.06 + r() * 0.09) * (corto ? 0.5 : 1), corto ? 0.04 : 0.09);
  });
}

// Mata de pasto ornamental con espigas.
export function coiron(x: number, piso: number, z: number, alto: number, semilla: number) {
  const g = new THREE.Group();
  const m = hebras(Math.round(260 * parte), ['#a9985a', '#8f8a4e', '#c2ad6e', '#75793f'], semilla, (t, r) => {
    t.position.set(x + (r() - 0.5) * alto * 0.22, piso, z + (r() - 0.5) * alto * 0.22);
    t.scale.set(0.009, alto * (0.6 + r() * 0.5), alto * (0.5 + r()));
  });
  m.castShadow = true;
  const r = sorteo(semilla + 1), espigas: Bola[] = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.3, d = alto * (0.08 + r() * 0.3), y = alto * (0.85 + r() * 0.35);
    for (let k = 0; k < 4; k++) espigas.push([x + Math.cos(a) * d, piso + y + k * 0.03, z + Math.sin(a) * d, 0.016]);
  }
  g.add(m, follaje(espigas, 1500, 0.013, ['#dcc79a', '#c9b080', '#ead9b4'], semilla));
  return g;
}

export function lavanda(x: number, base: number, z: number, radio: number, semilla: number) {
  const g = new THREE.Group(), r = sorteo(semilla), flores: Bola[] = [];
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.3, d = radio * (0.2 + r() * 1.1), y = radio * (1.5 + r() * 0.9) - d * 0.4;
    for (let k = 0; k < 3; k++) flores.push([x + Math.cos(a) * d, base + y + k * 0.016, z + Math.sin(a) * d, 0.011]);
  }
  const tallos = hebras(Math.round(220 * parte), ['#7c8a63', '#94a07a', '#68774f'], semilla, (t, s) => {
    t.position.set(x + (s() - 0.5) * radio, base, z + (s() - 0.5) * radio);
    t.scale.set(0.007, radio * (1.2 + s()), radio * 1.4);
  });
  g.add(tallos, follaje(flores, 1500, 0.015, ['#7d68a8', '#9480bb', '#66528f'], semilla));
  return g;
}

export function enredadera(zonas: Bola[], cantidad: number, semilla: number) {
  return follaje(zonas, cantidad, 0.075, ['#4f7030', '#68883a', '#3d5a28', '#87913f'], semilla);
}

// Planta podada con forma: seto, bola, cono... La forma llega ya en su lugar.
const BOJ = ['#4c6a30', '#5d7d3a', '#3f5a29', '#6c8a44'];
const corazon = new THREE.MeshStandardMaterial({ color: '#2f4220', roughness: 1 });
// Puntos al azar sobre la superficie, repartidos según el área de cada triángulo.
function sembrador(forma: THREE.BufferGeometry, r: () => number) {
  const g = forma.index ? forma.toNonIndexed() : forma, pos = g.attributes.position, nor = g.attributes.normal;
  const caras = Array.from({ length: pos.count / 3 }, (_, i) =>
    [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(pos, i * 3 + k)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]);
  let total = 0;
  const suma = caras.map(([a, b, c]) => (total += new THREE.Triangle(a, b, c).getArea()));
  return (p: THREE.Vector3, d: THREE.Vector3) => {
    const x = r() * total;
    let i = 0, j = suma.length - 1;
    while (i < j) {
      const m = (i + j) >> 1;
      if (suma[m] < x) i = m + 1; else j = m;
    }
    let u = r(), v = r();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const [a, b, c] = caras[i];
    p.copy(a).multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v);
    d.fromBufferAttribute(nor, i * 3);
  };
}
export function podada(forma: THREE.BufferGeometry, cantidad: number, semilla: number, tamano = 0.045, tonos = BOJ) {
  const g = new THREE.Group(), centro = new THREE.Mesh(forma, corazon);
  centro.castShadow = centro.receiveShadow = true;
  const r = sorteo(semilla), n = Math.round(cantidad * parte), t = new THREE.Object3D(), color = new THREE.Color();
  const sembrar = sembrador(forma, r);
  const m = new THREE.InstancedMesh(formaHoja, verde, n), p = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    sembrar(p, d);
    const fuera = r() * 0.6;
    t.position.copy(p).addScaledVector(d, tamano * (fuera - 0.35));
    t.lookAt(t.position.x + d.x + r() * 1.4 - 0.7, t.position.y + d.y + r() * 1.4 - 0.5, t.position.z + d.z + r() * 1.4 - 0.7);
    t.scale.setScalar(tamano * (0.75 + r() * 0.6) / Math.sqrt(parte));
    t.updateMatrix();
    m.setMatrixAt(i, t.matrix);
    m.setColorAt(i, color.set(tonos[Math.floor(r() * tonos.length)]).multiplyScalar(0.6 + fuera * 0.6 + d.y * 0.15));
  }
  m.receiveShadow = true;
  m.frustumCulled = false;
  g.add(centro, m);
  return g;
}
export const seto = (x: number, piso: number, z: number, ancho: number, alto: number, fondo: number, semilla: number, giro = 0) =>
  podada(new THREE.BoxGeometry(ancho, alto, fondo).rotateY(giro).translate(x, piso + alto / 2, z), (ancho * fondo + 2 * alto * (ancho + fondo)) * 900, semilla);
// Agave: roseta de hojas gruesas.
export function agave(x: number, y: number, z: number, radio: number, semilla: number) {
  const r = sorteo(semilla), n = 46, t = new THREE.Object3D(), color = new THREE.Color();
  const m = new THREE.InstancedMesh(formaHoja, verde, n);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, alza = 0.15 + (i / n) * 1.25;
    t.position.set(x, y + radio * 0.06, z);
    t.lookAt(x + Math.cos(a) * Math.cos(alza), y + radio * 0.06 + Math.sin(alza), z + Math.sin(a) * Math.cos(alza));
    t.scale.set(radio * 0.42, radio * 0.7, radio * (0.85 + r() * 0.25));
    t.updateMatrix();
    m.setMatrixAt(i, t.matrix);
    m.setColorAt(i, color.set(i % 3 ? '#7f9a86' : '#93ab93').multiplyScalar(0.75 + r() * 0.35));
  }
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}
export const rosal = (x: number, piso: number, z: number, radio: number, semilla: number, tonos = ['#e9c9c4', '#d99a98', '#f2e4da']) => {
  const g = new THREE.Group();
  g.add(arbusto(x, piso, z, radio, semilla, ['#4c6a34', '#5e7c40', '#3f5a2c']));
  const r = sorteo(semilla + 5), flores: Bola[] = [];
  for (let i = 0; i < 22; i++) {
    const a = r() * 6.3, alza = r() * 1.3;
    flores.push([x + Math.cos(a) * Math.cos(alza) * radio * 0.95, piso + radio * (0.65 + Math.sin(alza) * 0.75), z + Math.sin(a) * Math.cos(alza) * radio * 0.95, 0.03]);
  }
  g.add(follaje(flores, 900, 0.035, tonos, semilla));
  return g;
};

// Álamo: columna alta y angosta, típica de los caminos del valle central.
export function alamo(x: number, piso: number, z: number, alto: number, semilla: number) {
  const r = sorteo(semilla), ancho = 0.9 + r() * 0.25;
  const perfil = [[0.012, 0], [0.014, 0.09], [0.05, 0.13], [0.078, 0.32], [0.082, 0.55], [0.06, 0.8], [0.028, 0.94], [0.002, 1]];
  return podada(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a * alto * ancho, b * alto)), 12).translate(x, piso, z),
    2300, semilla, 0.26, ['#7d9440', '#93a64c', '#667d34', '#a9ad52']);
}

// Palma chilena: tronco gris y grueso, copa de hojas largas.
export function palma(x: number, piso: number, z: number, alto: number, semilla: number) {
  const g = new THREE.Group(), r = sorteo(semilla), t = new THREE.Object3D(), color = new THREE.Color();
  const perfil = [[0.085, 0], [0.09, 0.2], [0.092, 0.5], [0.07, 0.8], [0.045, 1], [0, 1.02]];
  const tronco = new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a * alto, b * alto)), 22).translate(x, piso, z),
    new THREE.MeshStandardMaterial({ color: '#8b8378', roughness: 0.95 }));
  tronco.castShadow = tronco.receiveShadow = true;
  const hojas = 46, foliolos = Math.round(56 * parte), m = new THREE.InstancedMesh(formaHoja, verde, hojas * foliolos);
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < hojas; i++) {
    const a = i * 2.4, alza = 1.25 - (i / hojas) * 1.75, largo = alto * (0.42 + r() * 0.1);
    const punto = (k: number, v: THREE.Vector3) => v.set(
      x + Math.cos(a) * Math.cos(alza) * largo * k, piso + alto * 1.01 + Math.sin(alza) * largo * k - k * k * largo * 0.42, z + Math.sin(a) * Math.cos(alza) * largo * k);
    for (let j = 0; j < foliolos; j++) {
      const k = 0.1 + (j / foliolos) * 0.9, lado = j % 2 ? 1 : -1;
      punto(k, p);
      punto(k + 0.1, q);
      const dx = q.x - p.x, dz = q.z - p.z, n = Math.hypot(dx, dz) || 1;
      t.position.copy(p);
      t.lookAt(q.x + (lado * -dz / n) * 0.35, q.y - 0.06, q.z + (lado * dx / n) * 0.35);
      const l = alto * 0.1 * (1.15 - k * 0.6);
      t.scale.set(l * 0.22 / Math.sqrt(parte), l, l);
      t.updateMatrix();
      m.setMatrixAt(i * foliolos + j, t.matrix);
      m.setColorAt(i * foliolos + j, color.set(i % 3 ? '#6f8a45' : '#87994f').multiplyScalar(0.65 + r() * 0.4));
    }
  }
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  g.add(tronco, m);
  return g;
}
