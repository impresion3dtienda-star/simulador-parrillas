import type * as THREE from 'three';
import { crearMiniaturas } from './comun/escena/miniaturas';
import { crearPanel, crearProductos } from './comun/interfaz/panel';
import { crearPedido } from './comun/interfaz/pedido';
import { ponerPanel } from './comun/interfaz/plantilla';
import { crearTaller } from './comun/interfaz/taller';
import { fotos, taller } from './productos/parrilla/taller/datos';
import type { Pieza, Punto } from './comun/pieza';
import { contenidoEspacio } from './productos/parrilla/parrilla';
import { modelos, type Modelo } from './productos/parrilla/modelos';
import { retrato } from './productos/parrilla/retratos';
import { fichaFogon } from './productos/fogones/modeloFogon';
import { abono, condiciones, instalacion, precios, whatsapp } from './productos/parrilla/precios';
import { mensajeWhatsapp, type Cotizacion } from './comun/cotizador/cotizador';

const $ = (id: string) => document.getElementById(id)!;

// Donde se ve lo que se arma: el terreno 3D o la cámara.
export interface Escenario {
  agregar(id: string, pieza: Pieza, posicion: Punto, giro?: number): THREE.Object3D;
  quitar(objeto: THREE.Object3D): void;
  activar(id: string): void;
  marcar(id: string, espacio: number): void;
  renovar(id: string, ficha: ReturnType<typeof fichaFogon>): void;
  mostrarSoporte(si: boolean): void;
  foto(): { datos: string; proporcion: number };
}

// Lo armado se recuerda mientras la pestaña esté abierta, para pasar de un escenario a otro.
interface Guardado { elegido: string; modelos: Record<string, { piezas: (string | null)[]; accesorios: string[] }> }
const CLAVE = 'armado';
function leer(): Guardado | undefined {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') ?? undefined;
  } catch { return undefined; }
}

// Panel de productos, piezas y accesorios, con su cotización. Sirve para cualquier escenario.
export function crearConfigurador(aside: HTMLElement, escena: Escenario, avisar: (texto: string) => void = () => {}, ayuda = '', inicial = modelos[0].id) {
  ponerPanel(aside);
  crearTaller(aside.querySelector('header')!, { marca: 'Origen Quincho', whatsapp, fotos, ...taller });
  const recordado = leer();
  let armando = true;

  // Todas comparten el escenario; cada una tiene su panel y recuerda su selección.
  const paneles = new Map<string, { hoja: HTMLElement; panel: ReturnType<typeof crearPanel> }>();
  const puestos = new Map<string, { seleccion: (Pieza | undefined)[]; activos: Set<string> }>();
  function guardar() {
    if (armando) return;
    const datos: Guardado = { elegido, modelos: {} };
    for (const [id, { seleccion, activos }] of puestos)
      datos.modelos[id] = { piezas: seleccion.map((p) => p?.codigo ?? null), accesorios: [...activos] };
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch { /* navegación privada */ }
  }

  // Paso abierto (0 producto, 1 parrillas, 2 accesorios) y producto elegido.
  let paso = 0;
  let elegido = modelos.some((m) => m.id === recordado?.elegido) ? recordado!.elegido : inicial;
  const productos = crearProductos(modelos.map((m) => {
    const [nombre, detalle] = m.detalle.split(' · ');
    return m.fogon
      ? { id: m.id, nombre: 'Fogón', detalle: `${m.opciones.length} modelos para elegir` }
      : { id: m.id, nombre, detalle };
  }), activar);

  function activar(id: string) {
    for (const [otro, { hoja }] of paneles) hoja.hidden = otro !== id;
    elegido = id;
    productos.marcar(id);
    paneles.get(id)!.panel.producto.append(productos.caja);
    mostrarPaso(paso);
    $('detalle').textContent = modelos.find((m) => m.id === id)!.detalle;
    escena.activar(id);
    guardar();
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
    condiciones,
  });

  const pintarTotal = crearPedido({
    marca: 'Origen Quincho',
    abono,
    cotizacion,
    instalacion: () => ({ modelo: elegido, valor: instalacion[elegido] }),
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

    const previo = recordado?.modelos[id];
    const seleccion = modelo.seleccion.map((p, i) => {
      const codigo = previo?.piezas[i];
      return codigo === undefined ? p : opciones.find((o) => o.codigo === codigo);
    });
    if (modelo.fogon && !seleccion[0]) seleccion[0] = modelo.seleccion[0];
    const ponerEnEspacio = (i: number, pieza: Pieza | undefined) => {
      if (modelo.fogon && pieza) {
        const ficha = fichaFogon(pieza.codigo);
        modelo.detalle = ficha.detalle;
        if (id === elegido) $('detalle').textContent = ficha.detalle;
        seleccion[i] = pieza;
        for (const p of accesorios) alternar(p, activos.has(p.codigo));
        escena.renovar(id, ficha);
      }
      dibujar(id, `espacio-${i}`, contenidoEspacio(pieza), () => espacios[i], giros?.[i]);
      avisar(pieza?.incluye ? 'Incluye canaleta recolectora de grasa' : ayuda);
    };
    const alternar = (pieza: Pieza, activo: boolean) => {
      if (pieza.codigo === 'Q-011') escena.mostrarSoporte(activo);
      // Solo se ven los accesorios del fogón elegido.
      const visible = activo && (!pieza.para || pieza.para === seleccion[0]?.codigo);
      dibujar(id, pieza.codigo, visible ? [pieza] : [], posicionFija);
    };

    const activos = new Set(
      accesorios.filter((p) => (previo ? previo.accesorios.includes(p.codigo) : !modelo.ocultos.includes(p.codigo)))
        .map((p) => p.codigo),
    );
    puestos.set(id, { seleccion, activos });

    if (base) dibujar(id, base.codigo, [base], posicionFija);
    if (!modelo.fogon) accesorios.forEach((p) => alternar(p, activos.has(p.codigo)));
    seleccion.forEach((pieza, i) => ponerEnEspacio(i, pieza));

    const panel = crearPanel({
      contenedor: hoja,
      base,
      fogon: modelo.fogon,
      precios,
      alCambiar() {
        if (id === elegido) actualizarTotal();
        guardar();
      },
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

  // Sin repetidas: las dos rectangulares comparten piezas.
  const todas = [...new Set(modelos.flatMap(preparar))];
  activar(elegido);
  armando = false;
  avisar(ayuda);
  // Primero los productos, que es lo que se ve al abrir.
  const retratos = new Map(modelos.map((m) => [retrato(m), m.id]));
  crearMiniaturas([...retratos.keys(), ...todas], (pieza, url) => {
    const id = retratos.get(pieza);
    if (id) productos.ponerImagen(id, url);
    else paneles.forEach(({ panel }) => panel.ponerImagen(pieza, url));
  }).catch(console.error);

  return {
    activar,
    // Tocar un espacio en el escenario abre su lista de piezas.
    elegirEspacio(id: string, espacio: number) {
      paneles.get(id)?.panel.elegir(espacio);
      abrirPaso(1);
    },
  };
}
