import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Pieza, Punto } from '../pieza';
import { crearModelo } from './modelos';
import { crearDiametro, crearMedidas, rotulo } from './ambiente';
import { crearAcabado } from './acabado';
import { crearCielo } from './cielo';
import { alCambiarTexturas, esTelefono } from './superficies';
import { PISO, type Terreno } from './obra';

export type Vista = 'perspectiva' | 'frente' | 'arriba' | 'panorama';

type Trio = [number, number, number];
export interface Encuadre { direccion: Trio; mira: Trio; distancia: number }

export interface Puesto {
  id: string;
  nombre: string;
  // Lugar en el terreno (metros) y hacia dónde mira.
  lugar: [number, number];
  giro: number;
  // Encuadre de la cámara, visto desde la propia parrilla.
  retrato: Encuadre;
  espacios: Punto[];
  superficie: [number, number];
  giros?: number[];
  circular?: boolean;
  // Se puede dar la vuelta completa alrededor.
  libre?: boolean;
}

export interface Ambiente { id: string; nombre: string; crear: () => Terreno }

export function crearEscena(
  contenedor: HTMLElement,
  puestos: Puesto[],
  ambientes: Ambiente[],
  alTocar: (id: string, espacio?: number) => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  const densidad = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(densidad);
  // Solo se dibuja cuando algo cambia.
  let sucio = true;
  const redibujar = () => void (sucio = true);
  alCambiarTexturas(redibujar);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Nada se mueve en el escenario: las sombras se calculan solo cuando algo cambia.
  renderer.shadowMap.autoUpdate = false;
  contenedor.appendChild(renderer.domElement);
  const sombrear = () => {
    renderer.shadowMap.needsUpdate = true;
    sucio = true;
  };

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const sol = new THREE.DirectionalLight();
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(esTelefono ? 2048 : 4096);
  sol.shadow.bias = -0.0003;
  sol.shadow.normalBias = 0.012;
  sol.shadow.radius = 3;
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 7.5, bottom: -7.5, near: 1, far: 45 });
  const contraluz = new THREE.DirectionalLight();
  escena.add(sol, contraluz);

  // Fondo de estudio, para ver la parrilla sola.
  const estudio = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ color: '#4a4a4b', roughness: 0.9 }),
  );
  estudio.rotation.x = -Math.PI / 2;
  estudio.position.y = PISO;
  estudio.receiveShadow = true;
  escena.add(estudio);
  const grisEstudio = new THREE.Color('#4a4a4b');
  let conAmbiente = true;

  // Cada ambiente se arma la primera vez que se elige y queda guardado.
  const armados = new Map<string, { terreno: Terreno; reflejos: THREE.Texture; niebla: THREE.Fog }>();
  function armar({ id, crear }: Ambiente) {
    let a = armados.get(id);
    if (a) return a;
    const terreno = crear();
    const domo = crearCielo(terreno.cielo, new THREE.Vector3(...terreno.sol.desde));
    const soloCielo = new THREE.Scene();
    soloCielo.add(domo);
    const reflejos = pmrem.fromScene(soloCielo, 0.01, 0.1, 100).texture;
    terreno.grupo.add(domo);
    escena.add(terreno.grupo);
    const bruma = new THREE.Color(terreno.cielo.horizonte).multiplyScalar(terreno.cielo.fuerza * 0.95);
    armados.set(id, (a = { terreno, reflejos, niebla: new THREE.Fog(bruma, 34, 95) }));
    return a;
  }
  const centroPatio = new THREE.Vector3(0.4, -0.5, 2);
  let actual = armar(ambientes[0]);
  let conSoporte = true;

  function ponerAmbiente(ambiente: Ambiente) {
    actual.terreno.grupo.visible = false;
    actual.terreno.soporte.removeFromParent();
    actual = armar(ambiente);
    const { terreno, reflejos } = actual;
    escena.environment = reflejos;
    escena.environmentIntensity = terreno.ambiente;
    renderer.toneMappingExposure = terreno.exposicion;
    for (const [l, d, lejos] of [[sol, terreno.sol, 2.6], [contraluz, terreno.contraluz, 1]] as const) {
      l.position.set(...d.desde).multiplyScalar(lejos).add(centroPatio);
      l.target.position.copy(centroPatio);
      escena.add(l.target);
      l.color.set(d.color);
      l.intensity = d.fuerza;
    }
    terreno.soporte.visible = conSoporte;
    lugares.get(puestos[0].id)!.grupo.add(terreno.soporte);
    vestir();
  }
  const nieblaEstudio = new THREE.Fog(grisEstudio, 12, 30);

  // Con ambiente se ven las tres; sin él, solo la elegida en un estudio gris.
  function vestir() {
    actual.terreno.grupo.visible = conAmbiente;
    for (const l of lugares.values()) l.grupo.visible = conAmbiente || l === activo;
    estudio.visible = !conAmbiente;
    escena.background = conAmbiente ? null : grisEstudio;
    escena.fog = conAmbiente ? actual.niebla : nieblaEstudio;
    sombrear();
  }

  // Marco naranjo sobre el espacio elegido.
  const marco = new THREE.LineSegments<THREE.BufferGeometry>(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.296, 0.05, 0.5)),
    new THREE.LineBasicMaterial({ color: '#ff8a3d' }),
  );
  // En la circular el marco sigue la forma del sector.
  const marcoRecto = marco.geometry;
  const arcoDe = (r: number) => Array.from({ length: 17 }, (_, i) => {
    const a = (i / 16) * (Math.PI / 2);
    return new THREE.Vector3(r * Math.cos(a), 0, -r * Math.sin(a));
  });
  const contorno = [...arcoDe(0.54), ...arcoDe(0.23).reverse()];
  const marcoSector = new THREE.BufferGeometry().setFromPoints(
    contorno.flatMap((p, i) => [p, contorno[(i + 1) % contorno.length]]),
  );
  // Cada parrilla tiene su grupo, sus medidas y sus zonas para tocar.
  const toques: THREE.Mesh[] = [];
  const lugares = new Map(puestos.map((puesto) => {
    const grupo = new THREE.Group();
    grupo.position.set(puesto.lugar[0], 0, puesto.lugar[1]);
    grupo.rotation.y = puesto.giro;
    const medidas = puesto.circular
      ? crearDiametro(puesto.superficie[0]) : crearMedidas(...puesto.superficie);
    const centroZ = puesto.circular ? 0 : -0.25;
    medidas.visible = false;
    const fuego = new THREE.PointLight('#ff6a1f', puesto.circular ? 0.6 : 0.2, 1.8);
    fuego.position.set(0, -0.06, centroZ);
    // Cartel con el nombre, para la vista general.
    const cartel = rotulo(puesto.nombre, 0, 1.25, puesto.circular ? 0 : 0.2);
    cartel.scale.multiplyScalar(7);
    cartel.renderOrder = 5;
    grupo.add(medidas, fuego, cartel);
    escena.add(grupo);

    const tocable = (
      tamano: [number, number, number], x: number, y: number, z: number, espacio?: number,
    ) => {
      const zona = new THREE.Mesh(new THREE.BoxGeometry(...tamano));
      zona.position.set(x, y, z);
      zona.visible = false;
      grupo.add(zona);
      zona.userData = { id: puesto.id, espacio };
      toques.push(zona);
    };
    puesto.espacios.forEach(([x], i) => {
      if (!puesto.circular) return tocable([0.3, 0.05, 0.5], x / 1000, 0.02, centroZ, i);
      const a = puesto.giros![i] + Math.PI / 4;
      tocable([0.24, 0.05, 0.24], 0.38 * Math.cos(a), 0.02, -0.38 * Math.sin(a), i);
    });
    // El cuerpo completo también sirve para elegir esa parrilla.
    tocable([puesto.superficie[0] + 0.1, 0.85, puesto.superficie[1] + 0.1], 0, -0.46, centroZ);

    const lugar = { puesto, grupo, medidas, cartel, espacio: 0 };
    return [puesto.id, lugar] as [string, typeof lugar];
  }));
  let activo = lugares.get(puestos[0].id)!;
  let conMedidas = false;
  let iniciada = false;

  function marcarActivo() {
    const [x] = activo.puesto.espacios[activo.espacio];
    const { circular, giros } = activo.puesto;
    marco.geometry = circular ? marcoSector : marcoRecto;
    marco.rotation.y = circular ? giros![activo.espacio] : 0;
    marco.position.set(x / 1000, 0.03, circular ? 0 : -0.25);
    activo.grupo.add(marco);
    for (const l of lugares.values()) l.medidas.visible = conMedidas && l === activo;
    sucio = true;
  }

  const camara = new THREE.PerspectiveCamera(32, 1, 0.15, 130);
  const controles = new OrbitControls(camara, renderer.domElement);
  controles.enableDamping = true;
  controles.enablePan = false;
  controles.minDistance = 1;
  controles.maxDistance = 30;
  controles.maxPolarAngle = 1.52;

  let vista: Vista = 'panorama';
  let movida = false;
  let destino: THREE.Vector3 | undefined;
  const objetivo = new THREE.Vector3();
  controles.addEventListener('start', () => {
    movida = true;
    destino = undefined;
  });

  // Encuadre de cada vista, ya puesto en el lugar de la parrilla.
  function encuadrar(v: Vista) {
    const { retrato, lugar, giro } = activo.puesto;
    const eje = new THREE.Vector3(0, 1, 0);
    if (v === 'panorama') {
      // Se aleja lo justo para que entren las tres a lo ancho.
      const mitad = Math.tan((camara.fov * Math.PI) / 360) * camara.aspect;
      const mira = new THREE.Vector3(0.4, 0.45, 1.9);
      const lejos = Math.min(Math.max(6.7 / mitad + 1, 12.5), 28);
      return { mira, desde: new THREE.Vector3(0.02, 0.33, 0.94).normalize().multiplyScalar(lejos).add(mira) };
    }
    const direccion: Trio = v === 'frente' ? [0, 0.2, 1] : v === 'arriba' ? [0, 1, 0.12] : retrato.direccion;
    const mira = new THREE.Vector3(...retrato.mira).applyAxisAngle(eje, giro).add(new THREE.Vector3(lugar[0], 0, lugar[1]));
    // En pantallas angostas la cámara se aleja para que entre todo.
    const lejos = retrato.distancia * Math.max(1, 1.2 / camara.aspect);
    return { mira, desde: new THREE.Vector3(...direccion).normalize().applyAxisAngle(eje, giro).multiplyScalar(lejos).add(mira) };
  }

  // Al llegar, se limita el giro para no quedar detrás de un muro.
  function limitar() {
    const { giro, libre } = activo.puesto;
    const [centro, margen] = vista === 'panorama' ? [0, 0.9] : [giro, libre ? Infinity : 1.15];
    controles.minAzimuthAngle = centro - margen;
    controles.maxAzimuthAngle = centro + margen;
  }

  function mover(v: Vista, deUna = false) {
    vista = v;
    movida = false;
    const { mira, desde } = encuadrar(v);
    controles.minAzimuthAngle = -Infinity;
    controles.maxAzimuthAngle = Infinity;
    objetivo.copy(mira);
    destino = desde;
    if (deUna) {
      camara.position.copy(desde);
      controles.target.copy(mira);
    }
    for (const l of lugares.values()) l.cartel.visible = v === 'panorama';
    sucio = true;
  }

  // Acabado: sombras de contacto y brillo del fuego. Baja solo si el equipo va lento.
  const acabado = crearAcabado(renderer, escena, camara);
  const fija = new URLSearchParams(location.search).get('calidad');
  let calidad = fija ? Number(fija) : 2;
  // Nivel 2: todo, también en movimiento, para que los colores no cambien al detenerse.
  // Nivel 1: sombras de contacto solo con la imagen quieta. Nivel 0: lo básico.
  function dibujar(quieta = true) {
    if (calidad) acabado.dibujar(quieta || calidad === 2);
    else renderer.render(escena, camara);
  }
  let cuadros = 0, suma = 0;
  function medir(ms: number) {
    if (fija || !calidad || document.hidden || ms > 500) return;
    suma += ms;
    if (++cuadros < 20) return;
    if (suma / cuadros > 30) {
      calidad--;
      renderer.setPixelRatio(1);
      acabado.densidad(1);
    }
    cuadros = suma = 0;
  }

  function ajustar() {
    const { clientWidth: ancho, clientHeight: alto } = contenedor;
    if (!ancho || !alto) return;
    renderer.setSize(ancho, alto);
    acabado.medida(ancho, alto);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    if (!movida) mover(vista, true);
    sucio = true;
  }
  new ResizeObserver(ajustar).observe(contenedor);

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
    const toque = rayo.intersectObjects(toques.filter((z) => conAmbiente || z.userData.id === activo.puesto.id))[0];
    if (toque) alTocar(toque.object.userData.id, toque.object.userData.espacio);
  });

  marcarActivo();
  ponerAmbiente(ambientes[0]);
  ajustar();
  let antes = 0, seguia = false;
  function cuadro(t: number) {
    // La cámara avanza según el tiempo, igual en equipos lentos o rápidos.
    const ms = t - antes;
    const paso = 1 - Math.pow(0.9, Math.min(ms, 50) / 16.7);
    antes = t;
    let viajando = false;
    if (destino) {
      viajando = true;
      camara.position.lerp(destino, paso);
      controles.target.lerp(objetivo, paso);
      if (camara.position.distanceTo(destino) < 0.01) {
        destino = undefined;
        limitar();
      }
    }
    const moviendo = controles.update() || viajando;
    // Al detenerse se dibuja una vez más, con todo el detalle.
    if (!moviendo && !sucio && !seguia) return;
    if (moviendo && seguia) medir(ms);
    sucio = false;
    seguia = moviendo;
    // El techo se esconde cuando taparía la parrilla empotrada (vistas desde arriba).
    const { techo } = actual.terreno;
    if (techo) {
      const { position: c } = camara;
      const alBorde = c.y * (1 - (c.z - techo.borde) / (c.z + 0.25));
      techo.objeto.visible = vista === 'panorama' || activo !== lugares.get(puestos[0].id)
        || (c.z > techo.borde && alBorde < techo.alto);
    }
    dibujar(!moviendo);
  }
  // Primero se preparan los materiales; mientras, se avisa.
  let turno = 0;
  function preparar(antes?: () => void) {
    const mio = ++turno;
    renderer.setAnimationLoop(null);
    contenedor.classList.add('preparando');
    const empezar = () => {
      if (mio !== turno) return;
      contenedor.classList.remove('preparando');
      sucio = true;
      renderer.setAnimationLoop(cuadro);
    };
    // La espera deja que el aviso alcance a verse.
    setTimeout(() => {
      if (mio !== turno) return;
      antes?.();
      acabado.preparar().then(empezar, empezar);
    }, 60);
  }
  preparar();

  return {
    // Imagen de lo que se está viendo, para la cotización.
    foto() {
      const lugar = camara.position.clone(), mira = controles.target.clone();
      // En la vista general, la foto se acerca a la parrilla elegida.
      const general = vista === 'panorama';
      if (general) {
        const e = encuadrar('perspectiva');
        camara.position.copy(e.desde);
        camara.lookAt(e.mira);
        camara.updateMatrixWorld();
        lugares.forEach((l) => (l.cartel.visible = false));
      }
      dibujar();
      const datos = renderer.domElement.toDataURL('image/jpeg', 0.85);
      if (general) {
        camara.position.copy(lugar);
        camara.lookAt(mira);
        lugares.forEach((l) => (l.cartel.visible = true));
        dibujar();
      }
      return { datos, proporcion: camara.aspect };
    },
    agregar(id: string, pieza: Pieza, [x, y, z]: Punto, giro = 0) {
      const modelo = crearModelo(pieza);
      // De milímetros (z arriba) a metros en pantalla (y arriba).
      modelo.position.set(x / 1000, z / 1000, -y / 1000);
      modelo.rotation.y = giro;
      lugares.get(id)!.grupo.add(modelo);
      sombrear();
      return modelo;
    },
    quitar(objeto: THREE.Object3D) {
      objeto.removeFromParent();
      sombrear();
    },
    marcar(id: string, i: number) {
      lugares.get(id)!.espacio = i;
      marcarActivo();
    },
    activar(id: string) {
      if (activo.puesto.id === id && iniciada && vista !== 'panorama') return;
      activo = lugares.get(id)!;
      marcarActivo();
      if (!conAmbiente) vestir();
      // Al abrir se ven las tres; después la cámara viaja a la elegida.
      if (iniciada) mover(vista === 'panorama' ? 'perspectiva' : vista);
      iniciada = true;
    },
    verDesde: (v: Vista) => mover(v),
    cambiarAmbiente(id: string) {
      preparar(() => ponerAmbiente(ambientes.find((a) => a.id === id)!));
    },
    mostrarAmbiente(si: boolean) {
      conAmbiente = si;
      vestir();
    },
    mostrarSoporte(si: boolean) {
      conSoporte = si;
      actual.terreno.soporte.visible = si;
      sombrear();
    },
    mostrarMedidas(si: boolean) {
      conMedidas = si;
      marcarActivo();
    },
  };
}
