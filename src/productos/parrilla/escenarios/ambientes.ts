import type { Ambiente } from '../../../comun/escena/escena';
import { rustico } from './rustico';
import { moderno } from './moderno';

// Cada ambiente se arma recién cuando se elige.
export const ambientes: Ambiente[] = [
  { id: 'rustico', nombre: 'Rústico', crear: rustico },
  { id: 'moderno', nombre: 'Moderno', crear: moderno },
];
