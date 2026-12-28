import { material } from '../../../../comun/escena/materiales';
import { pieza, torno } from '../../formas';

export const cubeta = pieza('F02-01', 'Cubeta interior circular', [744, 744, 250], [0, 0, 70], (g) => {
  torno(g, [[0, 0], [360, 0], [372, 250], [365, 250], [352, 8], [0, 8]], material.grafito);
});
