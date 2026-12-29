import type { Pieza } from '../pieza';
import { pesos, total, type Cotizacion } from '../cotizador/cotizador';
import type { Vista } from '../escena/escena';

interface Opciones {
  contenedor: HTMLElement;
  base?: Pieza;
  // Se elige un fogón entero en vez de piezas por espacio.
  fogon?: boolean;
  // Algo cambió: hay que actualizar el total.
  alCambiar: () => void;
  // Se tocó un paso.
  alAbrir: (paso: number) => void;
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

function tarjeta(pieza: Pieza, precio: string, imagenes: Map<string, HTMLImageElement[]>) {
  const boton = crear('button', 'tarjeta');
  boton.type = 'button';
  const imagen = crear('img');
  imagen.alt = '';
  const [ancho, fondo] = pieza.medidas;
  boton.append(
    imagen,
    crear('strong', '', pieza.nombre),
    crear('small', '', `${Math.round(ancho / 10)} × ${Math.round(fondo / 10)} cm`),
    crear('b', '', precio),
    crear('em'),
  );
  imagenes.set(pieza.codigo, [imagen]);
  return boton;
}

function marcar(boton: HTMLElement, si: boolean, textoSi: string, textoNo: string) {
  boton.setAttribute('aria-pressed', String(si));
  boton.querySelector('em')!.textContent = si ? `✓ ${textoSi}` : textoNo;
}

// Nombre de cada lugar, de izquierda a derecha.
const nombreLugar = (i: number, cuantos: number) =>
  (cuantos === 3 ? ['Izquierda', 'Centro', 'Derecha'] : cuantos === 2 ? ['Izquierda', 'Derecha'] : [])[i] ?? `Sector ${i + 1}`;

// Tarjetas para elegir el producto; se comparten entre todos los paneles.
export function crearProductos(
  productos: { id: string; nombre: string; detalle: string }[], alElegir: (id: string) => void,
) {
  const caja = crear('section');
  const lista = crear('div', 'productos');
  caja.append(crear('h2', '', '¿Qué quieres armar?'), lista);
  const tarjetas = productos.map(({ id, nombre, detalle }) => {
    const boton = crear('button', 'producto');
    boton.type = 'button';
    const imagen = crear('img');
    imagen.alt = '';
    const texto = crear('span');
    texto.append(crear('strong', '', nombre), crear('small', '', detalle));
    boton.append(imagen, texto, crear('em'));
    boton.addEventListener('click', () => alElegir(id));
    lista.append(boton);
    return { id, boton, imagen };
  });
  return {
    caja,
    marcar: (id: string) => tarjetas.forEach((t) => marcar(t.boton, t.id === id, 'Elegido', '')),
    ponerImagen: (id: string, url: string) => tarjetas.forEach((t) => t.id === id && (t.imagen.src = url)),
  };
}

export function crearPanel(o: Opciones) {
  const imagenes = new Map<string, HTMLImageElement[]>();
  let activo = 0;

  // Pasos.
  const nav = crear('nav');
  o.contenedor.append(nav);
  const paginas = ['Producto', o.fogon ? 'Modelo' : 'Parrillas', 'Accesorios'].map((nombre, i) => {
    const boton = crear('button');
    boton.append(crear('i', '', String(i + 1)), nombre);
    boton.type = 'button';
    const pagina = crear('div');
    boton.addEventListener('click', () => o.alAbrir(i));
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
  const [producto, parrilla, adicionales] = paginas.map((p) => p.pagina);
  let cotizacion: Cotizacion;

  const lugar = (i: number) => nombreLugar(i, o.seleccion.length);
  const precio = (pieza: Pieza) => pesos(total(o.contenido(pieza), o.precios));
  const espacios = seccion(parrilla, '¿Qué parte quieres cambiar?', 'espacios');
  const botonesEspacio = o.seleccion.map((_, i) => {
    const boton = crear('button', 'espacio');
    boton.type = 'button';
    boton.addEventListener('click', () => {
      elegir(i);
      o.alAbrir(1);
    });
    espacios.append(boton);
    return boton;
  });

  espacios.parentElement!.hidden = !!o.fogon;

  const catalogo = seccion(parrilla, o.fogon ? 'Elige tu fogón' : 'Elige la pieza', 'rejilla');
  const tarjetas = o.opciones.map((pieza) => {
    const boton = tarjeta(pieza, precio(pieza), imagenes);
    if (pieza.incluye) boton.querySelector('small')!.textContent += ' · con canaleta';
    boton.addEventListener('click', () => poner(pieza));
    catalogo.append(boton);
    return [pieza, boton] as const;
  });
  const vaciar = crear('button', 'vaciar', 'Dejar esta parte vacía');
  vaciar.type = 'button';
  vaciar.addEventListener('click', () => poner(undefined));
  if (!o.fogon) catalogo.append(vaciar);

  const extras = seccion(adicionales, 'Toca para agregar o quitar', 'rejilla');
  // Cada fogón tiene sus propios accesorios.
  const corresponde = (p: Pieza) => !p.para || p.para === o.seleccion[0]?.codigo;
  const alternar = (pieza: Pieza, si: boolean) => {
    si ? o.activos.add(pieza.codigo) : o.activos.delete(pieza.codigo);
    o.alAlternar(pieza, si);
    // Lo que cuelga de otro accesorio lo agrega; al quitar uno, se va también lo que depende de él.
    for (const p of o.accesorios) {
      if (si && p.codigo === pieza.requiere && !o.activos.has(p.codigo)) alternar(p, true);
      if (!si && p.requiere === pieza.codigo && o.activos.has(p.codigo)) alternar(p, false);
    }
  };
  const botonesExtra = o.accesorios.map((pieza) => {
    const boton = tarjeta(pieza, precio(pieza), imagenes);
    boton.addEventListener('click', () => {
      const si = !o.activos.has(pieza.codigo);
      // Los que ocupan el mismo lugar se reemplazan entre sí.
      if (si && pieza.grupo) for (const p of o.accesorios)
        if (p.para === pieza.para && p.grupo === pieza.grupo && o.activos.has(p.codigo)) alternar(p, false);
      alternar(pieza, si);
      pintar();
      o.alAbrir(2);
    });
    extras.append(boton);
    return [pieza, boton] as const;
  });

  function pintar() {
    cotizacion = { modelo: '', lineas: [], total: '', monto: 0 };
    const elegidas: Pieza[] = [];
    const sumar = (pieza: Pieza, detalle: string) => {
      elegidas.push(pieza);
      const precio = o.precios[pieza.codigo];
      cotizacion.lineas.push({ nombre: pieza.nombre, detalle, valor: precio === undefined ? 'A confirmar' : pesos(precio) });
    };
    if (o.base) sumar(o.base, 'Base');
    o.seleccion.forEach((pieza, i) => {
      if (!pieza) return;
      for (const p of o.contenido(pieza)) sumar(p, o.fogon ? 'Fogón' : lugar(i));
    });
    for (const pieza of o.accesorios)
      if (corresponde(pieza) && o.activos.has(pieza.codigo)) sumar(pieza, 'Accesorio');
    cotizacion.monto = total(elegidas, o.precios);
    cotizacion.total = pesos(cotizacion.monto);

    botonesEspacio.forEach((boton, i) => {
      boton.replaceChildren(
        crear('b', '', lugar(i)),
        crear('span', '', o.seleccion[i]?.nombre ?? 'Vacío'),
      );
      boton.setAttribute('aria-pressed', String(i === activo));
    });
    for (const [pieza, boton] of botonesExtra) {
      boton.hidden = !corresponde(pieza);
      marcar(boton, o.activos.has(pieza.codigo), 'Agregado', '+ Agregar');
    }
    for (const [pieza, boton] of tarjetas)
      marcar(boton, o.seleccion[activo] === pieza, 'Elegida', 'Elegir');
    if (!o.fogon) catalogo.previousElementSibling!.textContent = `Elige la pieza · ${lugar(activo)}`;
    o.alCambiar();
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
    o.alAbrir(1);
  }

  paginas[2].boton.hidden = o.accesorios.length === 0;
  abrir(0);
  elegir(0);
  return {
    elegir,
    abrir,
    producto,
    ultimo: o.accesorios.length ? 2 : 1,
    cotizacion: () => cotizacion,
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

// Botones donde solo uno queda elegido.
export function crearSelector(contenedor: HTMLElement, opciones: { id: string; nombre: string }[], alElegir: (id: string) => void, inicial = opciones[0].id) {
  const botones = opciones.map(({ id, nombre }) => {
    const boton = crear('button', '', nombre);
    boton.setAttribute('aria-pressed', String(id === inicial));
    boton.addEventListener('click', () => {
      if (boton.getAttribute('aria-pressed') === 'true') return;
      for (const b of botones) b.setAttribute('aria-pressed', String(b === boton));
      alElegir(id);
    });
    return boton;
  });
  contenedor.append(...botones);
}
