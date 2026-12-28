import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { pieza } from '../../formas';

export const baseApoyos = pieza('F03-02', 'Base de dos apoyos', [480, 310, 150], [0, 0, 0], (g) => {
  for (const x of [-165, 165]) caja(g, [90, 300, 152], [x, 0, 0], material.corten, 4);
});
