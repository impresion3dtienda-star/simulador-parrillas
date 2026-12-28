import { material } from '../../../../comun/escena/materiales';
import { patas, pieza } from '../../formas';

export const basePatas = pieza('F01-02', 'Base de cuatro patas', [373, 373, 140], [0, 0, 0], (g) => {
  patas(g, 330, 330, 142, material.grafito);
});
