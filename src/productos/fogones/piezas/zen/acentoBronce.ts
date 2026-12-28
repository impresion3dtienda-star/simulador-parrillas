import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const acentoBronce = pieza('F02-06', 'Acento exterior tono bronce', [884, 884, 12], [0, 0, 56], (g) => {
  anillo(g, 442, 426, 12, 0, material.bronce);
});
