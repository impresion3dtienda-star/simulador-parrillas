import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const aroSuperior = pieza('F02-03', 'Aro superior metálico', [880, 880, 9], [0, 0, 320], (g) => {
  anillo(g, 440, 369, 9, 0, material.arena, 96);
});
