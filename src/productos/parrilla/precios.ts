// PRECIOS DE EJEMPLO en pesos chilenos. Cambiar por los reales.
// La página es pública: poner solo precios de venta, nunca costos.
export const precios: Record<string, number> = {
  // Base de cada modelo
  'Q-012': 165000, // Empotrada en ladrillo: solo bastidor
  'Q-001': 385000, // Empotrada con bandeja: bandeja, bastidor y patas
  'M-001': 297000, // Móvil: cuerpo con patas y ruedas
  'C-001': 690000, // Circular 360: brasero, pedestal y ruedas
  'P360-65-01': 390000, // Cuadrada 360: patas, caja de fuego, rejilla de brasas y cenicero

  // Piezas de cada espacio
  'Q-002': 49500, // Rejilla de varillas redondas
  'Q-003': 71500, // Rejilla de perfiles en V
  'Q-004': 11000, // Canaleta (va con cada rejilla en V)
  'Q-008': 132000, // Rodillos giratorios
  'Q-009': 60500, // Canastillo
  'Q-010': 66000, // Plancha lisa

  // Accesorios
  'Q-005': 132000, // Elevador con manivela
  'Q-005B': 132000, // El mismo, para la bandeja
  'Q-006': 209000, // Campana
  'Q-007': 132000, // Espiedo motorizado
  'Q-011': 77000, // Mesón de madera
  'Q-011B': 77000, // El mismo, con patas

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

  // Cuadrada 360: parrillas
  'P360-65-07': 45000, // Varillas
  'P360-65-09': 60000, // Perfiles en V
  'P360-65-08': 55000, // Plancha

  // Cuadrada 360: accesorios
  'P360-65-06': 85000, // Marco superior
  'P360-65-10': 15000, // Tres ganchos
  'P360-65-11': 18000, // Pincho para piña
  'P360-65-12': 75000, // Espiedo manual
  'P360-65-13': 35000, // Canastillo colgante
  'P360-65-14': 25000, // Soporte de olla

  // Fogones completos (estructura incluida)
  F01: 290000, // Origami
  F02: 420000, // Zen
  F03: 380000, // Nativo
  F04: 590000, // Lounge
  F05: 350000, // Social
  F06: 520000, // Refugio
  F07: 460000, // Zero Inox

  // Fogones: accesorios
  'F01-04': 55000, // Origami: parrilla
  'F01-05': 25000, // Origami: bandeja de cenizas
  'F01-06': 40000, // Origami: tapa
  'F02-05': 60000, // Zen: rejilla
  'F02-06': 35000, // Zen: acento bronce
  'F03-04': 70000, // Nativo: mini parrilla con brazo
  'F03-05': 55000, // Nativo: tapa
  'F04-04': 50000, // Lounge: tapa
  'F04-05': 65000, // Lounge: parrilla
  'F04-06': 45000, // Lounge: moldura bronce
  'F05-04': 85000, // Social: parrilla de brazo
  'F05-05': 75000, // Social: plancha
  'F05-06': 35000, // Social: soporte de olla
  'F05-07': 45000, // Social: canastillo
  'F06-05': 50000, // Refugio: rejilla
  'F06-06': 30000, // Refugio: bandeja
  'F07-06': 30000, // Zero Inox: bandeja
  'F07-07': 65000, // Zero Inox: parrilla
  'F07-08': 35000, // Zero Inox: banda bronce
  'F07-09': 95000, // Zero Inox: plancha anular
};

// DE EJEMPLO: instalación según el modelo. Se suma solo si el cliente la pide.
export const instalacion: Record<string, number> = {
  empotrada: 150000, // En ladrillo
  bandeja: 100000,
  movil: 40000,
  circular: 90000,
  cuadrada: 80000,
  fogon: 60000,
};

// Van en la cotización, el mensaje y el PDF. Por ahora, a revisar.
export const condiciones = [
  'Precios con IVA incluido.',
  'Entrega estimada: 7 días.',
  'Con despacho, o puedes retirarla.',
  'Garantía: 3 meses.',
  'Cotización válida por 30 días.',
  'Forma de pago: a coordinar.',
];

// Abono para reservar. Pegar el enlace de pago (Mercado Pago, Flow...) y el monto que cobra ese enlace.
// Mientras el enlace esté vacío, el botón "Pagar abono" no se muestra.
export const abono = { enlace: '', monto: 0 };

// Número que recibe las cotizaciones (código de país, sin + ni espacios).
export const whatsapp = '56945190307';
