import type { Pieza } from '../../../comun/pieza';
import { barra, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { casete } from './casete';

export const rejillaRedonda: Pieza = {
  codigo: 'Q-002',
  nombre: 'Rejilla de varillas redondas',
  medidas: [298, 500, 19],
  encaje: { tipo: 'casete' },
  forma() {
    const g = casete();
    // Las varillas sobresalen un poco del marco, como en el taller.
    for (let i = 0; i < 10; i++) {
      const x = -126 + i * 28;
      barra(g, [x, 2, 17], [x, 498, 17], 8, material.inox, 10);
    }
    for (const x of [-132, 132]) tubo(g, [[x, 190, 16], [x, 205, 46], [x, 295, 46], [x, 310, 16]], 7, material.inox);
    return g;
  },
};
