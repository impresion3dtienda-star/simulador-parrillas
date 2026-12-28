import * as THREE from 'three';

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
  c.fillStyle = '#b08a62';
  c.fillRect(0, 0, 256, 256);
  granos(c, 256, 2600, 0.14);
});

const cepillado = lienzo(256, 256, (c) => {
  c.fillStyle = '#909090';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    c.fillStyle = `rgba(${azar(i) > 0.5 ? '255,255,255' : '0,0,0'},0.12)`;
    c.fillRect(0, azar(i + 9) * 256, 256, 1);
  }
});
cepillado.colorSpace = THREE.NoColorSpace;

const estandar = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

export const material = {
  inox: estandar({ color: '#d9dcde', metalness: 1, roughness: 0.55, roughnessMap: cepillado }),
  inoxOscuro: estandar({ color: '#8b9093', metalness: 1, roughness: 0.4 }),
  grafito: estandar({ color: '#26282a', metalness: 0.55, roughness: 0.52 }),
  fierro: estandar({ color: '#55585a', metalness: 0.85, roughness: 0.38 }),
  negro: estandar({ color: '#131415', metalness: 0.2, roughness: 0.6 }),
  madera: estandar({ map: vetas, roughness: 0.55 }),
  refractario: estandar({ map: refractarioTextura, roughness: 0.95 }),
  junta: estandar({ color: '#4a4038', roughness: 1 }),
  carbon: estandar({ color: '#1b1917', roughness: 0.95 }),
  brasa: estandar({ color: '#2a0d04', emissive: '#ff4a0a', emissiveIntensity: 1.6, roughness: 1 }),
  brasaSuave: estandar({ color: '#1f0c06', emissive: '#c42a04', emissiveIntensity: 0.8, roughness: 1 }),
  cuerda: estandar({ color: '#d9c7a0', roughness: 0.85 }),
  blanco: estandar({ color: '#e9e6df', roughness: 0.7 }),
  obra: estandar({ color: '#e0d6c2', roughness: 0.92 }),
  carne: estandar({ color: '#7d3b22', roughness: 0.6 }),
};

export const texturaLadrillo = () =>
  lienzo(512, 512, (c) => {
    c.fillStyle = '#6f6760';
    c.fillRect(0, 0, 512, 512);
    const tonos = ['#6a4133', '#734738', '#5f3a2f', '#7a4d3c'];
    for (let fila = 0; fila < 8; fila++)
      for (let col = -1; col < 4; col++) {
        c.fillStyle = tonos[(fila * 3 + col + 4) % 4];
        c.fillRect(col * 128 + (fila % 2) * 64 + 3, fila * 64 + 3, 122, 58);
      }
    granos(c, 512, 6000, 0.1);
  });

// Muro de porcelanato tipo madera.
export const texturaPorcelanato = () =>
  lienzo(512, 512, (c) => {
    const tonos = ['#a08a70', '#8f7a62', '#ab967b', '#97836c'];
    for (let fila = 0; fila < 4; fila++)
      for (let col = -1; col < 2; col++) {
        const x = col * 340 + (fila % 2) * 170;
        c.fillStyle = tonos[(fila + col + 4) % 4];
        c.fillRect(x + 1, fila * 128 + 1, 338, 126);
        for (let i = 0; i < 40; i++) {
          c.fillStyle = `rgba(${i % 2 ? '70,52,36' : '220,205,180'},0.18)`;
          const n = fila * 100 + col * 10 + i;
          c.fillRect(x + azar(n) * 240, fila * 128 + azar(n + 1) * 124, 40 + azar(n + 2) * 120, 1 + azar(n + 3) * 3);
        }
      }
  });
