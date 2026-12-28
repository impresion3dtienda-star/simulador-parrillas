import * as THREE from 'three';
import type { Pieza } from '../../comun/pieza';
import { crearObra } from '../../comun/escena/obra';
import { material } from '../../comun/escena/materiales';
import { hogar } from './escenarios/hogar';
import { contenidoEspacio } from './parrilla';
import type { Modelo } from './modelos';

// El producto completo como si fuera una sola pieza, para su imagen en el panel.
export function retrato(m: Modelo): Pieza {
  return {
    codigo: `retrato-${m.id}`,
    nombre: m.nombre,
    medidas: [0, 0, 0],
    encaje: { tipo: 'fija', posicion: [0, 0, 0] },
    forma() {
      const g = new THREE.Group();
      const poner = (p: Pieza, [x, y, z]: number[], giro = 0) => {
        const f = p.forma();
        f.position.set(x / 1000, z / 1000, -y / 1000);
        f.rotation.y = giro;
        g.add(f);
      };
      if (m.base) poner(m.base, m.base.encaje.tipo === 'fija' ? m.base.encaje.posicion : [0, 0, 0]);
      m.seleccion.forEach((pieza, i) =>
        contenidoEspacio(pieza).forEach((p) => poner(p, m.espacios[i], m.giros?.[i])));
      if (m.id === 'empotrada') {
        const obra = crearObra();
        hogar(obra, material.refractario, material.refractario);
        g.add(obra.grupo);
      }
      return g;
    },
  };
}
