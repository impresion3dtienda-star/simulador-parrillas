// Luz volumétrica de las brasas: resplandor, luz que tiñe lo cercano y humo que sube.
import * as THREE from 'three';

function mancha(centro: string, borde: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, centro);
  g.addColorStop(1, borde);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return x;
}
function texturaHumo() {
  const x = mancha('#ffffff00', '#ffffff00');
  // Varias volutas juntas, para que no se note un círculo.
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 6 + (i * 13) % 30, cx = 64 + Math.cos(a) * r, cy = 64 + Math.sin(a) * r, t = 16 + (i * 7) % 16;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, t);
    g.addColorStop(0, '#ffffff70');
    g.addColorStop(1, '#ffffff00');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(x.canvas);
}

const VOLUTAS = 9;
export function crearFuego(producto: THREE.Group) {
  const g = new THREE.Group();
  const luz = new THREE.PointLight('#ff5a18', 0.05, 0.6, 2);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(mancha('#ff7a2a', '#00000000').canvas), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
  }));
  const textura = texturaHumo();
  const humo = Array.from({ length: VOLUTAS }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, transparent: true, depthWrite: false, fog: false, rotation: i * 1.7 }));
    s.userData.parte = i / VOLUTAS;
    g.add(s);
    return s;
  });
  g.add(luz, halo);
  producto.add(g);
  const medida = new THREE.Vector3();
  let claro = 0.5;

  return {
    // Dónde están las brasas de la parrilla elegida.
    ubicar(brasas: THREE.Box3) {
      g.visible = !brasas.isEmpty();
      if (!g.visible) return;
      brasas.getCenter(g.position).setY(brasas.max.y);
      brasas.getSize(medida);
      luz.position.y = 0.05;
      halo.scale.set(Math.min(medida.x, 0.9) * 1.25, 0.34, 1);
      halo.position.y = 0.03;
    },
    // Color y claridad del lugar: de día el fuego se nota menos y el humo se ve más claro.
    ambientar(media: number, color: THREE.Color) {
      claro = THREE.MathUtils.clamp(media / 0.3, 0.15, 1);
      luz.intensity = 0.07 - claro * 0.045;
      for (const s of humo) s.material.color.copy(color).lerp(new THREE.Color('#ffffff'), 0.35).multiplyScalar(0.6 + claro * 0.6);
    },
    mover(ms: number) {
      if (!g.visible) return;
      const t = ms / 1000, tiembla = 0.88 + 0.08 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 17.1);
      halo.material.opacity = (0.3 - claro * 0.18) * tiembla;
      for (const s of humo) {
        const p = (s.userData.parte + t / 7) % 1, i = s.userData.parte * 40;
        s.position.set(
          Math.sin(i) * medida.x * 0.28 + Math.sin(t * 0.5 + i) * 0.05 * p + p * p * 0.16,
          0.04 + p * 0.95, Math.cos(i * 1.3) * medida.z * 0.2);
        const e = 0.16 + p * 0.42;
        s.scale.set(e, e * 1.25, 1);
        s.material.opacity = Math.sin(Math.min(1, p * 3.2) * Math.PI / 2) * (1 - p) ** 1.3 * 0.6;
        s.material.rotation = i + t * 0.12;
      }
    },
  };
}
