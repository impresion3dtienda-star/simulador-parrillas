import * as THREE from 'three';
import type { Pieza } from '../../../comun/pieza';
import { barra, caja, malla, punto } from '../../../comun/escena/formas';
import { trozoCarbon } from '../../../comun/escena/desgaste';
import { azar, material } from '../../../comun/escena/materiales';
import { arco, I, polar, R } from './sector';

export const brasero: Pieza = {
  codigo: 'C-001',
  nombre: 'Brasero circular con pedestal y ruedas',
  medidas: [1100, 1100, 905],
  encaje: { tipo: 'fija', posicion: [0, 0, 0] },
  forma() {
    const g = new THREE.Group();
    // Plato del brasero, torneado.
    const perfil = [[0, -220], [275, -220], [545, -42], [548, -4], [536, -4], [534, -40], [270, -208], [0, -208]]
      .map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000));
    const chapa = material.grafito.clone();
    chapa.side = THREE.DoubleSide;
    g.add(malla(new THREE.LatheGeometry(perfil, 72), chapa));
    arco(g, R - 6, 0, 360, -2, 20, material.fierro);
    arco(g, I, 0, 360, -8, 16, material.fierro);
    for (const a of [0, 90, 180, 270]) barra(g, polar(I, a, -8), polar(R - 12, a, -8), 14, material.fierro);
    // Rejilla interior para las brasas y carbón encendido.
    for (let x = -180; x <= 180; x += 30) {
      const y = Math.sqrt(200 * 200 - x * x);
      barra(g, [x, -y, -178], [x, y, -178], 8, material.fierro, 8);
    }
    arco(g, 200, 0, 360, -178, 12, material.fierro);
    const trozo = trozoCarbon(0.022);
    [material.brasa, material.brasaSuave, material.carbon].forEach((mat, k) => {
      const brasas = new THREE.InstancedMesh(trozo, mat, 90);
      const t = new THREE.Object3D();
      for (let i = 0; i < 90; i++) {
        const n = i + k * 400;
        t.position.copy(punto(polar(Math.sqrt(azar(n)) * 215, azar(n + 0.3) * 360, -165 + azar(n + 0.6) * 20)));
        t.rotation.set(azar(n + 1) * 6, azar(n + 2) * 6, 0);
        t.scale.setScalar(0.5 + azar(n + 3) * 0.7);
        t.updateMatrix();
        brasas.setMatrixAt(i, t.matrix);
      }
      g.add(brasas);
    });
    // Pedestal cilíndrico, abierto al frente.
    const casco = material.grafito.clone();
    casco.side = THREE.DoubleSide;
    const tubular = malla(
      new THREE.CylinderGeometry(0.302, 0.302, 0.6, 48, 1, true, (62 * Math.PI) / 180, (236 * Math.PI) / 180),
      casco,
    );
    tubular.position.y = -0.52;
    g.add(tubular);
    for (const z of [-835, -220]) barra(g, [0, 0, z], [0, 0, z + 12], 610, material.grafito, 48);
    for (const a of [0, 120, 240]) barra(g, polar(290, a, -830), polar(290, a, -215), 18, material.fierro);
    // Ruedas con freno.
    for (const a of [45, 135, 225, 315]) {
      const [x, y] = polar(228, a);
      caja(g, [56, 54, 8], [x, y, -843], material.inoxOscuro);
      caja(g, [36, 30, 28], [x, y, -871], material.inoxOscuro, 4);
      barra(g, [x - 14, y, -876], [x + 14, y, -876], 58, material.negro, 20);
    }
    return g;
  },
};
