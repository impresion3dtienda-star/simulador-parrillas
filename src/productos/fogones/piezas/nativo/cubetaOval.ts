import { material } from '../../../../comun/escena/materiales';
import { pieza, torno } from '../../formas';

export const cubetaOval = pieza('F03-01', 'Cubeta ovalada', [1020, 700, 230], [0, 0, 150], (g) => {
  torno(g, [[0, 0], [245, 0], [510, 230], [502, 230], [239, 7], [0, 7]], material.corten, 96, 0.7);
});
