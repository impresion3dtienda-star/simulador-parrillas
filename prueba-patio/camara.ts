// Cámara propia: el video de fondo y la parrilla encima, apoyada en el piso.
// Usa la inclinación del teléfono y su altura para calcular dónde está el piso. El tamaño nunca cambia.
// También sirve con una foto propia: como no se sabe desde dónde se tomó, el piso y el tamaño se ajustan a mano.
import * as THREE from 'three';
import type { Armado } from './armado';
import { crearBorrador } from './borrador';
import type { FotoPropia } from './foto';
import { crearFuego } from './fuego';
import { crearEntorno, crearLuces } from './luz';

// Ángulo del lado largo del video en un lente normal (1x), en grados. Varía un poco según el teléfono.
const ANGULO_VIDEO = 67;
const CERCA = 1, LEJOS = 8, LEJOS_FOTO = 16;
// Con foto: cuánto mira hacia abajo la cámara (grados) y a qué altura se tomó (metros), para partir.
const PISO_FOTO = 12, ALTURA_FOTO = 1.45;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
type ConPermiso = { requestPermission?: () => Promise<string> };

// Letrero plano sobre el piso con una medida.
function letrero(texto: string) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 72;
  const x = c.getContext('2d')!;
  x.fillStyle = '#141518dd';
  x.beginPath();
  x.roundRect(0, 0, 256, 72, 20);
  x.fill();
  x.fillStyle = '#fff';
  x.font = '600 42px system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(texto, 128, 38);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false }));
  s.scale.set(0.32, 0.09, 1);
  s.renderOrder = 5;
  return s;
}

// Huella: lo que ocupa en el piso, en tamaño real.
function crearHuella(ancho: number, fondo: number) {
  const g = new THREE.Group();
  const naranja = new THREE.MeshBasicMaterial({ color: '#ff8a3d', toneMapped: false });
  const linea = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, d), naranja);
    m.position.set(x, 0.002, z);
    g.add(m);
  };
  for (const l of [-1, 1]) {
    linea(ancho + 0.02, 0.02, 0, (l * fondo) / 2);
    linea(0.02, fondo + 0.02, (l * ancho) / 2, 0);
  }
  const a = letrero(`${Math.round(ancho * 100)} cm`), f = letrero(`${Math.round(fondo * 100)} cm`);
  a.position.set(0, 0.02, fondo / 2 + 0.12);
  f.position.set(-ancho / 2 - 0.2, 0.02, 0);
  g.add(a, f);
  return g;
}

async function pedirVideo() {
  // El permiso de movimiento se pide primero: iPhone lo exige justo al tocar el botón.
  const Movimiento = window.DeviceOrientationEvent as unknown as ConPermiso | undefined;
  if (!Movimiento) throw new Error('movimiento');
  if (Movimiento.requestPermission && (await Movimiento.requestPermission()) !== 'granted') throw new Error('movimiento');
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  });
}

