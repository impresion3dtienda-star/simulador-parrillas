import { barra } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const baseRetraida = pieza('F02-04', 'Base retraída', [570, 570, 55], [0, 0, 0], (g) => {
  anillo(g, 285, 250, 70, 0, material.grafito);
  // Brazos que unen la base con la carcasa.
  for (const a of [0, 1, 2, 3]) {
    const [c, s] = [Math.cos((a * Math.PI) / 2), Math.sin((a * Math.PI) / 2)];
    barra(g, [270 * c, 270 * s, 62], [420 * c, 420 * s, 62], 14, material.grafito);
  }
});
