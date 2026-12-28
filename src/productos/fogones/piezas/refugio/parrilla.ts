import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { parrillaRecta, pieza } from '../../formas';

export const parrilla = pieza('F06-05', 'Rejilla interior', [664, 400, 14], [0, 0, 640], (g) => {
  // Rieles pegados a las paredes para que la rejilla apoye.
  for (const x of [-326, 326]) caja(g, [14, 420, 8], [x, 0, -8], material.fierro);
  parrillaRecta(g, 650, 400);
});
