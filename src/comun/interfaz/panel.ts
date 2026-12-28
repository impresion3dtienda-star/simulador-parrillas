import type { Pieza } from '../pieza';
import { pesos, total, type Cotizacion } from '../cotizador/cotizador';
import type { Vista } from '../escena/escena';

interface Opciones {
  contenedor: HTMLElement;
  base?: Pieza;
  // Se elige un fogón entero en vez de piezas por espacio.
  fogon?: boolean;
  alCotizar: (c: Cotizacion, enviar: boolean) => void;
  precios: Record<string, number>;
  opciones: Pieza[];
  // La pieza elegida y lo que ella incluye.
  contenido: (pieza: Pieza) => Pieza[];
  accesorios: Pieza[];
  seleccion: (Pieza | undefined)[];
  activos: Set<string>;
  alPoner: (espacio: number, pieza: Pieza | undefined) => void;
  alAlternar: (pieza: Pieza, activo: boolean) => void;
  alElegirEspacio: (espacio: number) => void;
}

function crear<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase = '', texto = '') {
  const e = document.createElement(etiqueta);
  e.className = clase;
  e.textContent = texto;
  return e;
}

function seccion(padre: HTMLElement, titulo: string, clase: string) {
  const s = crear('section');
  const cuerpo = crear('div', clase);
  s.append(crear('h2', '', titulo), cuerpo);
  padre.append(s);
  return cuerpo;
}

function tarjeta(pieza: Pieza, imagenes: Map<string, HTMLImageElement[]>) {
  const boton = crear('button', 'tarjeta');
  boton.type = 'button';
  const imagen = crear('img');
  imagen.alt = '';
  const [ancho, fondo] = pieza.medidas;
  boton.append(
    imagen,
    crear('strong', '', pieza.nombre),
    crear('small', '', `${Math.round(ancho / 10)} × ${Math.round(fondo / 10)} cm`),
  );
  imagenes.set(pieza.codigo, [imagen]);
  return boton;
}

export function crearPanel(o: Opciones) {
  const imagenes = new Map<string, HTMLImageElement[]>();
  let activo = 0;

  // Pestañas.
  const nav = crear('nav');
  o.contenedor.append(nav);
  const paginas = [o.fogon ? 'Modelo' : 'Parrilla', 'Accesorios', 'Resumen'].map((nombre, i) => {
    const boton = crear('button', '', nombre);
    boton.type = 'button';
    const pagina = crear('div');
    boton.addEventListener('click', () => abrir(i));
    nav.append(boton);
    o.contenedor.append(pagina);
    return { boton, pagina };
  });
  function abrir(n: number) {
    paginas.forEach(({ boton, pagina }, i) => {
      boton.setAttribute('aria-selected', String(i === n));
      pagina.hidden = i !== n;
    });
  }
  const [parrilla, adicionales, resumen] = paginas.map((p) => p.pagina);
  const lista = seccion(resumen, 'Tu configuración', 'resumen');
  let cotizacion: Cotizacion;
  const acciones = crear('div', 'acciones');
  for (const [texto, enviar] of [['Enviar por WhatsApp', true], ['Descargar PDF', false]] as const) {
    const boton = crear('button', enviar ? 'principal' : '', texto);
    boton.type = 'button';
    boton.addEventListener('click', () => o.alCotizar(cotizacion, enviar));
    acciones.append(boton);
  }
  resumen.append(acciones);

  const espacios = seccion(parrilla, '1 · Elige el espacio', 'espacios');
  const botonesEspacio = o.seleccion.map((_, i) => {
    const boton = crear('button', 'espacio');
    boton.type = 'button';
    boton.addEventListener('click', () => elegir(i));
    espacios.append(boton);
    return boton;
  });

  espacios.parentElement!.hidden = !!o.fogon;

  const catalogo = seccion(parrilla, o.fogon ? 'Elige tu fogón' : '2 · Elige la pieza', 'rejilla');
  const tarjetas = o.opciones.map((pieza) => {
    const boton = tarjeta(pieza, imagenes);
    boton.addEventListener('click', () => poner(pieza));
    catalogo.append(boton);
    return [pieza, boton] as const;
  });
  const vaciar = crear('button', 'vaciar', 'Dejar espacio vacío');
  vaciar.type = 'button';
  vaciar.addEventListener('click', () => poner(undefined));
  if (!o.fogon) catalogo.append(vaciar);

  const extras = seccion(adicionales, 'Toca para agregar o quitar', 'rejilla');
  // Cada fogón tiene sus propios accesorios.
  const corresponde = (p: Pieza) => !p.para || p.para === o.seleccion[0]?.codigo;
  const alternar = (pieza: Pieza, si: boolean) => {
    si ? o.activos.add(pieza.codigo) : o.activos.delete(pieza.codigo);
    o.alAlternar(pieza, si);
  };
  const botonesExtra = o.accesorios.map((pieza) => {
    const boton = tarjeta(pieza, imagenes);
    boton.addEventListener('click', () => {
      const si = !o.activos.has(pieza.codigo);
      // Los que ocupan el mismo lugar se reemplazan entre sí.
      if (si && pieza.grupo) for (const p of o.accesorios)
        if (p.para === pieza.para && p.grupo === pieza.grupo && o.activos.has(p.codigo)) alternar(p, false);
      alternar(pieza, si);
      pintar();
    });
    extras.append(boton);
    return [pieza, boton] as const;
  });

  function fila(nombre: string, detalle: string, valor: string, clase = '') {
    if (!clase) cotizacion.lineas.push({ nombre, detalle, valor });
    const f = crear('p', clase);
    const texto = crear('span', '', nombre);
    texto.append(crear('small', '', detalle));
    f.append(texto, crear('b', '', valor));
    lista.append(f);
  }

  function pintar() {
    lista.replaceChildren();
    cotizacion = { modelo: '', lineas: [], total: '' };
    const elegidas: Pieza[] = [];
    const sumar = (pieza: Pieza, detalle: string) => {
      elegidas.push(pieza);
      const precio = o.precios[pieza.codigo];
      fila(pieza.nombre, detalle, precio === undefined ? 'A confirmar' : pesos(precio));
    };
    if (o.base) sumar(o.base, 'Base');
    o.seleccion.forEach((pieza, i) => {
      if (!pieza) return;
      for (const p of o.contenido(pieza)) sumar(p, o.fogon ? 'Fogón' : `Espacio ${i + 1}`);
    });
    for (const pieza of o.accesorios)
      if (corresponde(pieza) && o.activos.has(pieza.codigo)) sumar(pieza, 'Accesorio');
    fila('Total', 'Referencial · precios de ejemplo', pesos(total(elegidas, o.precios)), 'total');
    cotizacion.total = pesos(total(elegidas, o.precios));

    botonesEspacio.forEach((boton, i) => {
      boton.replaceChildren(
        crear('b', '', `Espacio ${i + 1}`),
        crear('span', '', o.seleccion[i]?.nombre ?? 'Vacío'),
      );
      boton.setAttribute('aria-pressed', String(i === activo));
    });
    for (const [pieza, boton] of botonesExtra) {
      boton.hidden = !corresponde(pieza);
      boton.setAttribute('aria-pressed', String(o.activos.has(pieza.codigo)));
    }
    for (const [pieza, boton] of tarjetas)
      boton.setAttribute('aria-pressed', String(o.seleccion[activo] === pieza));
  }

  function elegir(i: number) {
    activo = i;
    o.alElegirEspacio(i);
    pintar();
  }

  function poner(pieza: Pieza | undefined) {
    o.seleccion[activo] = pieza;
    pintar();
    o.alPoner(activo, pieza);
  }

  paginas[1].boton.hidden = o.accesorios.length === 0;
  abrir(0);
  elegir(0);
  return {
    elegir(i: number) {
      abrir(0);
      elegir(i);
    },
    ponerImagen(pieza: Pieza, url: string) {
      imagenes.get(pieza.codigo)?.forEach((img) => (img.src = url));
    },
  };
}

