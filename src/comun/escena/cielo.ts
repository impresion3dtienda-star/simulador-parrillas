import * as THREE from 'three';

export interface Cielo {
  cenit: string;
  horizonte: string;
  resplandor: string;
  cerros: string;
  suelo: string;
  nubes: number;
  fuerza: number;
  // Cuánto se pierde la cordillera en la bruma (0 a 1).
  bruma?: number;
  // De noche: dónde está la luna. También aparecen las estrellas.
  luna?: [number, number, number];
}

// Cielo con nubes y cordillera al fondo, dibujado por la tarjeta gráfica.
export function crearCielo(c: Cielo, sol: THREE.Vector3) {
  const color = (h: string) => ({ value: new THREE.Color(h) });
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      cenit: color(c.cenit), horizonte: color(c.horizonte), resplandor: color(c.resplandor),
      cerros: color(c.cerros), suelo: color(c.suelo),
      noche: { value: c.luna ? 1 : 0 }, luna: { value: new THREE.Vector3(...(c.luna ?? [0, 1, 0])).normalize() },
      nubes: { value: c.nubes }, fuerza: { value: c.fuerza }, bruma: { value: c.bruma ?? 0.45 }, sol: { value: sol.clone().normalize() },
    },
    vertexShader: `varying vec3 d;
      void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 d;
      uniform vec3 cenit, horizonte, resplandor, cerros, suelo, sol, luna;
      uniform float nubes, fuerza, bruma, noche;
      float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float r(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float n(vec2 p) { float t = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { t += r(p) * a; p = p * 2.03 + 7.1; a *= 0.5; } return t; }
      float cima(float x, float s) { float t = 0.0, a = 0.5; vec2 p = vec2(x, s);
        for (int i = 0; i < 6; i++) { t += (1.0 - abs(r(p) * 2.0 - 1.0)) * a; p *= 2.07; a *= 0.48; } return t; }
      void main() {
        vec3 v = normalize(d);
        float y = v.y, haciaSol = max(dot(v, sol), 0.0);
        vec3 c = mix(horizonte, cenit, pow(clamp(y, 0.0, 1.0), 0.5));
        c += resplandor * (pow(haciaSol, 4.0) * 0.35 + pow(haciaSol, 40.0) * 0.9);
        if (noche > 0.5 && y > 0.0) {
          vec3 e = v * 150.0, celda = floor(e);
          float azar = h(celda.xy + celda.z * 17.3), brillo = fract(azar * 91.7);
          c += vec3(0.85, 0.92, 1.0) * step(0.95, azar) * smoothstep(0.24, 0.02, length(fract(e) - 0.5)) * (0.4 + brillo * 2.2) * smoothstep(0.03, 0.3, y);
          float cercaLuna = max(dot(v, luna), 0.0), disco = smoothstep(0.99955, 0.99965, cercaLuna);
          c += resplandor * (pow(cercaLuna, 60.0) * 0.5 + pow(cercaLuna, 900.0) * 1.2);
          c = mix(c, vec3(2.6, 2.5, 2.2) * (0.72 + 0.4 * n(v.xy * 90.0)), disco);
        }
        if (y > 0.0) {
          vec2 q = v.xz / (y + 0.12);
          float k = smoothstep(0.52, 0.8, n(q * vec2(0.7, 1.7) + 3.0)) * nubes * smoothstep(0.02, 0.25, y);
          c = mix(c, mix(horizonte, resplandor, 0.35 + 0.4 * haciaSol) * 1.15, k);
        }
        float x = atan(v.x, -v.z) + 9.0;
        float lejos = cima(x * 2.2, 2.0) * 0.25 - 0.02, cerca = cima(x * 1.6, 8.0) * 0.07 - 0.01;
        if (y < lejos) {
          float luzRoca = n(vec2(x * 38.0, y * 70.0));
          vec3 roca = mix(cerros, horizonte, bruma) * (0.75 + luzRoca * 0.5);
          float nieve = smoothstep(0.1, 0.15, y + (luzRoca - 0.5) * 0.06);
          roca = mix(roca, mix(mix(vec3(0.95), horizonte * 1.5, noche), horizonte, bruma), nieve * 0.75);
          c = mix(roca, horizonte, smoothstep(0.09, 0.0, y) * (0.1 + bruma));
        }
        if (y < cerca) c = mix(cerros * (0.5 + n(vec2(x * 60.0, y * 160.0)) * 0.6), horizonte, mix(0.95, 0.35, smoothstep(0.0, 0.045, y)));
        if (y < 0.0) c = mix(horizonte * 0.95, suelo, smoothstep(0.03, 0.25, -y));
        gl_FragColor = vec4(c * fuerza, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), m);
  domo.renderOrder = -1;
  return domo;
}
