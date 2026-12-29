// Sección "Conócenos". Mientras no haya fotos ni datos aquí, el botón no se muestra.
// La página es pública: poner solo lo que cualquiera puede ver.
export const taller = {
  presentacion: '', // Una o dos frases sobre el taller
  instagram: '', // Solo el usuario, sin @
  direccion: '',
  horario: '',
};

// Las fotos se dejan en la carpeta "fotos" (JPG, PNG o WebP) y aparecen solas, por orden de nombre.
export const fotos = Object.values(
  import.meta.glob('./fotos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' }),
) as string[];
