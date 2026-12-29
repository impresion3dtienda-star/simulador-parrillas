interface Taller {
  marca: string;
  whatsapp: string;
  presentacion: string;
  instagram: string;
  direccion: string;
  horario: string;
  fotos: string[];
}

const crear = <K extends keyof HTMLElementTagNameMap>(etiqueta: K, texto = '', clase = '') => {
  const e = document.createElement(etiqueta);
  e.textContent = texto;
  e.className = clase;
  return e;
};

// Botón "Conócenos" en el encabezado, con fotos de trabajos y formas de contacto.
export function crearTaller(encabezado: HTMLElement, t: Taller) {
  if (!t.fotos.length && !t.presentacion && !t.instagram && !t.direccion && !t.horario) return;
  const boton = crear('button', 'Conócenos');
  boton.type = 'button';
  boton.id = 'abrir-taller';

  const hoja = crear('dialog');
  hoja.id = 'taller';
  const ventana = crear('div', '', 'ventana'), cabecera = crear('header'), cuerpo = crear('div', '', 'taller-cuerpo');
  const cerrar = crear('button', '✕', 'cerrar');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar');
  cabecera.append(crear('h2', t.marca), cerrar);

  if (t.presentacion) cuerpo.append(crear('p', t.presentacion));
  if (t.fotos.length) {
    const galeria = crear('div', '', 'galeria');
    galeria.append(...t.fotos.map((url, i) => {
      const img = crear('img');
      img.src = url;
      img.loading = 'lazy';
      img.alt = `Trabajo realizado ${i + 1}`;
      return img;
    }));
    cuerpo.append(crear('h3', 'Trabajos reales'), galeria);
  }
  for (const [titulo, texto] of [['Dirección', t.direccion], ['Horario', t.horario]])
    if (texto) cuerpo.append(crear('h3', titulo), crear('p', texto));

  const enlaces = crear('div', '', 'enlaces');
  const enlace = (texto: string, url: string, clase = '') => {
    const a = crear('a', texto, clase);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    enlaces.append(a);
  };
  enlace('Escríbenos por WhatsApp', `https://wa.me/${t.whatsapp}`, 'principal');
  if (t.instagram) enlace(`Instagram @${t.instagram}`, `https://www.instagram.com/${encodeURIComponent(t.instagram)}/`);

  ventana.append(cabecera, cuerpo, enlaces);
  hoja.append(ventana);
  document.body.append(hoja);
  encabezado.append(boton);
  boton.addEventListener('click', () => hoja.showModal());
  cerrar.addEventListener('click', () => hoja.close());
  hoja.addEventListener('click', (e) => e.target === hoja && hoja.close());
}
