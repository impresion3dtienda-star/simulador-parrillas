import './estilos.css';
import { crearEscena } from './comun/escena/escena';
import { crearBarraVista, crearSelector } from './comun/interfaz/panel';
import { crearConfigurador } from './configurador';
import { modelos } from './productos/parrilla/modelos';
import { ambientes } from './productos/parrilla/escenarios/ambientes';

const $ = (id: string) => document.getElementById(id)!;
const estado = $('estado');
const AYUDA = 'Arrastra para girar · rueda o pellizco para acercar · toca una parrilla o el fogón';

try {
  // Al volver desde "Mi patio" se abre el ambiente que se tocó allá.
  const pedido = new URLSearchParams(location.search).get('ambiente');
  const primero = ambientes.find((a) => a.id === pedido) ?? ambientes[0];
  let marcarVista: ReturnType<typeof crearBarraVista> | undefined;
  let armador: ReturnType<typeof crearConfigurador> | undefined;
  const deNoche = sessionStorage.getItem('noche') === 'si';
  const escena = crearEscena($('vista'), modelos, ambientes, primero, deNoche, (id, espacio) => {
    armador?.activar(id);
    if (espacio !== undefined) armador?.elegirEspacio(id, espacio);
  }, (vista) => marcarVista?.(vista));
  armador = crearConfigurador(document.querySelector('aside')!, escena, (t) => (estado.textContent = t), AYUDA);

  marcarVista = crearBarraVista($('barra'), escena.verDesde, escena.mostrarMedidas);
  crearSelector($('ambientes'), ambientes, escena.cambiarAmbiente, primero.id);

  // Tercer escenario: el lugar de la persona, con su cámara. Es otra página, para no cargar
  // a la vez el terreno 3D y la cámara: en teléfonos no alcanza la memoria.
  const patio = document.createElement('button');
  patio.type = 'button';
  patio.id = 'mi-patio';
  patio.textContent = 'Mi patio';
  patio.addEventListener('click', () => {
    escena.cerrar();
    location.href = 'prueba-patio/';
  });
  // Día o noche, en el ambiente que se esté viendo.
  const noche = document.createElement('button');
  noche.type = 'button';
  noche.id = 'noche';
  noche.textContent = 'Noche';
  noche.setAttribute('aria-pressed', String(deNoche));
  noche.addEventListener('click', () => {
    const si = noche.getAttribute('aria-pressed') !== 'true';
    noche.setAttribute('aria-pressed', String(si));
    sessionStorage.setItem('noche', si ? 'si' : 'no');
    escena.cambiarNoche(si);
  });
  $('ambientes').append(patio, document.createElement('i'), noche);
  addEventListener('pageshow', (e) => e.persisted && location.reload());
} catch (error) {
  console.error(error);
  estado.textContent = 'No se pudieron cargar las piezas';
}
