// Foto elegida por la persona, para simular sin estar en el lugar. No sale del aparato.
export interface FotoPropia {
  imagen: HTMLCanvasElement;
  // Lente con que se tomó (equivalente a 35 mm). Dice cuánto abarca la foto.
  lente: number;
}

const LADO_MAXIMO = 2000, LENTE_NORMAL = 26;

// El lente viene anotado dentro del JPG. Las que llegan por WhatsApp pierden ese dato.
async function leerLente(archivo: File) {
  const d = new DataView(await archivo.slice(0, 262144).arrayBuffer());
  if (d.getUint16(0) !== 0xffd8) return;
  for (let p = 2; p + 10 < d.byteLength;) {
    const marca = d.getUint16(p), largo = d.getUint16(p + 2);
    if (marca === 0xffe1 && d.getUint32(p + 4) === 0x45786966) {
      const t = p + 10, chico = d.getUint16(t) === 0x4949;
      const buscar = (tabla: number, clave: number) => {
        for (let i = 0, n = d.getUint16(tabla, chico); i < n; i++)
          if (d.getUint16(tabla + 2 + i * 12, chico) === clave) return tabla + 10 + i * 12;
      };
      const detalle = buscar(t + d.getUint32(t + 4, chico), 0x8769);
      const lente = detalle && buscar(t + d.getUint32(detalle, chico), 0xa405);
      return lente ? d.getUint16(lente, chico) : undefined;
    }
    if (marca >> 8 !== 0xff || marca === 0xffda) return;
    p += 2 + largo;
  }
}

export async function leerFoto(archivo: File): Promise<FotoPropia> {
  const enlace = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = enlace;
    await img.decode();
    const k = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
    const imagen = document.createElement('canvas');
    imagen.width = Math.round(img.naturalWidth * k);
    imagen.height = Math.round(img.naturalHeight * k);
    imagen.getContext('2d')!.drawImage(img, 0, 0, imagen.width, imagen.height);
    const lente = await leerLente(archivo).catch(() => undefined);
    return { imagen, lente: lente && lente >= 10 && lente <= 200 ? lente : LENTE_NORMAL };
  } finally {
    URL.revokeObjectURL(enlace);
  }
}
