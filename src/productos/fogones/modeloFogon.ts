import type { Modelo } from '../parrilla/modelos';
import type { Encuadre } from '../../comun/escena/escena';
import { lugares } from '../parrilla/escenarios/lugares';
import { SUELO } from './formas';
import { origami } from './origami';
import { zen } from './zen';
import { nativo } from './nativo';
import { lounge } from './lounge';
import { social } from './social';
import { refugio } from './refugio';
import { zeroInox } from './zeroInox';

export const fogones = [origami, zen, nativo, lounge, social, refugio, zeroInox];

// Cómo se mide, se encuadra y se nombra cada fogón.
export function fichaFogon(codigo: string) {
  const f = fogones.find((x) => x.pieza.codigo === codigo)!;
  const [ancho, fondo, alto] = f.pieza.medidas;
  const cm = (mm: number) => Math.round(mm / 10);
  const alta = alto > 1000;
  const retrato: Encuadre = {
    direccion: alta ? [0.38, 0.22, 0.9] : [0.34, 0.52, 0.8],
    mira: [0, (SUELO + alto / 2) / 1000, 0],
    distancia: alta ? 4.4 : 2.1 + ancho / 1000,
  };
  return {
    detalle: `Fogón ${f.pieza.nombre} · ${f.redondo ? `${cm(ancho)} cm de diámetro` : `${cm(ancho)} × ${cm(fondo)} cm`}`,
    superficie: [ancho / 1000, fondo / 1000] as [number, number],
    alto: alto / 1000,
    fuego: (SUELO + f.brasas + 60) / 1000,
    circular: f.redondo,
    retrato,
  };
}

const inicial = fichaFogon('F05');

export const modeloFogon: Modelo = {
  id: 'fogon',
  fogon: true,
  opciones: fogones.map((f) => f.pieza),
  accesorios: fogones.flatMap((f) => f.accesorios),
  ocultos: fogones.flatMap((f) => f.accesorios.filter((a) => !f.puestos.includes(a.codigo)).map((a) => a.codigo)),
  espacios: [[0, 0, SUELO]],
  seleccion: [social.pieza],
  nombre: 'Fogón',
  ...lugares.fogon,
  libre: true,
  ...inicial,
};
