import { material } from '../../../../comun/escena/materiales';
import { marco, pieza } from '../../formas';

export const chimenea = pieza('F06-04', 'Conducto exterior', [220, 220, 490], [0, 0, 1139], (g) => {
  marco(g, 220, 220, 6, 6, 490, 0, material.grafito);
});