export function crearBarraVista(
  contenedor: HTMLElement,
  vistas: (v: Vista) => void,
  alMedir: (si: boolean) => void,
) {
  const nombres: [Vista, string][] = [['panorama', 'Ver todo'], ['perspectiva', '3D'], ['frente', 'Frente'], ['arriba', 'Arriba']];
  const botones = nombres.map(([vista, nombre]) => {
    const boton = crear('button', '', nombre);
    boton.setAttribute('aria-pressed', String(vista === 'panorama'));
    boton.addEventListener('click', () => vistas(vista));
    return boton;
  });
  const medidas = crear('button', '', 'Medidas');
  medidas.title = 'Tamaño de la superficie de cocción';
  const medir = (si: boolean) => {
    medidas.setAttribute('aria-pressed', String(si));
    alMedir(si);
  };
  medidas.setAttribute('aria-pressed', 'false');
  medidas.addEventListener('click', () => medir(medidas.getAttribute('aria-pressed') !== 'true'));
  contenedor.append(...botones, crear('i'), medidas);
  // Marca la vista en uso. Al ver todo, las medidas se apagan: desde lejos no se leen.
  return (vista: Vista) => {
    botones.forEach((b, i) => b.setAttribute('aria-pressed', String(nombres[i][0] === vista)));
    if (vista === 'panorama' && medidas.getAttribute('aria-pressed') === 'true') medir(false);
  };
}

// Botones donde solo uno queda elegido; parte en el primero.
export function crearSelector(contenedor: HTMLElement, opciones: { id: string; nombre: string }[], alElegir: (id: string) => void) {
  const botones = opciones.map(({ id, nombre }, i) => {
    const boton = crear('button', '', nombre);
    boton.setAttribute('aria-pressed', String(i === 0));
    boton.addEventListener('click', () => {
      if (boton.getAttribute('aria-pressed') === 'true') return;
      for (const b of botones) b.setAttribute('aria-pressed', String(b === boton));
      alElegir(id);
    });
    return boton;
  });
  contenedor.append(...botones);
}
