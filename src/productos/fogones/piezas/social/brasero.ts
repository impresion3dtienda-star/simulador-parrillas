import { material } from '../../../../comun/escena/materiales';
import { pieza, torno } from '../../formas';

export const brasero = pieza('F05-01', 'Brasero circular', [930, 930, 205], [0, 0, 380], (g) => {
  torno(g, [[0, 0], [240, 0], [465, 205], [457, 205], [235, 8], [0, 8]], material.grafito);
});
