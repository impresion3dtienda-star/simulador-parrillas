import { bandejaCenizas, pieza } from '../../formas';

export const cenicero = pieza('F01-05', 'Bandeja de cenizas', [290, 234, 18], [0, 0, 147], (g) => {
  bandejaCenizas(g, 290, 220, 18);
});
