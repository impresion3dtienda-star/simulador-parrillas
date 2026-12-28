import { material } from '../../../../comun/escena/materiales';
import { marco, pieza } from '../../formas';

export const cubiertaPerimetral = pieza('F04-03', 'Cubierta perimetral metálica', [1254, 764, 8], [0, 0, 350], (g) => {
  marco(g, 1254, 764, 253, 168, 8, 0, material.grafito);
});
