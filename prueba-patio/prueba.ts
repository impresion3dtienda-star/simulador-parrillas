import '../src/estilos.css';
import './prueba.css';
import { crearConfigurador } from '../src/configurador';
import { crearSelector } from '../src/comun/interfaz/panel';
import { ambientes } from '../src/productos/parrilla/escenarios/ambientes';
import { pasoInterrumpido } from './borrador';
import { abrirCamara } from './camara';
import { leerFoto } from './foto';
import { crearArmado } from './armado';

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

// El mismo panel del simulador, con lo que ya se había armado allá.
const armado = crearArmado();
let camara: Awaited<ReturnType<typeof abrirCamara>> | undefined;
crearConfigurador(document.querySelector('aside')!, {
  ...armado.escenario,
  foto: () => camara!.foto(),
}, undefined, undefined, 'bandeja');
// Lo elegido en el simulador, con su dibujo cuando ya está listo.
function pintarElegida() {
  const [nombre, ...medidas] = $('detalle').textContent!.split(' · ');
  $('elegida').textContent = nombre;
  $('elegida-medidas').textContent = medidas.join(' · ');
  const dibujo = document.querySelector<HTMLImageElement>('.producto[aria-pressed="true"] img')?.getAttribute('src');
  const miniatura = $('miniatura') as HTMLImageElement;
  miniatura.hidden = !dibujo;
  if (dibujo) miniatura.src = dibujo;
}
pintarElegida();
new MutationObserver(pintarElegida).observe(document.querySelector('aside')!, { subtree: true, attributeFilter: ['src', 'aria-pressed'] });
crearSelector($('ambientes'), [...ambientes, { id: 'patio', nombre: 'Mi patio' }],
  (id) => { location.href = `../?ambiente=${id}`; }, 'patio');
addEventListener('pageshow', (e) => e.persisted && location.reload());

const estatura = $('estatura') as HTMLSelectElement;
const anterior = localStorage.getItem('estatura');
if (anterior) estatura.value = anterior;
if (!estatura.value) estatura.value = '1.7';

$('ver').addEventListener('click', async () => {
  if (!esIphone && !esAndroid) {
    const enlace = document.createElement('a');
    enlace.href = `https://wa.me/?text=${encodeURIComponent(new URL('../', location.href).href)}`;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.textContent = 'Enviarme el enlace por WhatsApp';
    return $('aviso').replaceChildren('La cámara funciona desde el teléfono: abre el simulador ahí y toca Mi patio. En este computador puedes usar una foto. ', enlace);
  }
  $('aviso').textContent = '';
  localStorage.setItem('estatura', estatura.value);
  const boton = $('ver') as HTMLButtonElement;
  boton.disabled = true;
  try {
    camara = await abrirCamara(armado, Number(estatura.value), pintarElegida);
  } catch (error) {
    console.error(error);
    $('aviso').textContent = 'Falta el permiso de cámara o de movimiento. Recarga la página, toca el botón y elige Permitir.';
  }
  boton.disabled = false;
});
// Con una foto no se necesita estar en el lugar, ni teléfono.
const archivo = $('archivo') as HTMLInputElement, usarFoto = $('usar-foto') as HTMLButtonElement;
usarFoto.addEventListener('click', () => archivo.click());
archivo.addEventListener('change', async () => {
  const elegido = archivo.files?.[0];
  archivo.value = '';
  if (!elegido) return;
  $('aviso').textContent = '';
  usarFoto.disabled = true;
  usarFoto.textContent = 'Abriendo la foto…';
  try {
    const foto = await leerFoto(elegido);
    camara = await abrirCamara(armado, Number(estatura.value), pintarElegida, foto);
  } catch (error) {
    console.error(error);
    $('aviso').textContent = 'No se pudo abrir esa foto. Prueba con otra, ojalá en formato JPG.';
  }
  usarFoto.disabled = false;
  usarFoto.textContent = 'Usar una foto';
});
const avisarSinCamara = () => {
  if (location.hash === '#sin-camara')
    $('aviso').textContent = 'Este teléfono no tiene el visor para caminar alrededor. Usa Abrir la cámara.';
};
addEventListener('hashchange', avisarSinCamara);
avisarSinCamara();
// La vez anterior el teléfono cerró la página mientras se borraba algo.
const paso = pasoInterrumpido();
if (paso) $('aviso').textContent = `La vez pasada el teléfono cerró la página al quitar algo (paso: ${paso}). Puedes seguir sin usar esa opción.`;
