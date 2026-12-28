import { parrillaRedonda, pieza } from '../../formas';

export const parrilla = pieza('F02-05', 'Rejilla circular removible', [770, 770, 9], [0, 0, 329], (g) => {
  // Un poco mayor que la abertura, para que apoye en el aro.
  parrillaRedonda(g, 385);
});
