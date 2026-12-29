import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto, tubo } from '../../../comun/escena/formas';
import { trozoCarbon } from '../../../comun/escena/desgaste';
import { azar, material } from '../../../comun/escena/materiales';

export const cuerpoMovil: Pieza = {
  codigo: 'M-001',
  nombre: 'Cuerpo inoxidable con patas y ruedas',
  medidas: [620, 550, 1050],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    // Costados: más altos atrás que adelante. Puntos [fondo, alto].
    const perfil = new THREE.Shape(
      [[-30, -240], [520, -240], [520, 140], [430, 140], [-30, 45]]
        .map(([y, z]) => new THREE.Vector2(y / 1000, z / 1000)),
    );
    const chapa = new THREE.ExtrudeGeometry(perfil, { depth: 0.004, bevelEnabled: false });
    for (const x of [-310, 306]) {
      const m = malla(chapa, material.inox);
      m.position.x = x / 1000;
      m.rotation.y = Math.PI / 2;
      g.add(m);
      // Ranuras de ventilación.
      for (const y of [80, 300]) caja(g, [6, 130, 8], [x + 2, y, -175], material.negro);
    }
    tubo(g, [[-308, -30, 45], [-308, 430, 140], [-308, 520, 140], [308, 520, 140], [308, 430, 140], [308, -30, 45]], 10, material.inox);
    // Fondo, frente del fogón y base.
    caja(g, [620, 4, 380], [0, 518, -240], material.inox);
    caja(g, [620, 4, 150], [0, -30, -240], material.inox);
    caja(g, [612, 546, 4], [0, 245, -240], material.inoxOscuro);
    caja(g, [600, 500, 4], [0, 250, -205], material.negro);
    // Carbón encendido.
    const trozo = trozoCarbon(0.022);
    [material.brasa, material.brasaSuave, material.carbon].forEach((mat, k) => {
      const brasas = new THREE.InstancedMesh(trozo, mat, 55);
      const t = new THREE.Object3D();
      for (let i = 0; i < 55; i++) {
        const n = i + k * 300;
        t.position.copy(punto([-260 + azar(n) * 520, 60 + azar(n + 0.3) * 380, -188 + azar(n + 0.6) * 14]));
        t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
        t.scale.setScalar(0.5 + azar(n + 3) * 0.7);
        t.updateMatrix();
        brasas.setMatrixAt(i, t.matrix);
      }
      g.add(brasas);
    });
    // Apoyos de la rejilla.
    for (const x of [-303, 303]) caja(g, [10, 500, 8], [x, 250, -10], material.inox);
    // Estructura de patas, travesaños y ruedas. El piso está a -905 mm.
    for (const x of [-295, 295])
      for (const y of [-10, 500]) {
        caja(g, [28, 28, 610], [x, y, -850], material.inox, 3);
        barra(g, [x - 12, y, -872], [x + 12, y, -872], 66, material.negro, 20);
        caja(g, [34, 34, 12], [x, y, -852], material.inoxOscuro);
      }
    for (const x of [-295, 295]) caja(g, [22, 510, 22], [x, 245, -660], material.inox, 3);
    caja(g, [590, 22, 22], [0, 500, -660], material.inox, 3);
    for (const y of [-10, 500]) caja(g, [618, 28, 24], [0, y, -264], material.inox, 3);
    // Manilla lateral.
    tubo(g, [[-310, 150, -225], [-355, 150, -225], [-355, 300, -225], [-310, 300, -225]], 14, material.inox);
    return g;
  },
};
