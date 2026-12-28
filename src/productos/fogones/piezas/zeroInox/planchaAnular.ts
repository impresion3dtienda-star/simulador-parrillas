import { material } from '../../../../comun/escena/materiales';
import { anillo, pieza } from '../../formas';

export const planchaAnular = pieza('F07-09', 'Plancha anular removible', [656, 656, 8], [0, 0, 403], (g) => {
  anillo(g, 328, 165, 8, 0, material.fierro, 96);
}, 'arriba');
