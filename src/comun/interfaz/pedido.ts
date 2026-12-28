import type { Cotizacion } from '../cotizador/cotizador';

interface Opciones {
  // Lo que se está armando ahora.
  cotizacion: () => Cotizacion;
  foto: () => string;
  siguiente: () => void;
  alEnviar: (c: Cotizacion) => void;
  alDescargar: (c: Cotizacion) => Promise<void>;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

// Barra siempre visible con el total, y ventana para revisar y enviar el pedido.
export function crearPedido(o: Opciones) {
  const hoja = $<HTMLDialogElement>('pedido');
  const aviso = $('pedido-aviso');

  function abrir() {
    const c = o.cotizacion();
    $('pedido-modelo').textContent = c.modelo;
    $<HTMLImageElement>('pedido-foto').src = o.foto();
    $('pedido-lineas').replaceChildren(...c.lineas.map((l) => {
      const fila = document.createElement('p');
      const nombre = document.createElement('span');
      const detalle = document.createElement('small');
      const valor = document.createElement('b');
      nombre.textContent = l.nombre;
      detalle.textContent = l.detalle;
      valor.textContent = l.valor;
      nombre.append(detalle);
      fila.append(nombre, valor);
      return fila;
    }));
    $('pedido-total').textContent = c.total;
    aviso.textContent = '';
    hoja.showModal();
    $('pedido-cuerpo').scrollTop = 0;
  }

  for (const id of ['ver-total', 'cotizar']) $(id).addEventListener('click', abrir);
  $('siguiente').addEventListener('click', o.siguiente);
  for (const id of ['pedido-cerrar', 'pedido-seguir']) $(id).addEventListener('click', () => hoja.close());
  // Tocar fuera de la ventana también la cierra.
  hoja.addEventListener('click', (e) => e.target === hoja && hoja.close());
  $('enviar').addEventListener('click', () => o.alEnviar(o.cotizacion()));
  $('descargar').addEventListener('click', () => {
    aviso.textContent = 'Preparando el PDF…';
    o.alDescargar(o.cotizacion()).then(
      () => (aviso.textContent = 'PDF descargado. Puedes adjuntarlo en WhatsApp.'),
      (error) => {
        console.error(error);
        aviso.textContent = 'No se pudo crear el PDF. Intenta de nuevo.';
      },
    );
  });

  return (hayMas: boolean) => {
    const { total, lineas } = o.cotizacion();
    $('total').textContent = total;
    $('cantidad').textContent = lineas.length === 1 ? '1 pieza · ver detalle' : `${lineas.length} piezas · ver detalle`;
    $('siguiente').hidden = !hayMas;
  };
}
