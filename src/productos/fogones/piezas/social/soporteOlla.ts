import { barra } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const soporteOlla = pieza('F05-06', 'Soporte de olla', [920, 290, 20], [0, 0, 585], (g) => {
  // Dos varas cruzan el brasero y sostienen el aro.
  for (const y of [-105, 105]) barra(g, [-452, y, 5], [452, y, 5], 11, material.inoxOscuro);
  anillo(g, 145, 115, 10, 10, material.inox);
}, 'borde');
