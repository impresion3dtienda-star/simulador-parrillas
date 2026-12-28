import * as THREE from 'three';
import type { Obra, Terreno } from '../../../comun/escena/obra';

// Dónde va cada parrilla (metros) y hacia dónde mira: en abanico, alrededor de un patio común.
// Es igual en todos los ambientes.
export const lugares = {
  empotrada: { lugar: [0, 0] as [number, number], giro: 0 },
  // Al lado de la de ladrillo, bajo el mismo techo.
  bandeja: { lugar: [-1.66, 0] as [number, number], giro: 0 },
  movil: { lugar: [-4.15, 3.1] as [number, number], giro: 0.9 },
  circular: { lugar: [5.05, 3.7] as [number, number], giro: -0.6 },
  // En la misma plaza que la circular, a su lado.
  cuadrada: { lugar: [3.33, 3.55] as [number, number], giro: -0.6 },
  fogon: { lugar: [-3.9, 7.5] as [number, number], giro: 0.35 },
};

type Techo = NonNullable<Terreno['techo']>;
type Rincon = (o: Obra) => void;

// Arma los cuatro rincones en su lugar y devuelve el techo de la empotrada.
export function armarRincones(o: Obra, r: { empotrada: (o: Obra) => Techo; movil: Rincon; circular: Rincon; fogon: Rincon }) {
  let techo!: Techo;
  for (const nombre of ['empotrada', 'movil', 'circular', 'fogon'] as const) {
    const g = new THREE.Group(), { lugar, giro } = lugares[nombre];
    g.position.set(lugar[0], 0, lugar[1]);
    g.rotation.y = giro;
    o.en(g, () => {
      if (nombre === 'empotrada') techo = r.empotrada(o);
      else r[nombre](o);
    });
  }
  return techo;
}
