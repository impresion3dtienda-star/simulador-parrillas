import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const aroSuperior = pieza('F07-03', 'Aro superior inox', [666, 666, 8], [0, 0, 395], (g) => {
  anillo(g, 333, 287, 8, 0, material.inox, 96);
});
