import { pesos, type Cotizacion } from '../cotizador/cotizador';
import { crearBuscadorComuna } from './buscadorComuna';
import { crearTarjeta, enviarImagen } from '../cotizador/tarjeta';

interface Opciones {
  marca: string;
  abono: { enlace: string; monto: number };
  // Lo que se está armando ahora.
  cotizacion: () => Cotizacion;
  foto: () => string;
  siguiente: () => void;
  instalacion: () => { modelo: string; valor: number };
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

  const buscador = crearBuscadorComuna($<HTMLInputElement>('cliente-comuna'), $('comunas'));
  // Se recuerdan en este equipo para no escribirlos otra vez.
  const si = () => $<HTMLSelectElement>('cliente-instalacion').value === 'Sí';
  const empotrada = () => ['empotrada', 'bandeja'].includes(o.instalacion().modelo);
  const campos = ([
    ['nombre', 'Nombre', true], ['comuna', 'Comuna', true], ['instalacion', 'Necesita instalación', true],
    // Con instalación va a domicilio, así que no se pregunta cómo la recibe.
    ['entrega', 'Entrega', true, () => !si()], ['plazo', 'Para cuándo', true],
    ['medidas', 'Medidas del espacio', false, () => si() && empotrada()],
    ['base', 'Tiene base de ladrillo', false, empotrada],
    ['comentario', 'Comentario', false],
  ] as [string, string, boolean, (() => boolean)?][]).map(([id, titulo, obligatorio, aplica = () => true]) =>
    ({ id, titulo, obligatorio, aplica, caja: $<HTMLInputElement>(`cliente-${id}`) }));
  for (const { id, caja } of campos) {
    caja.value = localStorage.getItem(`cliente-${id}`) ?? '';
    caja.addEventListener('input', () => {
      localStorage.setItem(`cliente-${id}`, caja.value);
      caja.removeAttribute('aria-invalid');
      aviso.textContent = '';
    });
  }
  // Lo armado, más la instalación si la pidió.
  function conInstalacion(): Cotizacion {
    const c = o.cotizacion();
    if (!si()) return c;
    const { valor } = o.instalacion(), monto = c.monto + valor;
    const linea = { nombre: 'Instalación', detalle: 'Valor referencial', valor: pesos(valor) };
    return { ...c, lineas: [...c.lineas, linea], monto, total: pesos(monto) };
  }
  const conCliente = (): Cotizacion => ({
    ...conInstalacion(),
    cliente: campos.flatMap(({ titulo, aplica, caja }) =>
      (aplica() && caja.value.trim() ? [`${titulo}: ${caja.value.trim()}`] : [])),
  });

  // Sin estos datos no se envía: marca los que faltan y lleva al primero.
  function completos() {
    const faltan = campos.filter((c) => c.obligatorio && c.aplica() && (c.id === 'comuna' ? !buscador.valida() : !c.caja.value.trim()));
    for (const c of campos) c.caja.toggleAttribute('aria-invalid', faltan.includes(c));
    if (!faltan.length) return true;
    aviso.textContent = 'Completa los datos marcados en rojo para continuar.';
    faltan[0].caja.focus({ preventScroll: true });
    faltan[0].caja.scrollIntoView({ block: 'center' });
    return false;
  }

  let foto = '';
  function pintar() {
    for (const { aplica, caja } of campos) caja.parentElement!.hidden = !aplica();
    const c = conInstalacion();
    $('pedido-modelo').textContent = c.modelo;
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
    $('pedido-condiciones').replaceChildren(...(c.condiciones ?? []).map((texto) => {
      const punto = document.createElement('li');
      punto.textContent = texto;
      return punto;
    }));
    $('pedido-total').textContent = c.total;
  }
  // La instalación cambia las líneas, el total y la imagen.
  $('cliente-instalacion').addEventListener('change', pintar);

  function abrir() {
    foto = o.foto();
    $<HTMLImageElement>('pedido-foto').src = foto;
    pintar();
    aviso.textContent = '';
    hoja.showModal();
    $('pedido-cuerpo').scrollTop = 0;
  }

  for (const id of ['ver-total', 'cotizar']) $(id).addEventListener('click', abrir);
  $('siguiente').addEventListener('click', o.siguiente);
  for (const id of ['pedido-cerrar', 'pedido-seguir']) $(id).addEventListener('click', () => hoja.close());
  // Tocar fuera de la ventana también la cierra.
  hoja.addEventListener('click', (e) => e.target === hoja && hoja.close());
  $('enviar').addEventListener('click', () => completos() && o.alEnviar(conCliente()));
  // El enlace cobra un monto fijo; el pago se revisa en la cuenta de quien vende.
  const pagar = $<HTMLButtonElement>('pagar');
  pagar.hidden = !o.abono.enlace;
  if (o.abono.monto) pagar.textContent = `Pagar abono de ${pesos(o.abono.monto)}`;
  pagar.addEventListener('click', () => {
    if (!completos()) return;
    window.open(o.abono.enlace, '_blank', 'noopener');
    aviso.textContent = 'Después de pagar, envíanos el comprobante por WhatsApp.';
  });
  enviarFoto.addEventListener('click', async () => {
    if (!imagen) return;
    aviso.textContent = '';
    const hecho = await enviarImagen(imagen);
    if (hecho === 'descargada') aviso.textContent = 'Imagen descargada. Puedes adjuntarla en WhatsApp.';
  });
  $('descargar').addEventListener('click', () => {
    if (!completos()) return;
    aviso.textContent = 'Preparando el PDF…';
    o.alDescargar(conCliente()).then(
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
