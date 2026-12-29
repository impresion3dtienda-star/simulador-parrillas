import { comunas } from '../cotizador/comunas';

const todas = comunas.flatMap(({ region, comunas: lista }) => lista.map((nombre) => ({ nombre, region })));
// Sin tildes ni mayúsculas: "nunoa" encuentra Ñuñoa.
const plano = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const exacta = (texto: string) => todas.find((c) => plano(c.nombre) === plano(texto))?.nombre;

// Al escribir en la caja aparecen las comunas que coinciden; solo vale una de la lista.
export function crearBuscadorComuna(caja: HTMLInputElement, lista: HTMLElement) {
  const cerrar = () => {
    lista.hidden = true;
    caja.setAttribute('aria-expanded', 'false');
  };
  function elegir(nombre: string) {
    caja.value = nombre;
    caja.dispatchEvent(new Event('input', { bubbles: true }));
    cerrar();
  }
  function mostrar() {
    const buscado = plano(caja.value);
    if (!buscado || exacta(caja.value) === caja.value) return cerrar();
    // Primero las que empiezan así; después las que lo contienen.
    const empiezan = todas.filter((c) => plano(c.nombre).startsWith(buscado));
    const hay = [...empiezan, ...todas.filter((c) => !empiezan.includes(c) && plano(c.nombre).includes(buscado))].slice(0, 6);
    lista.replaceChildren(...hay.map(({ nombre, region }) => {
      const punto = document.createElement('li'), boton = document.createElement('button'), detalle = document.createElement('small');
      boton.type = 'button';
      detalle.textContent = region;
      boton.append(nombre, detalle);
      boton.addEventListener('click', () => elegir(nombre));
      punto.append(boton);
      return punto;
    }));
    if (!hay.length) lista.textContent = 'No encontramos esa comuna.';
    lista.hidden = false;
    caja.setAttribute('aria-expanded', 'true');
    lista.scrollIntoView({ block: 'nearest' });
  }
  caja.addEventListener('input', (e) => e.isTrusted && mostrar());
  caja.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || lista.hidden) return;
    e.preventDefault();
    lista.querySelector('button')?.click();
  });
  // Al salir se corrige la escritura, o se borra si no es una comuna.
  caja.addEventListener('blur', () => setTimeout(() => {
    if (lista.contains(document.activeElement)) return;
    const nombre = exacta(caja.value) ?? '';
    if (nombre !== caja.value) elegir(nombre);
    else cerrar();
  }, 200));
  return { valida: () => exacta(caja.value) !== undefined };
}
