import { parrillaRedonda, pieza } from '../../formas';

export const rejillaBrasas = pieza('F07-05', 'Rejilla interior de brasas', [556, 556, 9], [0, 0, 106], (g) => {
  parrillaRedonda(g, 278, 28);
});
