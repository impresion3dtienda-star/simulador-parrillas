import * as THREE from 'three';
import type { Pieza, Punto } from '../../comun/pieza';
import { punto } from '../../comun/escena/formas';
import { SUELO } from './formas';

export interface Fogon {
  // El fogón armado, como lo elige el cliente.
  pieza: Pieza;
  accesorios: Pieza[];
  // Accesorios que parten puestos.
  puestos: string[];
  redondo: boolean;
  // Altura de las brasas sobre el suelo (mm).
  brasas: number;
}

// Junta la estructura y las brasas en un solo fogón.
export function armarFogon(
  codigo: string, nombre: string, medidas: Punto, estructura: Pieza[], fuego: { z: number; dibujar: (g: THREE.Group, z: number) => void },
  accesorios: Pieza[], puestos: string[], redondo = true,
): Fogon {
  return {
    accesorios, puestos, redondo, brasas: fuego.z,
    pieza: {
      codigo, nombre, medidas, encaje: { tipo: 'casete' },
      forma() {
        const g = new THREE.Group();
        for (const p of estructura) {
          const parte = p.forma();
          if (p.encaje.tipo === 'fija') {
            const [x, y, z] = p.encaje.posicion;
            parte.position.copy(punto([x, y, z - SUELO]));
          }
          g.add(parte);
        }
        fuego.dibujar(g, fuego.z);
        return g;
      },
    },
  };
}
