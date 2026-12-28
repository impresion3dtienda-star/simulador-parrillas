import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Junta en una sola malla todo lo quieto que comparte material: se dibuja mucho más rápido.
export function fundir(raiz: THREE.Object3D, aparte?: THREE.Object3D) {
  raiz.updateWorldMatrix(true, true);
  const inversa = raiz.matrixWorld.clone().invert();
  const lotes = new Map<string, { mallas: THREE.Mesh[]; partes: THREE.BufferGeometry[] }>();
  const recorrer = (o: THREE.Object3D) => {
    if (o === aparte) return;
    const m = o as THREE.Mesh;
    if (m.isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(m.material)) {
      const clave = `${m.material.uuid}${m.castShadow}${m.receiveShadow}`;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
      if (!g.attributes.uv)
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.clearGroups();
      g.applyMatrix4(inversa.clone().multiply(m.matrixWorld));
      const lote = lotes.get(clave) ?? { mallas: [], partes: [] };
      lote.mallas.push(m);
      lote.partes.push(g);
      lotes.set(clave, lote);
    }
    o.children.forEach(recorrer);
  };
  recorrer(raiz);
  for (const { mallas, partes } of lotes.values()) {
    const junta = new THREE.Mesh(mergeGeometries(partes), mallas[0].material);
    junta.castShadow = mallas[0].castShadow;
    junta.receiveShadow = mallas[0].receiveShadow;
    mallas.forEach((m) => m.removeFromParent());
    raiz.add(junta);
  }
}
