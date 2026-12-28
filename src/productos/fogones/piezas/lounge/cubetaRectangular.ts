import { caja } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { marco, patas, pieza } from '../../formas';

export const cubetaRectangular = pieza('F04-02', 'Cámara de fuego rectangular', [760, 440, 200], [0, 0, 150], (g) => {
  caja(g, [760, 440, 8], [0, 0, 0], material.fierro);
  marco(g, 760, 440, 6, 6, 201, 0, material.fierro);
  // Pies hasta el fondo de la mesa.
  patas(g, 640, 320, 124, material.fierro, -123);
});
