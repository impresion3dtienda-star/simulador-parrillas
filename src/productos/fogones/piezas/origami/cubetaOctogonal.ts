import { material } from '../../../../comun/escena/materiales';
import { pieza, torno } from '../../formas';

export const cubetaOctogonal = pieza('F01-01', 'Cubeta octogonal plegada', [800, 800, 218], [0, 0, 140], (g) => {
  torno(g, [[0, 0], [240, 0], [400, 218], [393, 218], [234, 7], [0, 7]], material.grafito, 8);
});
