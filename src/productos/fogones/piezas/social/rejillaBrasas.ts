import { parrillaRedonda, pieza } from '../../formas';

export const rejillaBrasas = pieza('F05-03', 'Rejilla de brasas', [460, 460, 9], [0, 0, 409], (g) => {
  parrillaRedonda(g, 230, 21);
});
