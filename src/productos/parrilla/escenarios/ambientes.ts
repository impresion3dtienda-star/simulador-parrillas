import type { Ambiente } from '../../../comun/escena/escena';
import { terreno } from './terreno';
import { moderno } from './moderno';
import { clasico } from './clasico';

// Cada ambiente se arma recién cuando se elige.
export const ambientes: Ambiente[] = [
  { id: 'rustico', nombre: 'Rústico', crear: terreno },
  { id: 'moderno', nombre: 'Moderno', crear: moderno },
  { id: 'clasico', nombre: 'Clásico', crear: clasico },
];
