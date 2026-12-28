import type { Group } from 'three';
// Medidas y posiciones en milímetros: x = derecha, y = fondo, z = arriba.
export type Punto = [x: number, y: number, z: number];

export interface Pieza {
  codigo: string;
  nombre: string;
  // Dibuja la pieza en 3D.
  forma: () => Group;
  medidas: [ancho: number, fondo: number, alto: number];
  // "casete": se encaja en un espacio. "fija": tiene su propio lugar.
  encaje: { tipo: 'casete' } | { tipo: 'fija'; posicion: Punto };
  // Código de otra pieza que se agrega obligatoriamente junto a esta.
  incluye?: string;
  // Accesorio propio de un solo modelo de fogón (su código).
  para?: string;
  // De un mismo grupo solo se puede usar uno a la vez.
  grupo?: string;
  // Código del accesorio que necesita para poder instalarse.
  requiere?: string;
}
