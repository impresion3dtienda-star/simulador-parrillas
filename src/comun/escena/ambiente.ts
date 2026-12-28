import * as THREE from 'three';

export function rotulo(texto: string, x: number, y: number, z: number, fondo = '#e8702a', tinta = '#fff') {
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d')!, letra = '600 40px system-ui';
  // El ancho se ajusta al texto.
  c.font = letra;
  const ancho = Math.max(256, Math.ceil(c.measureText(texto).width) + 56);
  canvas.width = ancho;
  canvas.height = 80;
  c.fillStyle = fondo;
  c.beginPath();
  c.roundRect(4, 4, ancho - 8, 72, 36);
  c.fill();
  c.fillStyle = tinta;
  c.font = letra;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, ancho / 2, 42);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthTest: false }));
  etiqueta.position.set(x, y, z);
  etiqueta.scale.set((0.17 * ancho) / 256, 0.053, 1);
  return etiqueta;
}

// Etiqueta de medida: blanca y del mismo tamaño en pantalla, de lejos o de cerca.
function cota(texto: string, x: number, y: number, z: number) {
  const e = rotulo(texto, x, y, z, '#ffffff', '#1a1a1a');
  e.material.sizeAttenuation = false;
  e.renderOrder = 6;
  return e;
}

// Cota del diámetro, para las parrillas circulares.
export function crearDiametro(diametro: number) {
  const r = diametro / 2;
  const puntos = [[-r, 0, r + 0.06], [r, 0, r + 0.06], [-r, 0, 0], [-r, 0, r + 0.09], [r, 0, 0], [r, 0, r + 0.09]]
    .map(([a, b, c]) => new THREE.Vector3(a, b, c));
  const grupo = new THREE.Group();
  grupo.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(puntos),
      new THREE.LineBasicMaterial({ color: '#ffffff', depthTest: false }),
    ),
    cota(`Diámetro ${Math.round(diametro * 100)} cm`, 0, 0, r + 0.1),
  );
  return grupo;
}

// Cotas de la superficie de cocción (metros).
export function crearMedidas(ancho: number, fondo: number) {
  const x = ancho / 2;
  const puntos = [
    [-x, 0, 0.11], [x, 0, 0.11], [-x, 0, 0.08], [-x, 0, 0.14], [x, 0, 0.08], [x, 0, 0.14],
    [-x - 0.12, 0, 0], [-x - 0.12, 0, -fondo], [-x - 0.15, 0, 0], [-x - 0.09, 0, 0],
    [-x - 0.15, 0, -fondo], [-x - 0.09, 0, -fondo],
  ].map(([a, b, c]) => new THREE.Vector3(a, b, c));
  const grupo = new THREE.Group();
  grupo.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(puntos),
      new THREE.LineBasicMaterial({ color: '#ffffff', depthTest: false }),
    ),
    cota(`Ancho ${Math.round(ancho * 100)} cm`, 0, 0, 0.15),
    cota(`Fondo ${Math.round(fondo * 100)} cm`, -x - 0.14, 0.01, -fondo / 2),
  );
  return grupo;
}
