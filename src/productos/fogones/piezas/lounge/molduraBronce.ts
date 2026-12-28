import { material } from '../../../../comun/escena/materiales';
import { marco, pieza } from '../../formas';

export const molduraBronce = pieza('F04-06', 'Moldura exterior color bronce', [1260, 770, 14], [0, 0, 32], (g) => {
  marco(g, 1260, 770, 8, 8, 14, 0, material.bronce);
});
