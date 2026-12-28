import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { marco, pieza } from '../../formas';

export const camara = pieza('F06-02', 'Cámara de fuego con frente abierto', [680, 490, 520], [0, 0, 439], (g) => {
  for (const x of [-336.5, 336.5]) caja(g, [7, 490, 520], [x, 0, 0], material.grafito);
  caja(g, [680, 7, 520], [0, 241.5, 0], material.grafito);
  caja(g, [680, 490, 8], [0, 0, 0], material.grafito);
  marco(g, 680, 490, 237, 142, 8, 512, material.grafito);
});
