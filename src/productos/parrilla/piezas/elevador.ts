import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto, tubo } from '../../../comun/escena/formas';
import { material } from '../../../comun/escena/materiales';

const crear = (codigo: string, apoyo: number, separacion: number): Pieza => ({
  codigo,
  nombre: 'Elevador con manivela',
  medidas: [1180, 150, 430],
  encaje: { tipo: 'fija', posicion: [0, 0, apoyo - 100] },
  forma() {
    const g = new THREE.Group();
    const y = 440;
    for (const x of [-separacion, separacion]) {
      // Pilar apoyado sobre la obra.
      caja(g, [70, 80, 6], [x, y, 100], material.inox);
      caja(g, [28, 28, 262], [x, y, 104], material.inox, 3);
      barra(g, [x - 28, y, 372], [x + 28, y, 372], 50, material.inox, 24);
      // Cadena que sostiene la parrilla.
      const cx = Math.sign(x) * 460;
      const eslabon = new THREE.TorusGeometry(0.008, 0.0018, 6, 12);
      for (let z = 120 - apoyo, i = 0; z < 356; z += 12, i++) {
        const e = malla(eslabon, material.inoxOscuro);
        e.position.copy(punto([cx, y, z]));
        e.scale.y = 1.4;
        e.rotation.y = i % 2 ? Math.PI / 2 : 0;
        g.add(e);
      }
    }
    barra(g, [-560, y, 372], [560, y, 372], 34, material.inox, 24);
    barra(g, [-568, y, 372], [-556, y, 372], 62, material.inox, 24);
    // Manivela.
    tubo(g, [[560, y, 372], [580, y, 372], [580, y - 70, 265], [670, y - 70, 265]], 24, material.inox);
    barra(g, [590, y - 70, 265], [680, y - 70, 265], 36, material.inox, 24);
    return g;
  },
});

// Sobre los pilares de ladrillo.
export const elevador = crear('Q-005', 100, 515);
// Sobre el borde de la bandeja.
export const elevadorBandeja = crear('Q-005B', 0, 480);
