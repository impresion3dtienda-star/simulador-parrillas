import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Pieza, Punto } from '../pieza';
import { crearModelo } from './modelos';
import { crearDiametro, crearMedidas, rotulo } from './ambiente';
import { crearAcabado } from './acabado';
import { crearCielo } from './cielo';
import { encender, NOCHE } from './noche';
import { alCambiarTexturas, esTelefono } from './superficies';
import type { Terreno } from './obra';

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
  // Parrilla centrada en su lugar: ancho y fondo de cada módulo. Su altura va en los espacios.
  casete?: [number, number];
  // Fogón: se elige entero, y su altura (metros) cambia con cada modelo.
  fogon?: boolean;
  alto?: number;
  fuego?: number;
  // Se puede dar la vuelta completa alrededor.
  libre?: boolean;
  bajoTecho?: boolean;
}

export interface Ambiente { id: string; nombre: string; crear: () => Terreno }

export function crearEscena(
  contenedor: HTMLElement,
  puestos: Puesto[],
  ambientes: Ambiente[],
  primero: Ambiente,
  noche: boolean,
  alTocar: (id: string, espacio?: number) => void,
  alCambiarVista: (v: Vista) => void,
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

  // Cada ambiente se arma la primera vez que se elige y queda guardado.
  const terrenos = new Map<string, Terreno>();
  const armados = new Map<string, { terreno: Terreno; luz: typeof NOCHE; domo: THREE.Object3D; reflejos: THREE.Texture; niebla: THREE.Fog }>();
  function armar({ id, crear }: Ambiente) {
    const clave = id + (noche ? '-noche' : '');
    let a = armados.get(clave);
    if (a) return a;
    let terreno = terrenos.get(id);
    if (!terreno) {
      terrenos.set(id, (terreno = crear()));
      escena.add(terreno.grupo);
    }
    const luz = noche ? NOCHE : terreno;
    const domo = crearCielo(luz.cielo, new THREE.Vector3(...luz.sol.desde));
    const soloCielo = new THREE.Scene();
    soloCielo.add(domo);
    const reflejos = pmrem.fromScene(soloCielo, 0.01, 0.1, 100).texture;
    terreno.grupo.add(domo);
    const bruma = new THREE.Color(luz.cielo.horizonte).multiplyScalar(luz.cielo.fuerza * 0.95);
    armados.set(clave, (a = { terreno, luz, domo, reflejos, niebla: new THREE.Fog(bruma, 34, 95) }));
    return a;
  }
  const centroPatio = new THREE.Vector3(0.4, -0.5, 2);
  let actual = armar(primero);
  let conSoporte = true;

  let elegido = primero;
  function ponerAmbiente(ambiente: Ambiente) {
    elegido = ambiente;
    actual.terreno.grupo.visible = actual.domo.visible = false;
    actual.terreno.soporte.removeFromParent();
    actual = armar(ambiente);
    const { terreno, luz, domo, reflejos } = actual;
    domo.visible = true;
    encender(terreno.grupo, noche, 3.4, 1.6);
    escena.environment = reflejos;
    escena.environmentIntensity = luz.ambiente;
    renderer.toneMappingExposure = luz.exposicion;
    for (const [l, d, lejos] of [[sol, luz.sol, 2.6], [contraluz, luz.contraluz, 1]] as const) {
      l.position.set(...d.desde).multiplyScalar(lejos).add(centroPatio);
      l.target.position.copy(centroPatio);
      escena.add(l.target);
      l.color.set(d.color);
      l.intensity = d.fuerza;
    }
    terreno.soporte.visible = conSoporte;
    lugares.get(puestos[0].id)!.grupo.add(terreno.soporte);
    for (const l of lugares.values()) encender(l.fuego, noche, 4, 2);
    terreno.grupo.visible = true;
    escena.fog = actual.niebla;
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
  const marcos = new Map<Puesto, THREE.BufferGeometry>();
  const marcoDe = (p: Puesto) => {
    if (!p.casete) return p.circular ? marcoSector : marcoRecto;
    if (!marcos.has(p)) marcos.set(p, new THREE.EdgesGeometry(new THREE.BoxGeometry(p.casete[0], 0.05, p.casete[1])));
    return marcos.get(p)!;
  };
  // Cada parrilla tiene su grupo, sus medidas y sus zonas para tocar.
  const toques: THREE.Mesh[] = [];
  const medir360 = (p: Puesto) => {
    const m = p.circular ? crearDiametro(p.superficie[0]) : crearMedidas(...p.superficie);
    // En los fogones la medida va a la altura del borde.
    if (p.fogon) m.position.set(0, Math.min(p.alto!, 0.96) - 0.905, p.circular ? 0 : p.superficie[1] / 2);
    if (p.casete) m.position.set(0, p.espacios[0][2] / 1000, p.superficie[1] / 2);
    m.visible = false;
    return m;
  };
  const lugares = new Map(puestos.map((puesto) => {
    const grupo = new THREE.Group();
    grupo.position.set(puesto.lugar[0], 0, puesto.lugar[1]);
    grupo.rotation.y = puesto.giro;
    const medidas = medir360(puesto);
    const centroZ = puesto.circular || puesto.fogon || puesto.casete ? 0 : -0.25;
    const fuego = new THREE.PointLight('#ff6a1f', puesto.circular ? 0.6 : 0.2, 1.8);
    fuego.position.set(0, puesto.fuego ?? (puesto.casete ? puesto.espacios[0][2] / 1000 - 0.04 : -0.06), centroZ);
    // Cartel con el nombre, para la vista general.
    const cartel = rotulo(puesto.nombre, 0, puesto.fogon ? puesto.alto! - 0.45 : 1.25, puesto.circular ? 0 : 0.2);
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
    puesto.espacios.forEach(([x, , z], i) => {
      if (puesto.fogon) return;
      if (puesto.casete) return tocable([puesto.casete[0], 0.05, puesto.casete[1]], x / 1000, z / 1000 + 0.02, 0, i);
      if (!puesto.circular) return tocable([0.3, 0.05, 0.5], x / 1000, 0.02, centroZ, i);
      const a = puesto.giros![i] + Math.PI / 4;
      tocable([0.24, 0.05, 0.24], 0.38 * Math.cos(a), 0.02, -0.38 * Math.sin(a), i);
    });
    // El cuerpo completo también sirve para elegir esa parrilla.
    tocable([puesto.superficie[0] + 0.1, 0.85 + (puesto.casete ? puesto.espacios[0][2] / 1000 : 0), puesto.superficie[1] + 0.1], 0, puesto.casete ? -0.53 : -0.46, centroZ);

    const lugar = { puesto, grupo, medidas, cartel, fuego, espacio: 0 };
    return [puesto.id, lugar] as [string, typeof lugar];
  }));
  let activo = lugares.get(puestos[0].id)!;
  let conMedidas = false;
  let iniciada = false;

  function marcarActivo() {
    const [x, , z] = activo.puesto.espacios[activo.espacio];
    const { circular, giros, fogon, casete } = activo.puesto;
    marco.visible = !fogon;
    marco.geometry = marcoDe(activo.puesto);
    marco.rotation.y = circular && giros ? giros[activo.espacio] : 0;
    marco.position.set(x / 1000, z / 1000 + 0.03, circular || casete ? 0 : -0.25);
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
      // Se aleja lo justo para que entren todas a lo ancho; el fogón está más cerca de la cámara.
      const mitad = Math.tan((camara.fov * Math.PI) / 360) * camara.aspect;
      const { direccion, mira: hacia } = actual.terreno.panorama ?? { direccion: [0.02, 0.33, 0.94], mira: [0.4, 0.45, 1.9] };
      const mira = new THREE.Vector3(...hacia);
      const lejos = Math.min(Math.max(6.7 / mitad + 1, 6.3 / mitad + 5.3, 12.5), 46);
      return { mira, desde: new THREE.Vector3(...direccion).normalize().multiplyScalar(lejos).add(mira) };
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
    if (v !== vista) alCambiarVista(v);
    vista = v;
    movida = false;
    const { mira, desde } = encuadrar(v);
    controles.minAzimuthAngle = -Infinity;
    controles.maxAzimuthAngle = Infinity;
    const lejos = desde.distanceTo(mira), extra = Math.max(0, lejos - 28);
    controles.maxDistance = Math.max(30, lejos);
    // Si la cámara se aleja mucho, la bruma se corre con ella.
    actual.niebla.near = 34 + extra;
    actual.niebla.far = 95 + extra;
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

  // Las etiquetas de medida ocupan siempre 26 píxeles de alto.
  function escalarCotas() {
    const alEtiqueta = (26 / (contenedor.clientHeight || 600)) * 2 * Math.tan((camara.fov * Math.PI) / 360);
    for (const l of lugares.values()) l.medidas.traverse((e) => {
      if (e instanceof THREE.Sprite) e.scale.multiplyScalar(alEtiqueta / e.scale.y);
    });
  }

  function ajustar() {
    const { clientWidth: ancho, clientHeight: alto } = contenedor;
    if (!ancho || !alto) return;
    renderer.setSize(ancho, alto);
    acabado.medida(ancho, alto);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    escalarCotas();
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
    const toque = rayo.intersectObjects(toques)[0];
    if (toque) alTocar(toque.object.userData.id, toque.object.userData.espacio);
  });

  marcarActivo();
  ponerAmbiente(primero);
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
      techo.objeto.visible = vista === 'panorama' || !activo.puesto.bajoTecho
        || (c.z > techo.borde && alBorde < techo.alto);
    }
    apartarCampana();
    dibujar(!moviendo);
  }
  // Mirando desde arriba, la campana de la parrilla elegida taparía la parrilla.
  function apartarCampana() {
    const { position: c } = camara;
    for (const l of lugares.values()) {
      const { x, z } = l.grupo.position;
      const encima = c.y > 1.3 * Math.hypot(c.x - x, c.z - z + 0.25);
      for (const o of l.grupo.children)
        if (o.userData.campana) o.visible = vista === 'panorama' || l !== activo || !encima;
    }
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
      // Si la cámara va en camino, la foto se toma desde donde llegará.
      const e = general ? encuadrar('perspectiva') : destino && { desde: destino, mira: objetivo };
      if (e) {
        camara.position.copy(e.desde);
        camara.lookAt(e.mira);
        camara.updateMatrixWorld();
      }
      if (general) lugares.forEach((l) => (l.cartel.visible = false));
      // Sin el marco de selección, y con más detalle si el equipo lo permite.
      const conMarco = marco.visible, normal = renderer.getPixelRatio();
      const fina = calidad === 2 ? Math.max(normal, Math.min(2.5, 1200 / contenedor.clientWidth)) : normal;
      const afinar = (d: number) => {
        if (fina === normal) return;
        renderer.setPixelRatio(d);
        acabado.densidad(d);
      };
      marco.visible = false;
      afinar(fina);
      dibujar();
      const datos = renderer.domElement.toDataURL('image/jpeg', 0.85);
      if (e) {
        camara.position.copy(lugar);
        camara.lookAt(mira);
        if (general) lugares.forEach((l) => (l.cartel.visible = true));
      }
      marco.visible = conMarco;
      afinar(normal);
      dibujar();
      return { datos, proporcion: camara.aspect };
    },
    agregar(id: string, pieza: Pieza, [x, y, z]: Punto, giro = 0) {
      const modelo = crearModelo(pieza);
      // De milímetros (z arriba) a metros en pantalla (y arriba).
      modelo.position.set(x / 1000, z / 1000, -y / 1000);
      modelo.rotation.y = giro;
      modelo.userData.campana = pieza.codigo === 'Q-006';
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
      // Al abrir se ven todas; después la cámara viaja a la elegida.
      if (iniciada) mover(vista === 'panorama' ? 'perspectiva' : vista);
      iniciada = true;
    },
    // El fogón cambió de modelo: nuevas medidas y encuadre.
    renovar(id: string, ficha: Pick<Puesto, 'superficie' | 'alto' | 'fuego' | 'circular' | 'retrato'>) {
      const l = lugares.get(id)!;
      Object.assign(l.puesto, ficha);
      l.medidas.removeFromParent();
      l.medidas = medir360(l.puesto);
      l.grupo.add(l.medidas);
      l.cartel.position.y = ficha.alto! - 0.45;
      l.fuego.position.y = ficha.fuego!;
      const viendo = activo === l && iniciada && vista !== 'panorama';
      escalarCotas();
      marcarActivo();
      if (viendo) mover(vista);
    },
    verDesde: (v: Vista) => mover(v),
    cambiarAmbiente(id: string) {
      preparar(() => {
        ponerAmbiente(ambientes.find((a) => a.id === id)!);
        if (vista === 'panorama' && !movida) mover(vista, true);
      });
    },
    cambiarNoche(si: boolean) {
      noche = si;
      preparar(() => {
        ponerAmbiente(elegido);
        if (!movida) mover(vista, true);
      });
    },
    // Devuelve la memoria antes de pasar a la cámara.
    cerrar() {
      turno++;
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
    },
    mostrarSoporte(si: boolean) {
      conSoporte = si;
      actual.terreno.soporte.visible = si;
      sombrear();
    },
    mostrarMedidas(si: boolean) {
      conMedidas = si;
      marcarActivo();
      // Desde lejos no se leen: la cámara se acerca a la parrilla elegida.
      if (si && vista === 'panorama') mover('perspectiva');
    },
  };
}
