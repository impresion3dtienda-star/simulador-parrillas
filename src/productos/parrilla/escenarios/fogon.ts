import * as THREE from 'three';
import { PISO, type Obra } from '../../../comun/escena/obra';
import { mapear, superficie as s } from '../../../comun/escena/superficies';
import { coiron, lavanda } from '../../../comun/escena/natura';
import { azar } from '../../../comun/escena/materiales';

// Circular: plazoleta de piedra para sentarse alrededor del fuego, al anochecer.
export function fogon(o: Obra) {
  const { caja, cilindro, disco, poner } = o;
  const vieja = s.maderaVieja(), roble = s.roble();
  const en = (r: number, grados: number): [number, number] => {
    const a = (grados * Math.PI) / 180;
    return [r * Math.cos(a), -r * Math.sin(a)]; // 90° = al fondo
  };

  disco(2.75, s.lajas(), 0.012);
  // Borde de adoquines.
  for (let i = 0; i < 62; i++) {
    const a = (i / 62) * 360, [x, z] = en(2.82, a);
    const p = caja(0.13 + azar(i) * 0.03, 0.05 + azar(i + 5) * 0.02, 0.255, s.piedra(), x, 0, z, 0.02);
    p.rotation.y = (a * Math.PI) / 180;
  }

  // Asiento curvo de piedra con cubierta de madera.
  const desde = 28, hasta = 152, r1 = 2.0, r2 = 2.5;
  const forma = new THREE.Shape();
  forma.absarc(0, 0, r2, (desde * Math.PI) / 180, (hasta * Math.PI) / 180, false);
  forma.absarc(0, 0, r1, (hasta * Math.PI) / 180, (desde * Math.PI) / 180, true);
  const muro = new THREE.ExtrudeGeometry(forma, { depth: 0.4, bevelEnabled: false, curveSegments: 48 });
  muro.rotateX(-Math.PI / 2);
  poner(mapear(muro, s.piedra()), s.piedra(), 0, 0, 0);
  const tablas = 40;
  for (let i = 0; i < tablas; i++) {
    const a = desde + ((i + 0.5) / tablas) * (hasta - desde), [x, z] = en(2.25, a);
    const t = caja(0.56, 0.05, 0.112, roble, x, 0.4, z, 0.01);
    t.rotation.y = (a * Math.PI) / 180;
  }
  // Cojines y manta de lana.
  for (const [a, color, giro] of [[52, '#a4502f', 0.3], [61, '#d8c8a8', -0.2], [118, '#7a7a55', 0.2], [127, '#c98d4a', -0.35]] as const) {
    const [x, z] = en(2.34, a);
    const c = caja(0.42, 0.4, 0.15, o.liso(color), x, 0.45, z, 0.07);
    c.rotation.set(-0.25, (a - 90) * (Math.PI / 180) + giro * 0.4, 0, 'YXZ');
  }

  // Troncos para sentarse y barril con vino.
  for (const [a, r, alto] of [[4, 2.15, 0.43], [-13, 2.3, 0.38], [176, 2.15, 0.44], [195, 2.3, 0.4]]) {
    const [x, z] = en(r, a);
    cilindro(0.2, 0.22, alto, s.corteza(), x, 0.01, z, 28);
    cilindro(0.185, 0.185, 0.008, roble, x, alto + 0.008, z, 28);
  }
  const [bx, bz] = en(2.05, 21);
  o.barril(bx, 0.01, bz, 0.72);
  o.botella(bx - 0.05, 0.615, bz - 0.04);
  o.copa(bx + 0.08, 0.615, bz + 0.02);
  o.copa(bx - 0.02, 0.615, bz + 0.09);

  // Postes con guirnaldas de luces.
  const postes = [[2.98, 20], [2.98, 66], [2.98, 114], [2.98, 160]].map(([r, a]) => en(r, a));
  for (const [x, z] of postes) cilindro(0.045, 0.06, 2.75, vieja, x, 0, z, 14);
  const punta = ([x, z]: [number, number]): [number, number, number] => [x, 2.68, z];
  for (let i = 0; i < 3; i++) o.guirnalda(punta(postes[i]), punta(postes[i + 1]), 0.42, 8);
  // Faroles en el suelo y sobre el asiento.
  for (const [a, r, y, t] of [[90, 2.25, 0.45, 1.3], [33, 2.25, 0.45, 1.05], [147, 2.25, 0.45, 1.05], [215, 2.4, 0.012, 1.5], [-35, 2.4, 0.012, 1.5]]) {
    const [x, z] = en(r, a);
    o.farol(x, y, z, t);
  }
  o.luz(0, 1.6, -1.6, 2.4, 4);

  // Pastos altos y lavandas detrás del asiento.
  for (let i = 0; i < 17; i++) {
    const a = 18 + i * 9, [x, z] = en(2.98 + azar(i) * 0.3, a);
    o.sumar(i % 4 === 2 ? lavanda(x, PISO, z, 0.26, 100 + i) : coiron(x, PISO, z, 0.75 + azar(i + 3) * 0.4, 100 + i));
  }
}
