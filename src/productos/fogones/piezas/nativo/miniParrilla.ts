import { brazo, pieza } from '../../formas';

export const miniParrilla = pieza('F03-04', 'Mini parrilla con brazo', [450, 280, 262], [490, 0, 356], (g) => {
  brazo(g, 140, 290);
}, 'arriba');
