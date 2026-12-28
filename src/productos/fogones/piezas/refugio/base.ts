import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { patas, pieza } from '../../formas';

export const base = pieza('F06-01', 'Pedestal y plataforma', [680, 490, 439], [0, 0, 0], (g) => {
  for (const z of [0, 430]) caja(g, [680, 490, 9], [0, 0, z], material.grafito);
  patas(g, 505, 330, 430, material.grafito);
});
