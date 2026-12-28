import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const acentoBronce = pieza('F07-08', 'Banda decorativa tono bronce', [672, 672, 14], [0, 0, 64], (g) => {
  anillo(g, 336, 330, 14, 0, material.bronce, 96);
});
