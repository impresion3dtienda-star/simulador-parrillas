// Solo para desarrollo: convierte la parrilla armada a los formatos de iPhone (USDZ) y Android (GLB).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';
import type { Pieza } from '../src/comun/pieza';
import { conBandeja, contenidoEspacio, espacios, seleccionInicial } from '../src/productos/parrilla/parrilla';

// Los visores no leen texturas de datos: se pasan a imagen.
function aImagen(t: THREE.Texture | null) {
  if (!t || !(t as THREE.DataTexture).isDataTexture) return t;
  const { data, width, height } = t.image as { data: Uint8Array; width: number; height: number };
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
  const n = new THREE.CanvasTexture(canvas);
  n.wrapS = n.wrapT = THREE.RepeatWrapping;
  n.colorSpace = t.colorSpace;
  return n;
}

export function armar() {
  const g = new THREE.Group();
  const poner = (p: Pieza, [x, y, z]: number[]) => {
    const f = p.forma();
    f.position.set(x / 1000, z / 1000, -y / 1000);
    g.add(f);
  };
  // La campana va colgada del muro: en el patio quedaría flotando.
  for (const p of conBandeja)
    if (p.codigo !== 'Q-006') poner(p, p.encaje.tipo === 'fija' ? p.encaje.posicion : [0, 0, 0]);
  seleccionInicial.forEach((s, i) => contenidoEspacio(s).forEach((p) => poner(p, espacios[i])));
  g.updateMatrixWorld(true);

  // Una malla por material, en su lugar definitivo.
  const grupos = new Map<THREE.MeshStandardMaterial, THREE.BufferGeometry[]>();
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    const lista = grupos.get(mat) ?? [];
    grupos.set(mat, lista);
    const agregar = (matriz: THREE.Matrix4) => {
      const base = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const a of Object.keys(base.attributes)) if (!['position', 'normal', 'uv'].includes(a)) base.deleteAttribute(a);
      base.clearGroups();
      lista.push(base.applyMatrix4(matriz));
    };
    const varias = m as THREE.InstancedMesh;
    if (!varias.isInstancedMesh) return agregar(m.matrixWorld);
    for (let i = 0; i < varias.count; i++) {
      const uno = new THREE.Matrix4();
      varias.getMatrixAt(i, uno);
      agregar(uno.premultiply(m.matrixWorld));
    }
  });
  const salida = new THREE.Group();
  for (const [mat, lista] of grupos) {
    const m = new THREE.MeshStandardMaterial().copy(mat);
    m.userData = {};
    m.map = aImagen(mat.map);
    m.normalMap = aImagen(mat.normalMap);
    m.roughnessMap = aImagen(mat.roughnessMap);
    salida.add(new THREE.Mesh(mergeVertices(mergeGeometries(lista), 1e-5), m));
  }
  // Apoyada en el piso y centrada.
  const caja = new THREE.Box3().setFromObject(salida), centro = caja.getCenter(new THREE.Vector3());
  for (const m of salida.children) (m as THREE.Mesh).geometry.translate(-centro.x, -caja.min.y, -centro.z);
  return salida;
}

export async function generar() {
  const modelo = armar();
  const escena = new THREE.Scene();
  escena.add(modelo);
  const tamano = new THREE.Box3().setFromObject(modelo).getSize(new THREE.Vector3()).toArray();
  let triangulos = 0;
  modelo.traverse((o) => { const g = (o as THREE.Mesh).geometry; if (g) triangulos += (g.index?.count ?? g.attributes.position.count) / 3; });
  const glb = (await new GLTFExporter().parseAsync(escena, { binary: true })) as ArrayBuffer;
  const usdz = await new USDZExporter().parseAsync(escena, {
    ar: { anchoring: { type: 'plane' }, planeAnchoring: { alignment: 'horizontal' } }, quickLookCompatible: true, maxTextureSize: 1024,
  });
  return { tamano, triangulos, glb, usdz };
}
(window as unknown as { generar: typeof generar }).generar = generar;
