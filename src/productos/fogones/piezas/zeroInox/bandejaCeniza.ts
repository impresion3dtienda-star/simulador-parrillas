import { material } from '../../../../comun/escena/materiales';
import { anillo, disco, pieza } from '../../formas';

export const bandejaCeniza = pieza('F07-06', 'Bandeja inferior removible', [544, 544, 22], [0, 0, 78], (g) => {
  disco(g, 272, 4, 0, material.inoxOscuro);
  anillo(g, 272, 268, 22, 0, material.inoxOscuro);
});
