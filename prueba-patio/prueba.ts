import './prueba.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { pasoInterrumpido } from './borrador';
import { abrirCamara } from './camara';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id: string) => document.getElementById(id)!;
const url = (archivo: string) => new URL(archivo, location.href).href;
const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const esAndroid = /Android/.test(navigator.userAgent);

// Visor de Apple: se abre con un enlace especial que lleva una imagen dentro.
function abrirIphone() {
  const enlace = document.createElement('a');
  enlace.rel = 'ar';
  // Tamaño fijo: no se puede agrandar ni achicar.
  enlace.href = `${url('bandeja.usdz')}#allowsContentScaling=0`;
  enlace.append(document.createElement('img'));
  enlace.style.display = 'none';
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
}

// Visor de Google. Si el teléfono no lo tiene, vuelve a esta página con un aviso.
function abrirAndroid() {
  const datos = new URLSearchParams({ file: url('bandeja.glb'), mode: 'ar_preferred', resizable: 'false', title: 'Empotrada con bandeja' });
  const vuelta = encodeURIComponent(`${location.origin}${location.pathname}#sin-camara`);
  location.href = `intent://arvr.google.com/scene-viewer/1.2?${datos.toString().replaceAll("+", "%20")}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${vuelta};end;`;
}

// El visor del teléfono deja caminar alrededor, pero no permite controles propios.
const sistema = $('sistema');
sistema.hidden = !esIphone && !esAndroid;
sistema.addEventListener('click', () => (esIphone ? abrirIphone() : abrirAndroid()));

let parrilla: THREE.Object3D | undefined;
$('ver').addEventListener('click', async () => {
  if (!esIphone && !esAndroid) {
    const enlace = document.createElement('a');
    enlace.href = `https://wa.me/?text=${encodeURIComponent(location.origin + location.pathname)}`;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.textContent = 'Enviarme el enlace por WhatsApp';
    return $('aviso').replaceChildren('Esto necesita la cámara del teléfono. Abre esta página ahí. ', enlace);
  }
  if (!parrilla) return void ($('aviso').textContent = 'La parrilla todavía se está cargando. Espera un momento.');
  $('aviso').textContent = '';
  const boton = $('ver') as HTMLButtonElement;
  boton.disabled = true;
  try {
    await abrirCamara(parrilla, Number(($('estatura') as HTMLSelectElement).value));
  } catch (error) {
    console.error(error);
    $('aviso').textContent = 'Falta el permiso de cámara o de movimiento. Recarga la página, toca el botón y elige Permitir.';
  }
  boton.disabled = false;
});
const avisarSinCamara = () => {
  if (location.hash === '#sin-camara')
    $('aviso').textContent = 'Este teléfono no puede mostrarla con la cámara. Puedes girarla aquí arriba con el dedo.';
};
addEventListener('hashchange', avisarSinCamara);
avisarSinCamara();
// La vez anterior el teléfono cerró la página mientras se borraba algo.
const paso = pasoInterrumpido();
if (paso) $('aviso').textContent = `La vez pasada el teléfono cerró la página al quitar algo (paso: ${paso}). Puedes seguir sin usar esa opción.`;

// Vista para girarla en la misma página.
const vista = $('vista');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const escena = new THREE.Scene();
escena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camara = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
const controles = new OrbitControls(camara, renderer.domElement);
controles.target.set(0, 0.55, 0);
controles.enablePan = false;
controles.minDistance = 1.5;
controles.maxDistance = 6;
controles.maxPolarAngle = 1.5;
const dibujar = () => renderer.render(escena, camara);
controles.addEventListener('change', dibujar);
vista.append(renderer.domElement);

let colocada = false;
new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = vista;
  renderer.setSize(w, h);
  camara.aspect = w / h;
  camara.updateProjectionMatrix();
  // En pantallas angostas se aleja para que quepa entera.
  if (!colocada) camara.position.set(0.5, 0.5, 1).normalize().multiplyScalar(Math.max(3, 3.6 / camara.aspect)).add(controles.target);
  colocada = true;
  controles.update();
  dibujar();
}).observe(vista);

new GLTFLoader().loadAsync('bandeja.glb').then(({ scene }) => {
  escena.add(scene);
  parrilla = scene;
  $('cargando').remove();
  dibujar();
}, (error) => {
  console.error(error);
  $('cargando').textContent = 'No se pudo cargar la parrilla. Recarga la página.';
});
