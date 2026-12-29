// Panel y ventana de cotización: los mismos en el simulador y en "Mi patio".
export function ponerPanel(aside: HTMLElement) {
  aside.innerHTML = `
    <header><h1>Origen Quincho</h1><p id="detalle"></p></header>
    <div id="contenido">
      <div id="catalogo"></div>
      <footer>Modelo conceptual. Diseño y medidas referenciales.</footer>
    </div>
    <div id="total-barra">
      <button type="button" id="ver-total"><b id="total"></b><small id="cantidad"></small></button>
      <button type="button" id="siguiente">Siguiente</button>
      <button type="button" id="cotizar">Cotizar</button>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="pedido" aria-labelledby="pedido-titulo">
      <div class="ventana">
        <header>
          <div><h2 id="pedido-titulo">Tu cotización</h2><p id="pedido-modelo"></p></div>
          <button type="button" id="pedido-cerrar" aria-label="Cerrar">✕</button>
        </header>
        <div id="pedido-cuerpo">
          <img id="pedido-foto" alt="Así quedó tu parrilla" />
          <div class="resumen" id="pedido-lineas"></div>
        </div>
        <div class="acciones">
          <p class="total"><span>Total<small>Referencial · precios de ejemplo</small></span><b id="pedido-total"></b></p>
          <button type="button" class="principal" id="enviar">Enviar por WhatsApp</button>
          <button type="button" id="enviar-foto">Enviar foto</button>
          <div class="par">
            <button type="button" id="descargar">Descargar PDF</button>
            <button type="button" id="pedido-seguir">Seguir armando</button>
          </div>
          <p class="nota">Aún no pagas nada. Envía primero el pedido y después la foto, en el mismo chat.</p>
          <p class="nota" id="pedido-aviso" role="status"></p>
        </div>
      </div>
    </dialog>`);
}
