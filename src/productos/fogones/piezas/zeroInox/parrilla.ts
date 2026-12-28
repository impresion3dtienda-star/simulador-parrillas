import { parrillaRedonda, pieza } from '../../formas';

export const parrilla = pieza('F07-07', 'Parrilla inox desmontable', [620, 620, 9], [0, 0, 403], (g) => {
  parrillaRedonda(g, 310);
}, 'arriba');
