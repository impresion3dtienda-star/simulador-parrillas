import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { patas, pieza } from '../../formas';

export const pedestal = pieza('F05-02', 'Pedestal abierto', [510, 510, 390], [0, 0, 0], (g) => {
  caja(g, [510, 510, 10], [0, 0, 0], material.grafito);
  patas(g, 330, 330, 382, material.grafito);
});