export async function abrirCamara(armado: Armado, estatura: number, alCerrar: () => void, foto?: FotoPropia) {
  const flujo = foto ? undefined : await pedirVideo();
  const caja = $('camara'), video = $<HTMLVideoElement>('video'), lienzo = $('lienzo');
  // Lo que ocupa la imagen: toda la pantalla con la cámara, o la foto completa.
  const area = $('escenario');
  const fin = new AbortController();
  const oir = (e: EventTarget, tipo: string, f: (ev: never) => void) =>
    e.addEventListener(tipo, f as EventListener, { signal: fin.signal, passive: false });
  caja.hidden = false;
  document.body.classList.add('con-camara');
  caja.classList.toggle('con-foto', !!foto);
  $('foto').textContent = foto ? 'Guardar imagen' : 'Sacar foto';
  if (flujo) {
    video.srcObject = flujo;
    await video.play().catch(() => {});
  }
  // Imagen de fondo sin la parrilla.
  const origen = () => foto
    ? { imagen: foto.imagen, ancho: foto.imagen.width, alto: foto.imagen.height }
    : { imagen: video, ancho: video.videoWidth, alto: video.videoHeight };
  const densidad = () => foto
    ? THREE.MathUtils.clamp(1500 / Math.max(area.clientWidth, area.clientHeight), 1, 3)
    : Math.min(devicePixelRatio, 2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  // Conserva los colores: la luz ya viene de la misma foto.
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  lienzo.replaceChildren(renderer.domElement);

  const escena = new THREE.Scene();
  const mirarEntorno = crearEntorno(renderer, escena);
  const camara = new THREE.PerspectiveCamera(60, 1, 0.1, 40);
  // Se sostiene más o menos a la altura del pecho.
  camara.position.set(0, estatura - 0.3, 0);

  const producto = new THREE.Group();
  const { cuerpo } = armado;
  const medida = new THREE.Vector3(), limites = new THREE.Box3();
  let huella = new THREE.Group();
  // Al cambiar piezas, cambia lo que ocupa en el piso.
  function actualizar() {
    luces.renovar();
    fuego.ubicar(armado.brasas());
    limites.copy(armado.medir());
    limites.getSize(medida);
    huella.removeFromParent();
    huella.traverse((o) => {
      const { geometry, material } = o as THREE.Mesh;
      geometry?.dispose();
      const m = material as THREE.SpriteMaterial | undefined;
      m?.map?.dispose();
      m?.dispose();
    });
    huella = crearHuella(medida.x, medida.z);
    huella.position.set((limites.min.x + limites.max.x) / 2, 0, (limites.min.z + limites.max.z) / 2);
    producto.add(huella);
    if (eligiendo) {
      if (armado.elegida() !== anterior) alejar();
      enfocar();
    }
    anterior = armado.elegida();
  }
  // Mientras se eligen piezas, el panel tapa parte de la pantalla.
  let eligiendo = false, soloParaElegir = false, anterior = armado.elegida();
  const luces = crearLuces(producto), fuego = crearFuego(producto);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.ShadowMaterial({ opacity: 0.9, fog: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.receiveShadow = true;
  // Sin este dato la sombra parte justo en la base de las patas, sin despegarse.
  sombra.geometry.deleteAttribute('normal');
  producto.add(cuerpo, sombra);
  producto.visible = false;
  escena.add(producto);
  actualizar();
  armado.oir(actualizar);

  // Hacia dónde apunta el teléfono.
  const apunta = new THREE.Quaternion(), angulos = new THREE.Euler();
  const acostado = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), giroPantalla = new THREE.Quaternion();
  const eje = new THREE.Vector3(0, 0, 1);
  let hayMovimiento = false, congelada = false, borrando = false;
  oir(window, 'deviceorientation', (e: DeviceOrientationEvent) => {
    if (e.beta === null || e.gamma === null) return;
    const r = THREE.MathUtils.degToRad;
    angulos.set(r(e.beta), r(e.alpha ?? 0), -r(e.gamma), 'YXZ');
    apunta.setFromEuler(angulos).multiply(acostado)
      .multiply(giroPantalla.setFromAxisAngle(eje, -r(screen.orientation?.angle ?? 0)));
    if (!hayMovimiento && !congelada) camara.quaternion.copy(apunta);
    hayMovimiento = true;
  });

  function medir() {
    if (foto) {
      // La foto se ve entera, algo más arriba del centro para dejar lugar a los botones.
      const { ancho, alto } = origen(), W = caja.clientWidth, H = caja.clientHeight, e = Math.min(W / ancho, H / alto);
      const w = Math.round(ancho * e), h = Math.round(alto * e);
      const y = Math.min((H - h) / 2, Math.max(60, (H - 300 - h) / 2 + 40));
      Object.assign(area.style, { inset: 'auto', width: `${w}px`, height: `${h}px`, left: `${Math.round((W - w) / 2)}px`, top: `${Math.round(y)}px` });
    }
    const { clientWidth: w, clientHeight: h } = area;
    const vw = origen().ancho || 1080, vh = origen().alto || 1920;
    // Mismo recorte que hace el video al llenar la pantalla.
    const lente = foto ? (Math.hypot(vw, vh) * foto.lente) / 43.27 : Math.max(vw, vh) / 2 / Math.tan(THREE.MathUtils.degToRad(ANGULO_VIDEO / 2));
    const foco = lente * Math.max(w / vw, h / vh);
    camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / foco));
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    renderer.setPixelRatio(densidad());
    renderer.setSize(w, h);
  }
  medir();
  oir(window, 'resize', () => {
    medir();
    enfocar();
  });
  oir(video, 'resize', medir);

  // Punto del piso que se ve en un lugar de la pantalla (-1 a 1).
  const rayo = new THREE.Raycaster(), piso = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function enPiso(x: number, y: number) {
    rayo.setFromCamera(new THREE.Vector2(x, y), camara);
    const p = rayo.ray.intersectPlane(piso, new THREE.Vector3());
    return p && acercar(p);
  }
  // Ni encima de la persona ni perdida en el horizonte.
  function acercar(p: THREE.Vector3) {
    const d = Math.hypot(p.x, p.z);
    if (d < 0.01) return null;
    return p.multiplyScalar(THREE.MathUtils.clamp(d, CERCA, foto ? LEJOS_FOTO : LEJOS) / d);
  }

  // Parte de la pantalla que deja libre el panel, y cómo mover la imagen para que la parrilla quede ahí.
  const panel = document.querySelector('aside')!;
  const vista = { x: 0, y: 0, escala: 1, ancho: 1, alto: 1 };
  // Dónde se ve la parrilla en la pantalla.
  function recuadro() {
    const w = area.clientWidth, h = area.clientHeight, r = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    camara.updateMatrixWorld();
    producto.updateMatrixWorld();
    const p = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      p.set(limites[i & 1 ? 'max' : 'min'].x, limites[i & 2 ? 'max' : 'min'].y, limites[i & 4 ? 'max' : 'min'].z);
      producto.localToWorld(p).project(camara);
      r.x0 = Math.min(r.x0, ((p.x + 1) * w) / 2);
      r.x1 = Math.max(r.x1, ((p.x + 1) * w) / 2);
      r.y0 = Math.min(r.y0, ((1 - p.y) * h) / 2);
      r.y1 = Math.max(r.y1, ((1 - p.y) * h) / 2);
    }
    return r;
  }
  // Si la parrilla nueva es más grande y no cabe, se pone más atrás. El tamaño no cambia.
  const elegido = new THREE.Vector3();
  function alejar() {
    // Siempre se parte de donde la persona la puso.
    producto.position.copy(elegido);
    for (let i = 0; i < 40; i++) {
      const { x0, x1, y0, y1 } = recuadro();
      const cabe = x0 > 0 && x1 < area.clientWidth && y0 > 0 && y1 < area.clientHeight;
      if (cabe || Math.hypot(producto.position.x, producto.position.z) > (foto ? 8 : 5)) return;
      producto.position.multiplyScalar(1.04);
    }
  }
  function enfocar() {
    const w = area.clientWidth, h = area.clientHeight;
    Object.assign(vista, { x: 0, y: 0, escala: 1, ancho: w, alto: h });
    if (eligiendo) {
      const r = panel.getBoundingClientRect();
      if (r.top > 1) vista.alto = r.top;
      else vista.ancho = r.left;
      const { x0, x1, y0, y1 } = recuadro();
      // Se deja lugar para los botones de arriba y los de escenario.
      const libre = vista.alto - 66 - 52;
      const s = vista.escala = THREE.MathUtils.clamp(Math.min((vista.ancho - 24) / (x1 - x0), libre / (y1 - y0)), 0.45, 2.2);
      const correr = (centro: number, a: number, total: number, hueco: number) =>
        total * s < hueco ? (hueco - total * s) / 2 : THREE.MathUtils.clamp(a - centro * s, hueco - total * s, 0);
      vista.x = correr((x0 + x1) / 2, vista.ancho / 2, w, vista.ancho);
      vista.y = correr((y0 + y1) / 2, 62 + libre / 2, h, vista.alto);
    }
    area.style.transform = eligiendo ? `translate(${vista.x - area.offsetLeft}px, ${vista.y - area.offsetTop}px) scale(${vista.escala})` : '';
  }

  let puesta = false, tocada = 0;
  // Solo con foto: si ya se arrastró, y cuándo se ajustó el piso.
  let movida = false, ajustada = -Infinity;
  const cuadricula = new THREE.GridHelper(6, 12, '#ff8a3d', '#ffffff');
  Object.assign(cuadricula.material, { transparent: true, opacity: 0.55, fog: false, toneMapped: false });
  cuadricula.position.y = 0.003;
  cuadricula.visible = false;
  producto.add(cuadricula);
  const indicar = (t: string) => { if ($('guia').textContent !== t) $('guia').textContent = t; };
  function poner(si: boolean) {
    puesta = si;
    tocada = performance.now();
    caja.classList.toggle('puesta', si);
    indicar(foto ? 'Arrastra la parrilla a su lugar y toca Siguiente. Si no calza, ajusta Piso y Tamaño.' : si ? 'Arrástrala con el dedo o usa los botones.' + (congelada ? '' : ' Gira en el mismo lugar, sin caminar.') : 'Apunta al piso donde la quieres');
  }
  poner(false);

  // La parrilla toma la luz del lugar: se vuelve a mirar cada pocos segundos, o al congelar la imagen.
  let turno = 0;
  const haciaSol = new THREE.Vector3(), derecho = new THREE.Quaternion();
  function mirarLuz(ya = false) {
    if (!origen().ancho || (!ya && (congelada || turno++ % 150))) return;
    const { media, tono } = mirarEntorno((c, w, h) => {
      if (congelada) return void c.drawImage($<HTMLCanvasElement>('fondo'), 0, 0, w, h);
      // El mismo recorte que se ve en pantalla.
      const e = Math.max(area.clientWidth / video.videoWidth, area.clientHeight / video.videoHeight);
      const sw = area.clientWidth / e, sh = area.clientHeight / e;
      c.drawImage(video, (video.videoWidth - sw) / 2, (video.videoHeight - sh) / 2, sw, sh, 0, 0, w, h);
    }, camara, luces.sol);
    fuego.ambientar(media, tono);
    giroVisto = NaN;
  }
  // El sol se queda en su lugar aunque la parrilla gire.
  let giroVisto = NaN;
  function orientarSol() {
    if (producto.rotation.y === giroVisto || !luces.sol.userData.hacia) return;
    giroVisto = producto.rotation.y;
    haciaSol.copy(luces.sol.userData.hacia).applyQuaternion(derecho.copy(producto.quaternion).invert());
    luces.sol.position.copy(haciaSol).multiplyScalar(4).add(luces.sol.target.position);
    luces.sol.shadow.needsUpdate = true;
  }

  const destino = new THREE.Vector3();
  function cuadro() {
    mirarLuz();
    if (!congelada) camara.quaternion.slerp(apunta, 0.35);
    camara.updateMatrixWorld();
    if (!puesta && !borrando) {
      const p = hayMovimiento ? enPiso(0, -0.15) : null;
      $<HTMLButtonElement>('poner').disabled = !p;
      if (!hayMovimiento) indicar('Mueve un poco el teléfono');
      else indicar(p ? 'Apunta al piso donde la quieres' : 'Baja el teléfono hacia el piso');
      if (p) {
        if (!producto.visible) producto.position.copy(p);
        destino.copy(p);
        producto.position.lerp(destino, 0.25);
        // Siempre de frente a la persona.
        producto.rotation.y = Math.atan2(-producto.position.x, -producto.position.z);
      }
      producto.visible = !!p;
    }
    // Mientras se borra no hay nada en 3D que mostrar: se deja el teléfono libre.
    orientarSol();
    luces.seguir();
    fuego.mover(performance.now());
    // Las medidas del piso se ven al ubicarla y se van solas, para que la imagen quede limpia.
    huella.visible = !eligiendo && (!puesta || performance.now() - tocada < 2500);
    cuadricula.visible = performance.now() - ajustada < 1500;
    if (!borrando) renderer.render(escena, camara);
  }
  renderer.setAnimationLoop(cuadro);

  // Arrastrar sobre el piso con un dedo. Con dos no pasa nada: el tamaño está bloqueado.
  let dedo: number | undefined;
  const agarre = new THREE.Vector3();
  const lugar = (e: PointerEvent) => enPiso((e.offsetX / area.clientWidth) * 2 - 1, 1 - (e.offsetY / area.clientHeight) * 2);
  oir(renderer.domElement, 'pointerdown', (e: PointerEvent) => {
    if (!puesta || dedo !== undefined) return;
    const p = lugar(e);
    if (!p) return;
    dedo = e.pointerId;
    renderer.domElement.setPointerCapture(dedo);
    agarre.copy(producto.position).sub(p);
  });
  oir(renderer.domElement, 'pointermove', (e: PointerEvent) => {
    if (e.pointerId !== dedo) return;
    const p = lugar(e);
    const nuevo = p && acercar(p.add(agarre));
    tocada = performance.now();
    if (nuevo) producto.position.copy(nuevo);
    movida = true;
  });
  for (const t of ['pointerup', 'pointercancel']) oir(renderer.domElement, t, (e: PointerEvent) => {
    if (e.pointerId !== dedo) return;
    dedo = undefined;
    // Con el panel abierto también se puede mover: la vista la sigue al soltarla.
    if (eligiendo) {
      elegido.copy(producto.position);
      enfocar();
    }
  });
  oir(document, 'gesturestart', (e: Event) => e.preventDefault());

  // Botones: un toque mueve poco; al mantener apretado, sigue.
  const adelante = new THREE.Vector3();
  function mover(dx: number, dz: number) {
    camara.getWorldDirection(adelante).setY(0).normalize();
    const p = producto.position.clone().addScaledVector(adelante, dz);
    p.x += -adelante.z * dx;
    p.z += adelante.x * dx;
    const nuevo = acercar(p);
    if (nuevo) producto.position.copy(nuevo);
  }
  const PASO = 0.05, GIRO = Math.PI / 36;
  const acciones: Record<string, () => void> = {
    izquierda: () => mover(-PASO, 0),
    derecha: () => mover(PASO, 0),
    lejos: () => mover(0, PASO),
    cerca: () => mover(0, -PASO),
    'giro-izq': () => { producto.rotation.y -= GIRO; },
    'giro-der': () => { producto.rotation.y += GIRO; },
    'armar-izq': () => { producto.rotation.y -= GIRO; },
    'armar-der': () => { producto.rotation.y += GIRO; },
  };
  let repetir = 0;
  const soltar = () => clearInterval(repetir);
  for (const [id, hacer] of Object.entries(acciones)) {
    const accion = () => {
      hacer();
      tocada = performance.now();
    };
    oir($(id), 'pointerdown', () => {
      soltar();
      accion();
      let espera = 3;
      repetir = window.setInterval(() => { if (espera-- <= 0) accion(); }, 110);
    });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) oir($(id), t, soltar);
    // Con teclado llega un clic sin dedo ni ratón.
    oir($(id), 'click', (e: MouseEvent) => { if (e.detail === 0) accion(); });
  }

  oir($('poner'), 'click', () => poner(true));
  oir($('mover'), 'click', () => {
    if (foto) return partir();
    soltarImagen();
    poner(false);
  });

  // Quitar lo que ya hay en el lugar: se trabaja sobre la imagen congelada.
  const listo = $<HTMLButtonElement>('borrar-listo'), cancelar = $<HTMLButtonElement>('borrar-no');
  let estabaCongelada = false, pintado = false;
  function alPintar(hay: boolean) {
    pintado = hay;
    // Sin nada pintado, el botón sirve para terminar, si ya se borró algo.
    const termina = !hay && !!borrador?.lugar();
    listo.textContent = termina ? 'Listo' : 'Borrar';
    listo.disabled = !hay && !termina;
  }
  let borrador: ReturnType<typeof crearBorrador> | undefined;
  borrador = crearBorrador(area, $<HTMLCanvasElement>('fondo'), $<HTMLCanvasElement>('trazo'), fin.signal, alPintar);
  function fijar() {
    const { imagen, ancho, alto } = origen();
    borrador!.congelar(imagen, ancho, alto, densidad());
  }
  function soltarImagen() {
    // La foto ya está quieta.
    if (foto) return;
    congelada = false;
    caja.classList.remove('congelada');
  }
  function pintar(si: boolean) {
    borrando = si;
    caja.classList.toggle('borrando', si);
    producto.visible = !si;
    if (si) renderer.render(escena, camara);
    else borrador?.soltar();
    if (si) indicar('Encierra con el dedo todo lo que quieres quitar, con sus patas y su sombra');
  }
  soltarImagen();
  pintar(false);

  // Con foto propia: el piso y el tamaño se ajustan a ojo, sin que la parrilla se mueva de su lugar en la imagen.
  const reglaPiso = $<HTMLInputElement>('regla-piso'), reglaPorte = $<HTMLInputElement>('regla-porte');
  const base = new THREE.Vector3();
  function inclinar() {
    camara.position.y = ALTURA_FOTO * 2.6 ** -Number(reglaPorte.value);
    camara.rotation.set(-THREE.MathUtils.degToRad(Number(reglaPiso.value)), 0, 0);
    camara.updateMatrixWorld();
  }
  function ajustar() {
    base.copy(producto.position).project(camara);
    inclinar();
    const p = enPiso(base.x, base.y);
    if (p) producto.position.copy(p);
    tocada = ajustada = performance.now();
  }
  function partir() {
    fijar();
    movida = false;
    reglaPiso.value = String(PISO_FOTO);
    reglaPorte.value = '0';
    inclinar();
    producto.position.copy(enPiso(0, -0.45) ?? new THREE.Vector3(0, 0, -3));
    // Un poco de lado se aprecia mejor.
    producto.rotation.y = 0.35;
    elegido.copy(producto.position);
    alejar();
    mirarLuz(true);
    poner(true);
  }
  // La imagen, muy desenfocada, para rellenar los costados.
  function rellenar() {
    const borroso = document.createElement('canvas');
    borroso.width = 12;
    borroso.height = 26;
    borroso.getContext('2d')!.drawImage($<HTMLCanvasElement>('fondo'), 0, 0, 12, 26);
    caja.style.backgroundImage = `url(${borroso.toDataURL()})`;
  }
  if (foto) {
    congelada = true;
    caja.classList.add('congelada');
    for (const r of [reglaPiso, reglaPorte]) {
      oir(r, 'input', ajustar);
      oir(r, 'change', () => mirarLuz(true));
    }
    partir();
    rellenar();
  }

  const empezar = () => {
    if (!foto && (!video.videoWidth || !hayMovimiento)) return;
    estabaCongelada = congelada;
    if (!congelada) {
      camara.quaternion.copy(apunta);
      fijar();
      congelada = true;
      mirarLuz(true);
      caja.classList.add('congelada');
    }
    borrador!.empezar();
    pintar(true);
    // Se va cargando mientras la persona pinta.
    borrador!.preparar().catch(() => {});
  };
  oir($('borrar'), 'click', empezar);
  oir($('borrar-mas'), 'click', empezar);
  oir(cancelar, 'click', () => {
    borrador!.deshacer();
    if (!estabaCongelada) soltarImagen();
    pintar(false);
    poner(puesta);
  });
  oir(listo, 'click', async () => {
    if (pintado) {
      listo.disabled = cancelar.disabled = true;
      try {
        await borrador!.borrar(indicar);
        indicar('¿Quedó algo? Enciérralo y borra de nuevo. Si está bien, toca Listo');
      } catch (error) {
        if (fin.signal.aborted) return;
        console.error(error);
        indicar('No se pudo borrar. Revisa tu conexión y toca Borrar de nuevo.');
        listo.disabled = false;
      }
      cancelar.disabled = false;
      return;
    }
    // La parrilla nueva queda donde estaba lo borrado.
    const hueco = borrador!.lugar(), p = hueco && (!puesta || (foto && !movida)) && enPiso(hueco.x * 2 - 1, 1 - hueco.y * 2);
    if (p) {
      const nuevo = acercar(p.multiplyScalar(1 + medida.z / 2 / Math.hypot(p.x, p.z)));
      if (nuevo) producto.position.copy(nuevo);
      producto.rotation.y = Math.atan2(-producto.position.x, -producto.position.z);
    }
    pintar(false);
    poner(true);
  });
  // Elegir parrilla y accesorios con el panel del simulador. La imagen queda quieta para poder mirar el panel.
  function elegir(si: boolean) {
    if (si && !congelada) {
      camara.quaternion.copy(apunta);
      fijar();
      congelada = soloParaElegir = true;
      mirarLuz(true);
      caja.classList.add('congelada');
    }
    if (!si && soloParaElegir) {
      soloParaElegir = false;
      soltarImagen();
    }
    // Si la imagen se achica, los costados se rellenan con la misma foto desenfocada.
    if (si) rellenar();
    else if (!foto) caja.style.backgroundImage = '';
    if (si) elegido.copy(producto.position);
    eligiendo = si;
    document.body.classList.toggle('eligiendo', si);
    enfocar();
    if (si) indicar('Elige parrilla y accesorios. También puedes arrastrarla para moverla.');
    else poner(true);
  }
  oir($('elegir'), 'click', () => {
    history.pushState({ patio: 'armar' }, '');
    elegir(true);
  });
  // "Atrás", en la pantalla o en el teléfono, vuelve un paso sin perder nada.
  history.pushState({ patio: 'ubicar' }, '');
  const atras = () => history.back();
  oir($('elegir-listo'), 'click', atras);
  oir($('cerrar'), 'click', atras);
  oir(window, 'popstate', () => {
    const cotizacion = $<HTMLDialogElement>('pedido');
    if (cotizacion.open || borrando) {
      history.pushState({ patio: eligiendo ? 'armar' : 'ubicar' }, '');
      if (cotizacion.open) cotizacion.close();
      // Si justo está borrando, el botón está apagado y se espera a que termine.
      else cancelar.click();
      return;
    }
    if (!eligiendo) return cerrar();
    elegir(false);
    if (armado.sinCampana()) indicar('La campana no se dibuja aquí porque va colgada del muro, pero sigue en tu cotización.');
  });

  // Fondo y parrilla en una sola imagen.
  function componer() {
    huella.visible = cuadricula.visible = false;
    const dibujo = document.createElement('canvas');
    dibujo.width = renderer.domElement.width;
    dibujo.height = renderer.domElement.height;
    const c = dibujo.getContext('2d')!;
    const { width: w, height: h } = dibujo, vw = origen().ancho, vh = origen().alto;
    const e = Math.max(w / vw, h / vh);
    if (congelada) c.drawImage($<HTMLCanvasElement>('fondo'), 0, 0, w, h);
    else c.drawImage(video, (w - vw * e) / 2, (h - vh * e) / 2, vw * e, vh * e);
    renderer.render(escena, camara);
    c.drawImage(renderer.domElement, 0, 0);
    return dibujo;
  }
  oir($('foto'), 'click', async () => {
    const dibujo = componer();
    const datos = await new Promise<Blob | null>((listo) => dibujo.toBlob(listo, 'image/jpeg', 0.9));
    if (!datos) return;
    const archivo = new File([datos], 'mi-parrilla.jpg', { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [archivo] })) return void navigator.share({ files: [archivo] }).catch(() => {});
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(datos);
    enlace.download = archivo.name;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
  });

  function cerrar() {
    soltar();
    if (eligiendo) elegir(false);
    armado.oir(() => {});
    fin.abort();
    renderer.setAnimationLoop(null);
    for (const pista of flujo?.getTracks() ?? []) pista.stop();
    video.srcObject = null;
    renderer.dispose();
    renderer.forceContextLoss();
    lienzo.replaceChildren();
    area.removeAttribute('style');
    caja.style.backgroundImage = '';
    caja.classList.remove('con-foto', 'congelada');
    caja.hidden = true;
    document.body.classList.remove('con-camara');
    alCerrar();
  }

  return {
    // Para la cotización: la parte de la imagen que se está viendo.
    foto() {
      const todo = componer(), d = todo.width / area.clientWidth, { escala } = vista;
      // Sin los costados de relleno.
      const ancho = Math.min(vista.ancho, area.clientWidth * escala), x = Math.min(0, vista.x);
      const alto = Math.min(vista.alto, area.clientHeight * escala), y = Math.min(0, vista.y);
      const recorte = document.createElement('canvas');
      recorte.width = Math.round(Math.min(ancho * 2, 1600));
      recorte.height = Math.round((recorte.width * alto) / ancho);
      const k = recorte.width / ancho, c = recorte.getContext('2d')!;
      c.drawImage(todo, x * k, y * k, (todo.width / d) * escala * k, (todo.height / d) * escala * k);
      return { datos: recorte.toDataURL('image/jpeg', 0.88), proporcion: ancho / alto };
    },
  };
}
