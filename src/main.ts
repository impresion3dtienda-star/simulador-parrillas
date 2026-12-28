import './estilos.css';
import { crearEscena } from './comun/escena/escena';
import { crearMiniaturas } from './comun/escena/miniaturas';
import { crearBarraVista, crearPanel, crearProductos, crearSelector } from './comun/interfaz/panel';
import { crearPedido } from './comun/interfaz/pedido';
import type { Pieza, Punto } from './comun/pieza';
import { contenidoEspacio } from './productos/parrilla/parrilla';
import { modelos, type Modelo } from './productos/parrilla/modelos';
import { retrato } from './productos/parrilla/retratos';
import { fichaFogon } from './productos/fogones/modeloFogon';
import { ambientes } from './productos/parrilla/escenarios/ambientes';
import { precios, whatsapp } from './productos/parrilla/precios';
import { mensajeWhatsapp, type Cotizacion } from './comun/cotizador/cotizador';

const $ = (id: string) => document.getElementById(id)!;
const estado = $('estado');
const AYUDA = 'Arrastra para girar · rueda o pellizco para acercar · toca una parrilla o el fogón';

// Todas comparten el terreno; cada una tiene su panel y recuerda su selección.
const paneles = new Map<string, { hoja: HTMLElement; panel: ReturnType<typeof crearPanel> }>();

// Paso abierto (0 producto, 1 parrillas, 2 accesorios) y producto elegido.
let paso = 0;
let elegido = modelos[0].id;
const productos = crearProductos(modelos.map((m) => {
  const [nombre, detalle] = m.detalle.split(' · ');
  return m.fogon
    ? { id: m.id, nombre: 'Fogón', detalle: `${m.opciones.length} modelos para elegir` }
    : { id: m.id, nombre, detalle };
}), activar);

let marcarVista: ReturnType<typeof crearBarraVista> | undefined;

const escena = crearEscena($('vista'), modelos, ambientes, (id, espacio) => {
  activar(id);
  if (espacio === undefined) return;
  paneles.get(id)?.panel.elegir(espacio);
  abrirPaso(1);
}, (vista) => marcarVista?.(vista));

function activar(id: string) {
  for (const [otro, { hoja }] of paneles) hoja.hidden = otro !== id;
  elegido = id;
  productos.marcar(id);
  paneles.get(id)!.panel.producto.append(productos.caja);
  mostrarPaso(paso);
  $('detalle').textContent = modelos.find((m) => m.id === id)!.detalle;
  escena.activar(id);
}

function mostrarPaso(n: number) {
  const { panel } = paneles.get(elegido)!;
  const nuevo = Math.min(n, panel.ultimo);
  if (nuevo !== paso) $('contenido').scrollTop = 0;
  paso = nuevo;
  panel.abrir(paso);
  actualizarTotal();
}

// Al armar, la cámara se acerca para que se note cada cambio.
function abrirPaso(n: number) {
  mostrarPaso(n);
  if (n > 0) escena.activar(elegido);
}

const cotizacion = (): Cotizacion => ({
  ...paneles.get(elegido)!.panel.cotizacion(),
  modelo: modelos.find((m) => m.id === elegido)!.detalle,
});

const pintarTotal = crearPedido({
  cotizacion,
  foto: () => escena.foto().datos,
  siguiente: () => abrirPaso(paso + 1),
  // Un enlace de WhatsApp solo lleva texto; el PDF va por su propio botón.
  alEnviar: (c) => void window.open(mensajeWhatsapp(whatsapp, c), '_blank', 'noopener'),
  async alDescargar(c) {
    const { crearPdf } = await generador;
    crearPdf('Origen Quincho · Cotización', c, escena.foto()).save('cotizacion-parrilla.pdf');
  },
});
const actualizarTotal = () => {
  const actual = paneles.get(elegido);
  if (actual) pintarTotal(paso < actual.panel.ultimo);
};

function avisarError(error: unknown) {
  console.error(error);
  estado.textContent = 'No se pudieron cargar las piezas';
}

