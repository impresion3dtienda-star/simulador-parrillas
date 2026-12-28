import { bandejaCenizas, pieza } from '../../formas';

export const cenicero = pieza('F06-06', 'Bandeja extraíble', [570, 404, 36], [0, 0, 447], (g) => {
  bandejaCenizas(g, 570, 390, 36);
});
