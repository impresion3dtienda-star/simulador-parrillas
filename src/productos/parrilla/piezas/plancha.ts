import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { casete } from './casete';

export const plancha: Pieza = {
  codigo: 'Q-010',
  nombre: 'Plancha lisa de cocción',
  medidas: [298, 500, 45],
  encaje: { tipo: 'casete' },
  forma() {
    const g = casete();
    caja(g, [284, 470, 10], [0, 252, 14], material.fierro, 4);
    for (const x of [-139, 139]) caja(g, [6, 470, 24], [x, 252, 22], material.fierro, 3);
    caja(g, [284, 6, 24], [0, 484, 22], material.fierro, 3);
    barra(g, [-132, 30, 23], [132, 30, 23], 7, material.negro);
    return g;
  },
};
