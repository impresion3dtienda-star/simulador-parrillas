import { brazo, pieza } from '../../formas';

export const brazoParrilla = pieza('F05-04', 'Parrilla de brazo giratorio', [520, 340, 262], [452, 0, 578], (g) => {
  brazo(g, 170, 330);
});
