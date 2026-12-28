import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';
import { perforaciones } from './perforaciones';

export const paredExterior = pieza('F07-01', 'Carcasa exterior con entradas de aire', [660, 660, 330], [0, 0, 65], (g) => {
  anillo(g, 330, 325, 330, 0, material.inox, 96);
  perforaciones(g, 330.5, 23);
});
