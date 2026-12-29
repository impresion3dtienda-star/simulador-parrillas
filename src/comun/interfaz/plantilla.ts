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
          <fieldset class="cliente">
            <legend>Tus datos</legend>
            <label>Nombre<input type="text" id="cliente-nombre" autocomplete="name" maxlength="60" /></label>
            <label class="buscador">Comuna<input type="text" id="cliente-comuna" role="combobox" aria-expanded="false" aria-controls="comunas" autocomplete="off" placeholder="Escribe para buscar" maxlength="40" /></label>
            <ul id="comunas" role="listbox" hidden></ul>
            <label>¿Necesitas instalación?<select id="cliente-instalacion"><option value="">Elige una opción</option><option>Sí</option><option>No</option></select></label>
            <label>¿Cómo la recibes?<select id="cliente-entrega"><option value="">Elige una opción</option><option>Despacho</option><option>Retiro</option></select></label>
            <label>¿Para cuándo la necesitas?<select id="cliente-plazo"><option value="">Elige una opción</option><option>Lo antes posible</option><option>Este mes</option><option>Solo estoy cotizando</option></select></label>
            <label>Medidas del espacio (opcional)<input type="text" id="cliente-medidas" maxlength="80" placeholder="Ancho × fondo × alto, en cm" /></label>
            <label>¿Ya tienes la base de ladrillo?<select id="cliente-base"><option value="">No lo sé</option><option>Sí</option><option>No</option></select></label>
            <label>Comentario (opcional)<textarea id="cliente-comentario" rows="2" maxlength="300"></textarea></label>
          </fieldset>
          <div class="resumen" id="pedido-lineas"></div>
          <ul class="condiciones" id="pedido-condiciones"></ul>
        </div>
        <div class="acciones">
          <p class="total"><span>Total<small>IVA incluido · precios de ejemplo</small></span><b id="pedido-total"></b></p>
          <button type="button" class="principal" id="enviar">Enviar por WhatsApp</button>
          <button type="button" id="enviar-foto">Enviar foto</button>
          <button type="button" id="pagar" hidden>Pagar abono</button>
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
