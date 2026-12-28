import { caja, tubo } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { pieza } from '../../formas';

export const tapaCentral = pieza('F04-04', 'Tapa central en frío', [790, 470, 7], [0, 0, 358], (g) => {
  // Mayor que la abertura, para que apoye en la cubierta.
  caja(g, [790, 470, 7], [0, 0, 0], material.fierro);
  tubo(g, [[-80, 0, 5], [-80, 0, 38], [80, 0, 38], [80, 0, 5]], 12, material.inoxOscuro);
}, 'arriba');
