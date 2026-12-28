import { parrillaRedonda, pieza } from '../../formas';

export const rejillaBrasas = pieza('F03-03', 'Rejilla de combustión', [340, 340, 9], [0, 0, 178], (g) => {
  parrillaRedonda(g, 170, 21);
});
