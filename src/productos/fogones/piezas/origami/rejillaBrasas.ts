import { parrillaRedonda, pieza } from '../../formas';

export const rejillaBrasas = pieza('F01-03', 'Rejilla para brasas', [448, 448, 9], [0, 0, 168], (g) => {
  parrillaRedonda(g, 224, 21);
});
