import { tubo } from '../../../../comun/escena/formas';
import { material } from '../../../../comun/escena/materiales';
import { disco, pieza } from '../../formas';

export const tapaOval = pieza('F03-05', 'Tapa oval en frío', [1028, 720, 6], [0, 0, 380], (g) => {
  disco(g, 514, 6, 0, material.corten, 96, 0.7);
  tubo(g, [[-70, 0, 4], [-70, 0, 40], [70, 0, 40], [70, 0, 4]], 12, material.negro);
}, 'arriba');
