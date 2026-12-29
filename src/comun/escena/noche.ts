// La versión de noche de cualquier ambiente: mismo escenario, otra luz.
import * as THREE from 'three';
import type { Terreno } from './obra';

type Luz = Pick<Terreno, 'sol' | 'contraluz' | 'cielo' | 'ambiente' | 'exposicion'>;

export const NOCHE: Luz = {
  // La luna alumbra desde atrás; por delante queda una luz azul muy suave para que se distinga todo.
  sol: { desde: [-3.4, 5, -3.6], color: '#a9c0f0', fuerza: 0.9 },
  contraluz: { desde: [2.5, 4, 5], color: '#a3b4dc', fuerza: 0.85 },
  cielo: {
    cenit: '#0b1737', horizonte: '#33466f', resplandor: '#5c6f9c', cerros: '#121b33', suelo: '#10141f',
    nubes: 0.25, fuerza: 0.55, bruma: 0.25, luna: [-0.13, 0.2, -0.97],
  },
  ambiente: 0.9, exposicion: 1,
};

// De noche mandan los faroles y las brasas. Se cambia la fuerza, no la cantidad de luces.
export function encender(donde: THREE.Object3D, noche: boolean, veces: number, alcance: number) {
  donde.traverse((o) => {
    const l = o as THREE.PointLight;
    if (!l.isPointLight) return;
    const dia = (l.userData.dia ??= { fuerza: l.intensity, alcance: l.distance, color: '#' + l.color.getHexString() });
    // Con el fuego más fuerte, el rojo se vuelve ámbar para no teñir todo.
    l.color.set(noche ? '#ff9a5a' : dia.color);
    l.intensity = dia.fuerza * (noche ? veces : 1);
    l.distance = dia.alcance * (noche ? alcance : 1);
  });
}
