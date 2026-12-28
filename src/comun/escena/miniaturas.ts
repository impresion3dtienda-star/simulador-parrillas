import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Pieza } from '../pieza';
import { crearModelo } from './modelos';

// Dibuja una imagen pequeña de cada pieza para el panel.
export async function crearMiniaturas(piezas: Pieza[], alListar: (p: Pieza, url: string) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(280, 200);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const escena = new THREE.Scene();
  escena.environment = new THREE.PMREMGenerator(renderer)
    .fromScene(new RoomEnvironment(), 0.04).texture;
  const camara = new THREE.PerspectiveCamera(28, 1.4, 0.01, 20);

  for (const pieza of piezas) {
    // De a una, para no trabar la página al abrir.
    await new Promise((listo) => setTimeout(listo));
    const modelo = crearModelo(pieza);
    escena.add(modelo);
    const esfera = new THREE.Box3().setFromObject(modelo).getBoundingSphere(new THREE.Sphere());
    camara.position.set(0.6, 0.75, 1).normalize()
      .multiplyScalar(esfera.radius * 3.6).add(esfera.center);
    camara.lookAt(esfera.center);
    renderer.render(escena, camara);
    alListar(pieza, renderer.domElement.toDataURL());
    escena.remove(modelo);
  }
  renderer.dispose();
  renderer.forceContextLoss();
}
