import { parrillaRedonda, pieza } from '../../formas';

export const parrilla = pieza('F01-04', 'Parrilla removible', [756, 756, 9], [0, 0, 358], (g) => {
  // Un poco mayor que la abertura, para que apoye en el borde.
  parrillaRedonda(g, 378);
}, 'arriba');
