// Cámara propia: el video de fondo y la parrilla encima, apoyada en el piso.
// Usa la inclinación del teléfono y su altura para calcular dónde está el piso. El tamaño nunca cambia.
import * as THREE from 'three';
import { crearBorrador } from './borrador';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Ángulo del lado largo del video en un lente normal (1x), en grados. Varía un poco según el teléfono.
const ANGULO_VIDEO = 67;
const CERCA = 1, LEJOS = 8;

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

export async function abrirCamara(parrilla: THREE.Object3D, estatura: number) {
  // El permiso de movimiento se pide primero: iPhone lo exige justo al tocar el botón.
  const Movimiento = window.DeviceOrientationEvent as unknown as ConPermiso | undefined;
  if (!Movimiento) throw new Error('movimiento');
  if (Movimiento.requestPermission && (await Movimiento.requestPermission()) !== 'granted') throw new Error('movimiento');
  const flujo = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  });

  const caja = $('camara'), video = $<HTMLVideoElement>('video'), lienzo = $('lienzo');
  const fin = new AbortController();
  const oir = (e: EventTarget, tipo: string, f: (ev: never) => void) =>
    e.addEventListener(tipo, f as EventListener, { signal: fin.signal, passive: false });
  caja.hidden = false;
  document.body.classList.add('con-camara');
  video.srcObject = flujo;
  await video.play().catch(() => {});

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  lienzo.replaceChildren(renderer.domElement);

  const escena = new THREE.Scene();
  escena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.75;
  const camara = new THREE.PerspectiveCamera(60, 1, 0.1, 40);
  // Se sostiene más o menos a la altura del pecho.
  camara.position.set(0, estatura - 0.3, 0);

  const producto = new THREE.Group();
  const cuerpo = parrilla.clone();
  cuerpo.traverse((o) => { o.castShadow = true; });
  const medida = new THREE.Box3().setFromObject(cuerpo).getSize(new THREE.Vector3());
  const huella = crearHuella(medida.x, medida.z);
  const sol = new THREE.DirectionalLight('#fff4e2', 1.6);
  sol.position.set(0.8, 3, 1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.radius = 6;
  Object.assign(sol.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, far: 6 });
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.ShadowMaterial({ opacity: 0.6 }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.receiveShadow = true;
  producto.add(cuerpo, huella, sol, sol.target, sombra);
  producto.visible = false;
  escena.add(producto);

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
    const { clientWidth: w, clientHeight: h } = caja;
    const vw = video.videoWidth || 1080, vh = video.videoHeight || 1920;
    // Mismo recorte que hace el video al llenar la pantalla.
    const foco = (Math.max(vw, vh) / 2 / Math.tan(THREE.MathUtils.degToRad(ANGULO_VIDEO / 2))) * Math.max(w / vw, h / vh);
    camara.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / foco));
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  medir();
  oir(window, 'resize', medir);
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
    return p.multiplyScalar(THREE.MathUtils.clamp(d, CERCA, LEJOS) / d);
  }

  let puesta = false;
  const indicar = (t: string) => { if ($('guia').textContent !== t) $('guia').textContent = t; };
  function poner(si: boolean) {
    puesta = si;
    caja.classList.toggle('puesta', si);
    indicar(si ? 'Arrástrala con el dedo o usa los botones.' + (congelada ? '' : ' Gira en el mismo lugar, sin caminar.') : 'Apunta al piso donde la quieres');
  }
  poner(false);

  // La parrilla toma la luz del lugar: se mira el brillo del video de vez en cuando.
  const muestra = document.createElement('canvas');
  muestra.width = muestra.height = 16;
  const pincel = muestra.getContext('2d', { willReadFrequently: true })!;
  let turno = 0, luz = 0.7;
  function mirarLuz() {
    if (turno++ % 30 || !video.videoWidth) return;
    pincel.drawImage(video, 0, 0, 16, 16);
    const { data } = pincel.getImageData(0, 0, 16, 16);
    let suma = 0;
    // Solo la mitad de abajo: el cielo engaña.
    for (let i = data.length / 2; i < data.length; i += 4) suma += data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
    luz = THREE.MathUtils.clamp(0.32 + (suma / 128 / 255) * 1.3, 0.35, 1.15);
  }

  const destino = new THREE.Vector3();
  function cuadro() {
    mirarLuz();
    renderer.toneMappingExposure += (luz - renderer.toneMappingExposure) * 0.08;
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
    renderer.render(escena, camara);
  }
  renderer.setAnimationLoop(cuadro);

  // Arrastrar sobre el piso con un dedo. Con dos no pasa nada: el tamaño está bloqueado.
  let dedo: number | undefined;
  const agarre = new THREE.Vector3();
  const lugar = (e: PointerEvent) => enPiso((e.offsetX / caja.clientWidth) * 2 - 1, 1 - (e.offsetY / caja.clientHeight) * 2);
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
    if (nuevo) producto.position.copy(nuevo);
  });
  for (const t of ['pointerup', 'pointercancel']) oir(renderer.domElement, t, (e: PointerEvent) => {
    if (e.pointerId === dedo) dedo = undefined;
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
  };
  let repetir = 0;
  const soltar = () => clearInterval(repetir);
  for (const [id, accion] of Object.entries(acciones)) {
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
  oir($('mover'), 'click', () => { soltarImagen(); poner(false); });

  // Quitar lo que ya hay en el lugar: se trabaja sobre la imagen congelada.
  // Primero se pinta; después se ve el resultado y se corrigen las líneas de pared y piso.
  const listo = $<HTMLButtonElement>('borrar-listo'), cancelar = $<HTMLButtonElement>('borrar-no'), dos = $<HTMLButtonElement>('borrar-lineas');
  let revisando = false, estabaCongelada = false;
  const borrador = crearBorrador(caja, $<HTMLCanvasElement>('fondo'), $<HTMLCanvasElement>('trazo'), fin.signal,
    (hay) => { listo.disabled = !hay; }, () => void rehacer());
  function soltarImagen() {
    congelada = false;
    caja.classList.remove('congelada');
  }
  function pintar(si: boolean) {
    borrando = si;
    revisando = false;
    caja.classList.toggle('borrando', si);
    caja.classList.remove('revisando');
    listo.textContent = 'Borrar';
    producto.visible = !si;
    if (si) indicar('Pinta con el dedo lo que quieres quitar, o enciérralo en un círculo');
  }
  soltarImagen();
  pintar(false);
  const empezar = () => {
    if (!video.videoWidth || !hayMovimiento) return;
    estabaCongelada = congelada;
    if (!congelada) {
      camara.quaternion.copy(apunta);
      borrador.congelar(video);
      congelada = true;
      caja.classList.add('congelada');
    }
    borrador.limpiar();
    pintar(true);
  };
  async function rehacer() {
    listo.disabled = cancelar.disabled = dos.disabled = true;
    indicar('Borrando…');
    try {
      await borrador.borrar();
      if (fin.signal.aborted) return;
      dos.textContent = borrador.cuantas() > 1 ? 'Usar una sola línea' : 'Agregar otra línea';
      indicar(borrador.cuantas() > 1
        ? 'Mueve las líneas: la de arriba, donde termina la pared; la de abajo, donde cambia el piso'
        : 'Mueve la línea hasta donde termina la pared');
      listo.disabled = false;
    } catch (error) {
      if (fin.signal.aborted) return;
      console.error(error);
      indicar('No se pudo borrar. Toca Cancelar y prueba de nuevo.');
    }
    cancelar.disabled = dos.disabled = false;
  }
  oir($('borrar'), 'click', empezar);
  oir($('borrar-mas'), 'click', empezar);
  oir(dos, 'click', () => {
    borrador.cambiarLineas();
    void rehacer();
  });
  oir(cancelar, 'click', () => {
    borrador.deshacer();
    if (!estabaCongelada) soltarImagen();
    pintar(false);
    poner(puesta);
  });
  oir(listo, 'click', () => {
    if (!revisando) {
      revisando = true;
      caja.classList.add('revisando');
      listo.textContent = 'Listo';
      borrador.preparar();
      return void rehacer();
    }
    // La parrilla nueva queda donde estaba lo borrado.
    const base = borrador.lugar(), p = base && !puesta && enPiso(base.x * 2 - 1, 1 - base.y * 2);
    if (p) {
      const nuevo = acercar(p.multiplyScalar(1 + medida.z / 2 / Math.hypot(p.x, p.z)));
      if (nuevo) producto.position.copy(nuevo);
      producto.rotation.y = Math.atan2(-producto.position.x, -producto.position.z);
    }
    pintar(false);
    poner(true);
  });
  oir($('foto'), 'click', async () => {
    const dibujo = document.createElement('canvas');
    dibujo.width = renderer.domElement.width;
    dibujo.height = renderer.domElement.height;
    const c = dibujo.getContext('2d')!;
    const { width: w, height: h } = dibujo, vw = video.videoWidth, vh = video.videoHeight;
    const e = Math.max(w / vw, h / vh);
    if (congelada) c.drawImage($<HTMLCanvasElement>('fondo'), 0, 0, w, h);
    else c.drawImage(video, (w - vw * e) / 2, (h - vh * e) / 2, vw * e, vh * e);
    renderer.render(escena, camara);
    c.drawImage(renderer.domElement, 0, 0);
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
    fin.abort();
    renderer.setAnimationLoop(null);
    for (const pista of flujo.getTracks()) pista.stop();
    video.srcObject = null;
    renderer.dispose();
    renderer.forceContextLoss();
    lienzo.replaceChildren();
    caja.hidden = true;
    document.body.classList.remove('con-camara');
  }
  oir($('cerrar'), 'click', cerrar);
}