// El generador de PDF se carga aparte para que la página abra rápido.
const generador = import('./comun/cotizador/pdf');

// Cada lugar (espacio o accesorio) recuerda lo dibujado.
const dibujado = new Map<string, ReturnType<typeof escena.agregar>[]>();

function dibujar(
  id: string, lugar: string, piezas: Pieza[], posicion: (p: Pieza) => Punto, giro = 0,
) {
  const clave = `${id}/${lugar}`;
  dibujado.get(clave)?.forEach(escena.quitar);
  dibujado.set(clave, piezas.map((p) => escena.agregar(id, p, posicion(p), giro)));
}

const posicionFija = (p: Pieza): Punto => (p.encaje.tipo === 'fija' ? p.encaje.posicion : [0, 0, 0]);

function preparar(modelo: Modelo) {
  const { id, base, opciones, accesorios, espacios, giros } = modelo;
  const hoja = document.createElement('div');
  $('catalogo').append(hoja);

  const seleccion = [...modelo.seleccion];
  const ponerEnEspacio = (i: number, pieza: Pieza | undefined) => {
    if (modelo.fogon && pieza) {
      const ficha = fichaFogon(pieza.codigo);
      modelo.detalle = ficha.detalle;
      if (!hoja.hidden) $('detalle').textContent = ficha.detalle;
      seleccion[i] = pieza;
      for (const p of accesorios) alternar(p, activos.has(p.codigo));
      escena.renovar(id, ficha);
    }
    dibujar(id, `espacio-${i}`, contenidoEspacio(pieza), () => espacios[i], giros?.[i]);
    estado.textContent = pieza?.incluye ? 'Incluye canaleta recolectora de grasa' : AYUDA;
  };
  const alternar = (pieza: Pieza, activo: boolean) => {
    if (pieza.codigo === 'Q-011') escena.mostrarSoporte(activo);
    // Solo se ven los accesorios del fogón elegido.
    const visible = activo && (!pieza.para || pieza.para === seleccion[0]?.codigo);
    dibujar(id, pieza.codigo, visible ? [pieza] : [], posicionFija);
  };

  const activos = new Set(
    accesorios.filter((p) => !modelo.ocultos.includes(p.codigo)).map((p) => p.codigo),
  );

  if (base) dibujar(id, base.codigo, [base], posicionFija);
  if (!modelo.fogon) accesorios.forEach((p) => alternar(p, activos.has(p.codigo)));
  seleccion.forEach((pieza, i) => ponerEnEspacio(i, pieza));

  const panel = crearPanel({
    contenedor: hoja,
    base,
    fogon: modelo.fogon,
    precios,
    alCambiar: () => id === elegido && actualizarTotal(),
    alAbrir: abrirPaso,
    contenido: contenidoEspacio,
    opciones,
    accesorios,
    seleccion,
    activos,
    alPoner: ponerEnEspacio,
    alAlternar: alternar,
    alElegirEspacio: (i) => escena.marcar(id, i),
  });
  paneles.set(id, { hoja, panel });
  return [...opciones, ...accesorios];
}

try {
  // Sin repetidas: las dos rectangulares comparten piezas.
  const todas = [...new Set(modelos.flatMap(preparar))];
  activar(modelos[0].id);

  marcarVista = crearBarraVista($('barra'), escena.verDesde, escena.mostrarMedidas);
  crearSelector($('ambientes'), ambientes, escena.cambiarAmbiente);

  estado.textContent = AYUDA;
  // Primero los productos, que es lo que se ve al abrir.
  const retratos = new Map(modelos.map((m) => [retrato(m), m.id]));
  crearMiniaturas([...retratos.keys(), ...todas], (pieza, url) => {
    const id = retratos.get(pieza);
    if (id) productos.ponerImagen(id, url);
    else paneles.forEach(({ panel }) => panel.ponerImagen(pieza, url));
  }).catch(avisarError);
} catch (error) {
  avisarError(error);
}
