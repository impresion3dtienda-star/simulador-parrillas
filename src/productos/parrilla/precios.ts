// PRECIOS DE EJEMPLO en pesos chilenos. Cambiar por los reales.
// La página es pública: poner solo precios de venta, nunca costos.
export const precios: Record<string, number> = {
  // Base de cada modelo
  'Q-001': 450000, // Empotrada: bandeja y bastidor
  'M-001': 320000, // Móvil: cuerpo con patas y ruedas
  'C-001': 690000, // Circular 360: brasero, pedestal y ruedas

  // Piezas de cada espacio
  'Q-002': 45000, // Rejilla de varillas redondas
  'Q-003': 65000, // Rejilla de perfiles en V
  'Q-004': 18000, // Canaleta (va con cada rejilla en V)
  'Q-008': 120000, // Rodillos giratorios
  'Q-009': 55000, // Canastillo
  'Q-010': 60000, // Plancha lisa

  // Accesorios
  'Q-005': 140000, // Elevador con manivela
  'Q-006': 280000, // Campana
  'Q-007': 190000, // Espiedo motorizado
  'Q-011': 70000, // Mesón de madera

  // Circular 360: sectores
  'C-006': 75000, // Rejilla radial
  'C-007': 85000, // Plancha
  'C-008': 90000, // Canastillo
  'C-009': 150000, // Rodillos

  // Circular 360: accesorios
  'C-003': 45000, // Bandeja inferior
  'C-004': 40000, // Cajón de cenizas
  'C-010': 50000, // Media luna
  'C-011': 190000, // Espiedo
  'C-012': 220000, // Domo Halo con ganchos
  'C-014': 75000, // Mesón lateral
  'C-015': 150000, // Elevador
  'C-017': 65000, // Tridente con anclaje
};

// Número que recibe las cotizaciones (código de país, sin + ni espacios).
export const whatsapp = '56920176321';
