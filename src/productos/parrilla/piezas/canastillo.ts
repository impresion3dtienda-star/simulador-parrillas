import type { Pieza } from '../../../comun/pieza';
import { barra, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { casete } from './casete';

export const canastillo: Pieza = {
  codigo: 'Q-009',
  nombre: 'Canastillo para vegetales',
  medidas: [298, 500, 75],
  encaje: { tipo: 'casete' },
  forma() {
    const g = casete();
    const m = material.inox;
    for (let x = -120; x <= 120; x += 24) barra(g, [x, 14, 20], [x, 486, 20], 4, m, 8);
    for (let y = 30; y <= 470; y += 24) barra(g, [-132, y, 20], [132, y, 20], 4, m, 8);
    tubo(g, [[-134, 14, 72], [134, 14, 72], [134, 486, 72], [-134, 486, 72], [-134, 14, 72]], 9, m);
    for (let x = -134; x <= 134; x += 33.5)
      for (const y of [14, 486]) barra(g, [x, y, 18], [x, y, 72], 4, m, 8);
    for (let y = 48; y < 486; y += 34)
      for (const x of [-134, 134]) barra(g, [x, y, 18], [x, y, 72], 4, m, 8);
    return g;
  },
};
