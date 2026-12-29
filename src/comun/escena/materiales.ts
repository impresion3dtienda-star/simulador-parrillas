import * as THREE from 'three';
import { carbon, metal } from './desgaste';
import { superficie } from './superficies';

function lienzo(ancho: number, alto: number, pintar: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  pintar(canvas.getContext('2d')!);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.anisotropy = 8;
  return textura;
}

// Números "al azar" que salen siempre iguales.
export const azar = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

function granos(c: CanvasRenderingContext2D, lado: number, cuantos: number, alfa: number) {
  for (let i = 0; i < cuantos; i++) {
    c.fillStyle = `rgba(${azar(i) > 0.5 ? '255,255,255' : '0,0,0'},${alfa})`;
    c.fillRect(azar(i + 1) * lado, azar(i + 2.5) * lado, 1 + azar(i + 3) * 2, 1 + azar(i + 4) * 2);
  }
}

const vetas = lienzo(512, 512, (c) => {
  c.fillStyle = '#80502e';
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = azar(i) * 512;
    c.strokeStyle = i % 3 ? 'rgba(50,24,10,0.25)' : 'rgba(200,145,90,0.22)';
    c.lineWidth = 1 + (i % 4);
    c.beginPath();
    c.moveTo(x, 0);
    c.bezierCurveTo(x + 14, 170, x - 14, 340, x, 512);
    c.stroke();
  }
});

const refractarioTextura = lienzo(256, 256, (c) => {
  c.fillStyle = '#ab967c';
  c.fillRect(0, 0, 256, 256);
  granos(c, 256, 2600, 0.14);
});

// Acero corten: óxido disparejo.
const oxido = lienzo(256, 256, (c) => {
  c.fillStyle = '#84452a';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = `rgba(${['150,82,42', '86,40,24', '176,104,54'][i % 3]},0.16)`;
    c.beginPath();
    c.arc(azar(i) * 256, azar(i + 5) * 256, 4 + azar(i + 7) * 20, 0, 7);
    c.fill();
  }
  granos(c, 256, 1500, 0.08);
});

const estandar = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

export const material = {
  inox: metal(estandar({ color: '#aeb1b2', metalness: 1, roughness: 0.33 }), 0.16, 0.1, 0.05, 0.22),
  inoxOscuro: metal(estandar({ color: '#8b9093', metalness: 1, roughness: 0.4 }), 0.16, 0.1, 0.05, 0.25),
  // Pintura para alta temperatura: opaca, con poro fino.
  grafito: metal(estandar({ color: '#2b2d2f', metalness: 0.15, roughness: 0.6 }), 0.14, 0.14, 0.07, 0),
  // Fierro curado con aceite, con manchas de uso.
  fierro: metal(estandar({ color: '#4b4744', metalness: 0.75, roughness: 0.46 }), 0.26, 0.28, 0.09, 0.1),
  negro: metal(estandar({ color: '#131415', metalness: 0.1, roughness: 0.62 }), 0.14, 0.1, 0.04, 0),
  madera: estandar({ map: vetas, roughness: 0.55 }),
  refractario: estandar({ map: refractarioTextura, roughness: 0.95 }),
  junta: estandar({ color: '#6b6055', roughness: 1 }),
  carbon: carbon(estandar({ roughness: 0.95 }), 0.12, 0.7),
  brasa: carbon(estandar({ roughness: 1 }), 3.4, 0.8),
  brasaSuave: carbon(estandar({ roughness: 1 }), 1.7, 1),
  cuerda: estandar({ color: '#d9c7a0', roughness: 0.85 }),
  blanco: estandar({ color: '#e9e6df', roughness: 0.7 }),
  obra: estandar({ color: '#e0d6c2', roughness: 0.92 }),
  corten: estandar({ map: oxido, metalness: 0.25, roughness: 0.85 }),
  arena: estandar({ color: '#a3947a', metalness: 0.3, roughness: 0.6 }),
  bronce: estandar({ color: '#b07a3c', metalness: 0.95, roughness: 0.35 }),
  carne: superficie.carne(),
};
