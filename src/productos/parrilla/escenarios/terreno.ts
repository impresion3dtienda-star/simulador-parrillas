import * as THREE from 'three';
import { crearObra, PISO, type Terreno } from '../../../comun/escena/obra';
import { mapear, superficie as s } from '../../../comun/escena/superficies';
import { arbol, arbusto, coiron, lavanda, prado } from '../../../comun/escena/natura';
import { azar } from '../../../comun/escena/materiales';
import { fundir } from '../../../comun/escena/fundir';
import { armarRincones } from './lugares';
import { pedestal } from './hogar';
import { quincho } from './quincho';
import { patio } from './patio';
import { fogon } from './fogon';

// Ambiente rústico: un solo terreno con los tres rincones.
export function terreno(): Terreno {
  const o = crearObra();
  o.disco(80, s.pasto(), 0);
  // Patio de gravilla que une los tres rincones, con un sendero de lajas al centro.
  const patioComun = new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2).scale(9.3, 1, 5.6);
  o.poner(mapear(patioComun, s.gravilla()), s.gravilla(), 0.4, 0.005, 2.7).castShadow = false;
  o.caja(2.3, 0.02, 6.4, s.lajas(), 0, 0, 5.2);
  o.sumar(prado(PISO, 15, (x, z) =>
    ((x - 0.4) / 9.4) ** 2 + ((z - 2.7) / 5.7) ** 2 > 1 && !(Math.abs(x) < 1.2 && z > 0)));

  const techo = armarRincones(o, { empotrada: quincho, movil: patio, circular: fogon });

  // Árboles y arbustos rodean el patio; el de la izquierda da sombra de hojas a la móvil.
  o.sumar(
    arbol(-9.6, PISO, 5, 4.4, 91, true), arbol(-6.6, PISO, -3.2, 5, 41), arbol(-1.6, PISO, -4.2, 5.4, 43),
    arbol(3.9, PISO, -3, 4.6, 42, true), arbol(9.4, PISO, -1.6, 5.2, 132),
  );
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (0.04 + (i / 15) * 0.92), r = 1.12 + azar(i) * 0.08;
    const x = 0.4 + Math.cos(a) * 9.3 * r, z = 2.7 - Math.sin(a) * 5.6 * r;
    if (Math.abs(x) < 2.9 && z > -2.4) continue;
    o.sumar(i % 3 === 0 ? coiron(x, PISO, z, 0.9, 200 + i) : arbusto(x, PISO, z, 0.5 + azar(i + 4) * 0.25, 200 + i));
  }
  for (const l of [-1, 1])
    for (let i = 0; i < 5; i++) o.sumar(lavanda(l * 1.42, PISO, 3.6 + i * 0.62, 0.2, 230 + i + l * 9));

  fundir(techo.objeto);
  fundir(o.grupo, techo.objeto);

  return {
    grupo: o.grupo, techo, soporte: pedestal(s.ladrillo()),
    sol: { desde: [2.6, 4.4, 5.2], color: '#ffe2c0', fuerza: 3.9 },
    contraluz: { desde: [4, 3, -2], color: '#d8dff5', fuerza: 0.6 },
    cielo: { cenit: '#4577ad', horizonte: '#e3d6c4', resplandor: '#ffd3a0', cerros: '#66728c', suelo: '#7c766a', nubes: 0.7, fuerza: 1.1 },
    ambiente: 0.75, exposicion: 0.78,
  };
}
