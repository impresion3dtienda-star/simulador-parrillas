import { material } from '../../../../comun/escena/materiales';
import { anillo, disco, pieza } from '../../formas';
import { perforaciones } from './perforaciones';

export const camaraInterior = pieza('F07-02', 'Cámara interior perforada', [584, 584, 323], [0, 0, 72], (g) => {
  anillo(g, 292, 287, 323, 0, material.inoxOscuro, 96);
  disco(g, 288, 6, 0, material.fierro);
  perforaciones(g, 286.5, 280);
});
