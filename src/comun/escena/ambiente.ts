import * as THREE from 'three';
import { azar, material, texturaLadrillo, texturaPorcelanato } from './materiales';
import { crearTerraza } from './terraza';

const PISO = -0.905; // el piso queda 70 cm bajo el fogón

function caja(ancho: number, alto: number, fondo: number, mat: THREE.Material,
  x: number, y: number, z: number) {
  const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), mat);
  malla.position.set(x, y, z);
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}

// Quincho de obra, como los que se instalan: sirve de referencia de tamaño.
export function crearQuincho() {
  const grupo = new THREE.Group();
  const porcelanato = texturaPorcelanato();
  porcelanato.repeat.set(2, 3);
  const muro = new THREE.MeshStandardMaterial({ map: porcelanato, roughness: 0.75 });
  const cubierta = new THREE.MeshStandardMaterial({ color: '#3a302a', roughness: 0.5 });
  const ladrillo = texturaLadrillo();
  ladrillo.repeat.set(2, 1);

  const soporte = caja(0.4, 0.26, 0.4, material.obra, 0.815, -0.13, -0.25);
  const terraza = crearTerraza(PISO);
  const obra = new THREE.Group();
  grupo.add(terraza);
  grupo.add(obra);

  obra.add(
    caja(3.4, 2.6, 0.1, muro, 0.2, PISO + 1.3, -0.75),
    // Base bajo el fogón.
    caja(0.93, 0.7, 0.62, material.obra, 0, PISO + 0.35, -0.27),
  );
  // Costados de obra blanca, forrados por dentro con refractario.
  for (const lado of [-1, 1]) {
    obra.add(
      caja(0.12, 1.005, 0.68, material.obra, lado * 0.525, PISO + 0.5025, -0.3),
      caja(0.02, 0.305, 0.6, material.refractario, lado * 0.466, -0.052, -0.27),
    );
  }
  // Fondo de ladrillo refractario, en palmetas de distintos tonos.
  const tonos = ['#d9c7a5', '#d0b990', '#dfd0b0', '#c4a077', '#d6c29c'].map(
    (color) => new THREE.MeshStandardMaterial({ color, map: material.refractario.map, roughness: 0.95 }),
  );
  for (let i = 0; i < 12; i++)
    for (let f = 0; f < 5; f++) {
      const mat = tonos[Math.floor(azar(i * 7 + f) * tonos.length)];
      obra.add(caja(0.076, 0.228, 0.04, mat, -0.429 + i * 0.078, -0.085 + f * 0.23, -0.68));
    }
  // Mesones laterales con puertas de celosía.
  for (const [x, ancho] of [[-0.86, 0.55], [0.91, 0.65]]) {
    obra.add(
      caja(ancho, 0.62, 0.66, material.obra, x, PISO + 0.31, -0.31),
      caja(ancho + 0.02, 0.04, 0.72, cubierta, x, PISO + 0.64, -0.3),
    );
    for (let i = 0; i < 9; i++)
      obra.add(caja(ancho - 0.12, 0.022, 0.012, material.blanco, x, PISO + 0.12 + i * 0.05, 0.026));
  }
  // Saco de carbón.
  const papel = new THREE.MeshStandardMaterial({ color: '#9a7b55', roughness: 1 });
  obra.add(
    caja(0.26, 0.36, 0.16, papel, -0.88, PISO + 0.84, -0.4),
    caja(0.265, 0.12, 0.165, material.negro, -0.88, PISO + 0.85, -0.4),
  );

  const piso = new THREE.Mesh(
    new THREE.CircleGeometry(14, 64),
    new THREE.MeshStandardMaterial({ color: '#3a3b3d', roughness: 1 }),
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = PISO;
  piso.receiveShadow = true;
  return { grupo, soporte, piso };
}

function rotulo(texto: string, x: number, y: number, z: number) {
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
