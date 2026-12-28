import * as THREE from 'three';
import { medidas } from './recetas';

// Superficies con relieve (piedra, ladrillo, madera...), calculadas al vuelo y repetibles.
// En teléfonos se calculan más pequeñas para que abran rápido.
export const esTelefono = matchMedia('(pointer: coarse)').matches;
const N = esTelefono ? 256 : 512;

const NOMBRES = ['piedra', 'lajas', 'ladrillo', 'greda', 'adobe', 'tablas', 'gravilla', 'pasto', 'corteza', 'roble', 'maderaVieja', 'barro', 'carne',
  'hormigon', 'porcelanato', 'estuco', 'nogal', 'deck', 'gravillaClara', 'cesped',
  'estucoCrema', 'damero', 'caliza', 'marmol', 'pizarra'] as const;
type Nombre = (typeof NOMBRES)[number];

// Mientras se calcula la textura, cada material muestra su color promedio.
const PROMEDIO: Record<Nombre, string> = {
  piedra: '#8d8270', lajas: '#87827a', ladrillo: '#8c6350', greda: '#94694f', adobe: '#dccbb0', tablas: '#8a6b4e',
  gravilla: '#8a8172', pasto: '#59612f', corteza: '#5a4a3a', roble: '#86603f', maderaVieja: '#6a5641',
  barro: '#a5664a', carne: '#6b3820',
  hormigon: '#a4a29e', porcelanato: '#9b9893', estuco: '#dedbd4', nogal: '#9c7048', deck: '#8a7d70',
  gravillaClara: '#a5a096', cesped: '#566c30', estucoCrema: '#dccaa8', damero: '#94908a', caliza: '#cfc1a4',
  marmol: '#dcd9d2', pizarra: '#565c62',
};

let alListo = () => {};
export const alCambiarTexturas = (f: () => void) => (alListo = f);

const pendientes = new Map<string, [THREE.DataTexture, THREE.DataTexture, THREE.DataTexture]>();
const obreros = Array.from({ length: 3 }, () => {
  const w = new Worker(new URL('./pintor.worker.ts', import.meta.url), { type: 'module' });
  w.onmessage = ({ data }) => {
    const texturas = pendientes.get(data.nombre)!;
    [data.color, data.normal, data.aspero].forEach((datos, i) => {
      const t = texturas[i];
      t.dispose();
      t.image = { data: datos, width: N, height: N };
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.needsUpdate = true;
    });
    alListo();
  };
  return w;
});
let turnoObrero = 0;

function crear(nombre: Nombre) {
  const c = new THREE.Color(PROMEDIO[nombre]).convertLinearToSRGB();
  const textura = (r: number, g: number, b: number, srgb = false) => {
    const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  const map = textura(c.r * 255, c.g * 255, c.b * 255, true);
  const normalMap = textura(128, 128, 255), roughnessMap = textura(0, 230, 0);
  pendientes.set(nombre, [map, normalMap, roughnessMap]);
  obreros[turnoObrero++ % obreros.length].postMessage({ nombre, lado: N });
  const m = new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 1 });
  if (nombre === 'barro') m.side = THREE.DoubleSide;
  // Metros que cubre cada repetición, y si la veta sigue el largo de la pieza.
  const { escala, fibra } = medidas(nombre);
  m.userData = { escala, fibra };
  return m;
}

const hechos = new Map<Nombre, THREE.MeshStandardMaterial>();
export const superficie = Object.fromEntries(NOMBRES.map((n) => [n, () => {
  let m = hechos.get(n);
  if (!m) hechos.set(n, (m = crear(n)));
  return m;
}])) as Record<Nombre, () => THREE.MeshStandardMaterial>;

// Reparte la textura según el tamaño real, para que nada se vea estirado.
let turno = 0;
export function mapear<G extends THREE.BufferGeometry>(geometria: G, m: THREE.Material): G {
  const { escala, fibra } = m.userData as { escala?: number; fibra?: boolean };
  if (!escala) return geometria;
  geometria.computeBoundingBox();
  const medida = geometria.boundingBox!.getSize(new THREE.Vector3()).toArray();
  const largo = medida.indexOf(Math.max(...medida));
  const p = geometria.attributes.position, n = geometria.attributes.normal, uv = geometria.attributes.uv;
  const ox = fibra ? (++turno * 3.71) % 9 : 0, oy = fibra ? (turno * 5.13) % 9 : 0;
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)];
    const an = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const eje = an.indexOf(Math.max(...an));
    let a = eje === 0 ? 2 : 0, b = eje === 1 ? 2 : 1;
    if (fibra && a === largo) [a, b] = [b, a];
    uv.setXY(i, (c[a] + ox) / escala, (c[b] + oy) / escala);
  }
  return geometria;
}
