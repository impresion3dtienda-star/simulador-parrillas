import type { Pieza } from '../../../comun/pieza';
import { barra, caja } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';
import { casete } from './casete';

export const rodillos: Pieza = {
  codigo: 'Q-008',
  nombre: 'Rodillos giratorios Motion',
  medidas: [298, 542, 50],
  encaje: { tipo: 'casete' },
  forma() {
    const g = casete();
    for (let i = 0; i < 8; i++) {
      const x = -115 + i * 33;
      barra(g, [x, 26, 30], [x, 474, 30], 24, material.inox, 8);
      barra(g, [x, 8, 30], [x, 492, 30], 9, material.inoxOscuro);
    }
    caja(g, [270, 30, 34], [0, 505, 6], material.grafito, 6);
    caja(g, [70, 55, 50], [95, 530, 0], material.negro, 10);
    return g;
  },
};
