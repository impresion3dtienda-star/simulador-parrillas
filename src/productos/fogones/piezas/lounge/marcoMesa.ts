import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { marco, pieza } from '../../formas';

export const marcoMesa = pieza('F04-01', 'Mesa perimetral', [1250, 760, 350], [0, 0, 0], (g) => {
  marco(g, 1250, 760, 35, 35, 350, 0, material.grafito);
  caja(g, [1180, 690, 7], [0, 0, 20], material.grafito);
});
