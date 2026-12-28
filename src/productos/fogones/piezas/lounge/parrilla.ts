import { parrillaRecta, pieza } from '../../formas';

export const parrilla = pieza('F04-05', 'Parrilla desmontable', [780, 460, 9], [0, 0, 358], (g) => {
  parrillaRecta(g, 780, 460);
}, 'arriba');
