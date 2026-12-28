import * as THREE from 'three';

export function rotulo(texto: string, x: number, y: number, z: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#e8702a';
  c.beginPath();
  c.roundRect(4, 4, 248, 72, 36);
  c.fill();
  c.fillStyle = '#fff';
  c.font = '600 40px system-ui';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 128, 42);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthTest: false }));
  etiqueta.position.set(x, y, z);
  etiqueta.scale.set(0.17, 0.053, 1);
  return etiqueta;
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
      new THREE.LineBasicMaterial({ color: '#e8702a', depthTest: false }),
    ),
    rotulo(`Ø ${Math.round(diametro * 100)} cm`, 0, 0, r + 0.1),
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
      new THREE.LineBasicMaterial({ color: '#e8702a', depthTest: false }),
    ),
    rotulo(`${ancho * 100} cm`, 0, 0, 0.15),
    rotulo(`${fondo * 100} cm`, -x - 0.14, 0.01, -fondo / 2),
  );
  return grupo;
}
