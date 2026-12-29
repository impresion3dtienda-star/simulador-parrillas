import type { Material } from 'three';
import { crearObra, type Obra } from '../../../comun/escena/obra';
import { azar, material } from '../../../comun/escena/materiales';

const tonos = ['#e6dfd4', '#d6cdc1', '#efe8dd', '#c2b3a4', '#dbd0c2'].map((color) => {
  const m = material.refractario.clone();
  m.color.set(color).multiplyScalar(1.1);
  return m;
});

// Obra donde va la empotrada: mismas medidas en todos los ambientes, cambia el material.
export function hogar(o: Obra, cuerpo: Material, tapa: Material, respaldo?: Material) {
  const { caja } = o;
  caja(0.93, 0.67, 0.62, cuerpo, 0, 0.03, -0.27);
  for (const l of [-1, 1]) {
    caja(0.12, 0.985, 0.68, cuerpo, l * 0.525, 0.03, -0.3);
    caja(0.15, 0.035, 0.7, tapa, l * 0.525, 0.985, -0.3);
    caja(0.02, 0.3, 0.6, material.refractario, l * 0.466, 0.7, -0.27);
  }
  if (respaldo) return void caja(0.93, 1.14, 0.05, respaldo, 0, 0.7, -0.675);
  // Mezcla entre los ladrillos.
  caja(0.925, 1.132, 0.036, material.junta, 0, 0.7, -0.678, 0.002);
  for (let f = 0; f < 10; f++)
    for (let i = 0; i < 5; i++) {
      const corrido = f % 2 ? 0.094 : 0;
      const izq = Math.max(-0.465, -0.465 + i * 0.188 - corrido), der = Math.min(0.465, -0.465 + (i + 1) * 0.188 - corrido);
      if (der - izq > 0.03)
        caja(der - izq - 0.006, 0.108, 0.05, tonos[Math.floor(azar(i * 7 + f * 3) * 5)], (izq + der) / 2, 0.7 + f * 0.114, -0.675, 0.004);
    }
}

// Pedestal del mesón auxiliar: va y viene con esa pieza.
export function pedestal(m: Material) {
  const o = crearObra();
  o.caja(0.4, 0.21, 0.4, m, 0.815, 0.695, -0.25);
  return o.grupo;
}
