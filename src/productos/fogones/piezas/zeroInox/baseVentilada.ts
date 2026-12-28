import { barra } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const baseVentilada = pieza('F07-04', 'Base elevada con apoyos', [636, 636, 72], [0, 0, 0], (g) => {
  anillo(g, 318, 282, 14, 0, material.inox);
  for (const a of [45, 135, 225, 315]) {
    const t = (a * Math.PI) / 180;
    barra(g, [300 * Math.cos(t), 300 * Math.sin(t), 0], [300 * Math.cos(t), 300 * Math.sin(t), 74], 36, material.inoxOscuro, 24);
  }
});
