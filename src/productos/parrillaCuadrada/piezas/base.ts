import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto, type P } from '../../../comun/escena/formas';
import { trozoCarbon } from '../../../comun/escena/desgaste';
import { azar, material } from '../../../comun/escena/materiales';
import { desdePiso, LADO, PATA } from '../medidas';

// Reúne las piezas 01 a 05 del archivo: patas, caja de fuego, rejilla de brasas, cenicero y encajes.
export const base: Pieza = {
  codigo: 'P360-65-01',
  nombre: 'Base cuadrada con caja de fuego y cenicero',
  medidas: [660, 660, 800],
  encaje: { tipo: 'fija', posicion: desdePiso(0, 0, 0) },
  forma() {
    const g = new THREE.Group();
    const m = material.grafito, W = LADO, a = PATA, lados = [-1, 1];
    for (const x of [-a, a]) for (const y of [-a, a]) {
      caja(g, [40, 40, 610], [x, y, 0], m, 3);
      caja(g, [60, 60, 3], [x, y, 0], m, 1);
    }
    for (const s of lados) {
      caja(g, [W - 90, 30, 30], [0, s * a, 580], m);
      caja(g, [30, W - 90, 30], [s * a, 0, 580], m);
      caja(g, [25, W - 90, 25], [s * a, 0, 155], m);
    }

    // Caja de fuego. El frente es más bajo abajo, para que entre el cenicero.
    caja(g, [W, 3, 190], [0, W / 2 - 1.5, 610], m, 1);
    caja(g, [W, 3, 140], [0, -W / 2 + 1.5, 660], m, 1);
    for (const s of lados) {
      caja(g, [50, 3, 50], [s * (W / 2 - 25), -W / 2 + 1.5, 610], m, 1);
      // Costados con tres entradas de aire: se ven como ranuras oscuras.
      caja(g, [3, W - 6, 190], [s * (W / 2 - 1.5), 0, 610], m, 1);
      for (const y of [-W / 4, 0, W / 4]) caja(g, [1, 30, 15], [s * (W / 2 + 0.4), y, 625], material.negro, 0.3);
      caja(g, [W, 20, 5], [0, s * (W / 2 - 10), 795], m, 1);
      caja(g, [20, W - 40, 5], [s * (W / 2 - 10), 0, 795], m, 1);
      caja(g, [20, W - 20, 5], [s * (W - 90) / 2, 0, 668], m, 1);
    }

    // Rejilla de brasas y carbón encendido.
    const dentro = W - 90;
    for (const s of lados) caja(g, [dentro, 12, 8], [0, s * (dentro / 2 - 6), 673], material.fierro, 1);
    for (let x = -dentro / 2 + 8; x < dentro / 2 - 5; x += 20)
      barra(g, [x, -dentro / 2 + 12, 677], [x, dentro / 2 - 12, 677], 10, material.fierro, 8);
    const trozo = trozoCarbon(0.024), t = new THREE.Object3D();
    [material.brasa, material.brasaSuave, material.carbon].forEach((mat, k) => {
      const brasas = new THREE.InstancedMesh(trozo, mat, 80);
      for (let i = 0; i < 80; i++) {
        const n = i + k * 300;
        const p: P = [(azar(n) - 0.5) * 500, (azar(n + 0.3) - 0.5) * 500, 696 + azar(n + 0.6) * 22];
        t.position.copy(punto(p));
        t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
        t.scale.setScalar(0.5 + azar(n + 3) * 0.8);
        t.updateMatrix();
        brasas.setMatrixAt(i, t.matrix);
      }
      g.add(brasas);
    });

    // Cajón de cenizas con su tirador.
    caja(g, [546, 540, 3], [0, 0, 617], material.inoxOscuro, 1);
    caja(g, [570, 4, 45], [0, -W / 2 - 2, 613], material.inox, 1);
    for (const x of [-45, 45]) caja(g, [10, 14, 10], [x, -W / 2 - 9, 632], material.inoxOscuro, 1);
    caja(g, [100, 12, 10], [0, -W / 2 - 18, 632], material.inoxOscuro, 3);

    // Encajes donde entran los postes del marco.
    for (const x of [-a, a]) for (const y of [-a, a]) {
      for (const s of lados) {
        caja(g, [36, 2, 85], [x, y + s * 17, 715], m, 0.6);
        caja(g, [2, 36, 85], [x + s * 17, y, 715], m, 0.6);
      }
    }
    // Fondo oscuro bajo las brasas, para que no se vea el piso a través.
    const fondo = malla(new THREE.PlaneGeometry(0.54, 0.54), material.negro);
    fondo.rotation.x = -Math.PI / 2;
    fondo.position.copy(punto([0, 0, 621]));
    g.add(fondo);
    return g;
  },
};
