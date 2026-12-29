import type { Cotizacion } from '../cotizador/cotizador';
import { crearTarjeta, enviarImagen } from '../cotizador/tarjeta';

interface Opciones {
  marca: string;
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
  const aviso = $('pedido-aviso'), enviarFoto = $<HTMLButtonElement>('enviar-foto');
  // La imagen se prepara al abrir: iPhone solo deja compartir justo al tocar el botón.
  let imagen: File | undefined, vez = 0;
  function prepararImagen(c: Cotizacion, foto: string) {
    const mia = ++vez;
    imagen = undefined;
    enviarFoto.disabled = true;
    crearTarjeta(o.marca, c, foto).then((lista) => {
      if (mia !== vez) return;
      imagen = lista;
      enviarFoto.disabled = false;
    }, console.error);
  }

  function abrir() {
    const c = o.cotizacion();
    $('pedido-modelo').textContent = c.modelo;
    const foto = o.foto();
    $<HTMLImageElement>('pedido-foto').src = foto;
    prepararImagen(c, foto);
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
  enviarFoto.addEventListener('click', async () => {
    if (!imagen) return;
    aviso.textContent = '';
    const hecho = await enviarImagen(imagen);
    if (hecho === 'descargada') aviso.textContent = 'Imagen descargada. Puedes adjuntarla en WhatsApp.';
  });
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
