import { tubo } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { disco, pieza } from '../../formas';

export const tapa = pieza('F01-06', 'Tapa de uso en frío', [812, 812, 5], [0, 0, 358], (g) => {
  disco(g, 406, 5, 0, material.grafito, 8);
  tubo(g, [[-60, 0, 4], [-60, 0, 38], [60, 0, 38], [60, 0, 4]], 12, material.inoxOscuro);
}, 'arriba');
