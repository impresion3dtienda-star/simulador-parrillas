import { barra } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const carcasa = pieza('F02-02', 'Carcasa acanalada', [872, 872, 265], [0, 0, 55], (g) => {
  anillo(g, 426, 413, 265, 0, material.arena);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, x = 424 * Math.cos(a), y = 424 * Math.sin(a);
    barra(g, [x, y, 2], [x, y, 264], 24, material.arena, 12);
  }
});
