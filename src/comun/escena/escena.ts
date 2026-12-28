import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Pieza, Punto } from '../pieza';
import { crearModelo } from './modelos';
import { crearMedidas, crearQuincho } from './ambiente';
import { crearCielo } from './terraza';

export type Vista = 'perspectiva' | 'frente' | 'arriba' | 'terraza';

const DIRECCIONES: Record<Vista, [number, number, number]> = {
  perspectiva: [0.5, 0.52, 0.7],
  frente: [0, 0.18, 1],
  arriba: [0, 1, 0.12],
  terraza: [0.25, 0.42, 0.85],
};

export interface Puesto {
  id: string;
  lugar: [number, number];
  giro: number;
  mira: [number, number, number];
  distancia: number;
  espacios: Punto[];
  superficie: [number, number];
}

export function crearEscena(
  contenedor: HTMLElement,
  puestos: Puesto[],
  alTocar: (id: string, espacio?: number) => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true;
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  escena.background = crearCielo();
  escena.environment = new THREE.PMREMGenerator(renderer)
    .fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.7;

  const sol = new THREE.DirectionalLight('#fff1df', 2.4);
  sol.position.set(1.4, 2.6, 1.8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.01;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  escena.add(sol);
  const quincho = crearQuincho();
  quincho.piso.visible = false;
  escena.add(quincho.piso, quincho.grupo, quincho.soporte);

  // Marco naranjo sobre el espacio elegido.
  const marco = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.296, 0.05, 0.5)),
    new THREE.LineBasicMaterial({ color: '#ff8a3d' }),
  );
  // Cada parrilla tiene su grupo, sus medidas y sus zonas para tocar.
  const toques: THREE.Mesh[] = [];
  const lugares = new Map(puestos.map((puesto) => {
    const grupo = new THREE.Group();
    grupo.position.set(puesto.lugar[0], 0, puesto.lugar[1]);
    grupo.rotation.y = puesto.giro;
    const medidas = crearMedidas(...puesto.superficie);
    medidas.visible = false;
    const fuego = new THREE.PointLight('#ff6a1f', 0.5, 1.4);
    fuego.position.set(0, -0.06, -0.25);
    grupo.add(medidas, fuego);
    escena.add(grupo);

    const tocable = (tamano: [number, number, number], x: number, y: number, espacio?: number) => {
      const zona = new THREE.Mesh(new THREE.BoxGeometry(...tamano));
      zona.position.set(x, y, -0.25);
      zona.visible = false;
      grupo.add(zona);
      zona.userData = { id: puesto.id, espacio };
      toques.push(zona);
    };
    puesto.espacios.forEach(([x], i) => tocable([0.3, 0.05, 0.5], x / 1000, 0.02, i));
    // El cuerpo completo también sirve para elegir esa parrilla.
    tocable([puesto.superficie[0], 0.3, 0.55], 0, -0.16);

    const lugar = { puesto, grupo, medidas, fuego, espacio: 0 };
    return [puesto.id, lugar] as [string, typeof lugar];
  }));
  let activo = lugares.get(puestos[0].id)!;
  let conMedidas = false;

  function marcarActivo() {
    const [x] = activo.puesto.espacios[activo.espacio];
    marco.position.set(x / 1000, 0.02, -0.25);
    activo.grupo.add(marco);
    for (const l of lugares.values()) l.medidas.visible = conMedidas && l === activo;
  }

  const camara = new THREE.PerspectiveCamera(35, 1, 0.05, 50);
  const controles = new OrbitControls(camara, renderer.domElement);
  controles.enableDamping = true;
  controles.enablePan = false;
  const centro = () => new THREE.Vector3(...activo.puesto.mira)
    .add(activo.grupo.position);
  controles.target.copy(centro());
  controles.minDistance = 1;
  controles.maxDistance = 14;
  controles.maxPolarAngle = 1.55;
  controles.minAzimuthAngle = -1.3;
  controles.maxAzimuthAngle = 1.3;

  let vista: Vista = 'perspectiva';
  let movida = false;
  let destino: THREE.Vector3 | undefined;
  controles.addEventListener('start', () => {
    movida = true;
    destino = undefined;
  });

  let objetivo: THREE.Vector3 | undefined;
  // La vista de terraza muestra las dos parrillas; las demás, la elegida.
  const objetivoDe = (v: Vista) =>
    v === 'terraza' ? new THREE.Vector3(0, -0.45, 0) : centro();

  function posicionDe(v: Vista) {
    // En pantallas angostas la cámara se aleja para que entre todo.
    const distancia = (v === 'terraza' ? 9.5 : activo.puesto.distancia)
      * Math.max(1, 1.25 / camara.aspect);
    return new THREE.Vector3(...DIRECCIONES[v]).normalize()
      .multiplyScalar(Math.min(distancia, 14)).add(objetivoDe(v));
  }

  function mover(v: Vista) {
    vista = v;
    movida = false;
    objetivo = objetivoDe(v);
    destino = posicionDe(v);
  }

  function ajustar() {
    const { clientWidth: ancho, clientHeight: alto } = contenedor;
    if (!ancho || !alto) return;
    renderer.setSize(ancho, alto);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    if (!movida) camara.position.copy(posicionDe(vista));
  }
  new ResizeObserver(ajustar).observe(contenedor);
  ajustar();

  // Un toque (sin arrastrar) sobre un espacio lo selecciona.
  const rayo = new THREE.Raycaster();
  let inicio = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointerdown', (e) => (inicio = { x: e.clientX, y: e.clientY }));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1,
    ), camara);
    const toque = rayo.intersectObjects(toques)[0];
    if (toque) alTocar(toque.object.userData.id, toque.object.userData.espacio);
  });

  marcarActivo();
  renderer.setAnimationLoop((t) => {
    const llama = 0.45 + Math.sin(t / 130) * 0.05 + Math.sin(t / 47) * 0.03;
    for (const l of lugares.values()) l.fuego.intensity = llama;
    if (destino && objetivo) {
      camara.position.lerp(destino, 0.12);
      controles.target.lerp(objetivo, 0.12);
      if (camara.position.distanceTo(destino) < 0.005) destino = undefined;
    }
    controles.update();
    renderer.render(escena, camara);
  });

  return {
    // Imagen de lo que se está viendo, para la cotización.
    foto() {
      renderer.render(escena, camara);
      return { datos: renderer.domElement.toDataURL('image/jpeg', 0.85), proporcion: camara.aspect };
    },
    agregar(id: string, pieza: Pieza, [x, y, z]: Punto) {
      const modelo = crearModelo(pieza);
      // De milímetros (z arriba) a metros en pantalla (y arriba).
      modelo.position.set(x / 1000, z / 1000, -y / 1000);
      lugares.get(id)!.grupo.add(modelo);
      return modelo;
    },
    quitar(objeto: THREE.Object3D) {
      objeto.removeFromParent();
    },
    marcar(id: string, i: number) {
      lugares.get(id)!.espacio = i;
      marcarActivo();
    },
    activar(id: string) {
      if (activo.puesto.id === id) return;
      activo = lugares.get(id)!;
      marcarActivo();
      mover(vista === 'terraza' ? 'perspectiva' : vista);
    },
    verDesde: mover,
    mostrarQuincho(si: boolean) {
      quincho.grupo.visible = si;
      quincho.piso.visible = !si;
    },
    mostrarSoporte(si: boolean) {
      quincho.soporte.visible = si;
    },
    mostrarMedidas(si: boolean) {
      conMedidas = si;
      marcarActivo();
    },
  };
}
