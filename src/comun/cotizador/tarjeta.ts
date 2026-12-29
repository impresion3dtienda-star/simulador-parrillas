import type { Cotizacion } from './cotizador';

const ANCHO = 1200, MARGEN = 48;

// La foto de lo armado, con el modelo y el total escritos abajo, para que se entienda aunque llegue sola.
export async function crearTarjeta(marca: string, c: Cotizacion, foto: string) {
  const img = new Image();
  img.src = foto;
  await img.decode();
  const hoja = document.createElement('canvas'), x = hoja.getContext('2d')!;
  const letra = (peso: number, porte: number) => `${peso} ${porte}px system-ui, -apple-system, "Segoe UI", sans-serif`;

  // El total va a la derecha; el modelo se reparte en las líneas que necesite.
  x.font = letra(700, 64);
  const anchoTotal = x.measureText(c.total).width;
  x.font = letra(500, 36);
  const lineas: string[] = [];
  // Las medidas ("90 × 50 cm") no se cortan entre líneas.
  const modelo = c.modelo.replace(/ × /g, '\u00a0×\u00a0').replace(/ cm/g, '\u00a0cm');
  for (const palabra of modelo.split(' ')) {
    const junto = lineas.length ? `${lineas[lineas.length - 1]} ${palabra}` : palabra;
    if (lineas.length && x.measureText(junto).width <= ANCHO - MARGEN * 3 - anchoTotal) lineas[lineas.length - 1] = junto;
    else lineas.push(palabra);
  }
  const alto = Math.round((ANCHO * img.naturalHeight) / img.naturalWidth), franja = Math.max(190, 118 + lineas.length * 46);
  hoja.width = ANCHO;
  hoja.height = alto + franja;

  x.fillStyle = '#141518';
  x.fillRect(0, 0, ANCHO, hoja.height);
  x.drawImage(img, 0, 0, ANCHO, alto);
  x.fillStyle = '#ff8a3d';
  x.fillRect(0, alto, ANCHO, 6);
  x.fillStyle = '#fff';
  x.font = letra(700, 48);
  x.fillText(marca, MARGEN, alto + 78);
  x.fillStyle = '#c9ccd1';
  x.font = letra(500, 36);
  lineas.forEach((l, i) => x.fillText(l, MARGEN, alto + 132 + i * 46));
  x.textAlign = 'right';
  x.fillStyle = '#ff8a3d';
  x.font = letra(700, 64);
  x.fillText(c.total, ANCHO - MARGEN, alto + 88);
  x.fillStyle = '#c9ccd1';
  x.font = letra(400, 30);
  x.fillText('Total referencial', ANCHO - MARGEN, alto + 134);

  const datos = await new Promise<Blob | null>((listo) => hoja.toBlob(listo, 'image/jpeg', 0.9));
  if (!datos) throw new Error('No se pudo crear la imagen');
  return new File([datos], 'mi-parrilla.jpg', { type: 'image/jpeg' });
}

// En el teléfono abre el menú de compartir; en el computador, la descarga. Dice qué se hizo.
export async function enviarImagen(archivo: File): Promise<'compartida' | 'cancelada' | 'descargada'> {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] });
      return 'compartida';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return 'cancelada';
      console.error(error);
    }
  }
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = archivo.name;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
  return 'descargada';
}
