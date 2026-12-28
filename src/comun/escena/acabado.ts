import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const posicion = `
  uniform sampler2D fondo; uniform mat4 inversa;
  vec3 lugar(vec2 u) { vec4 p = inversa * vec4(vec3(u, textureLod(fondo, u, 0.0).x) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }`;

// Dibuja la escena y oscurece los rincones donde dos cosas se tocan.
class EscenaConContacto extends Pass {
  contacto = true;
  private base = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
  });
  private rincones = new THREE.WebGLRenderTarget(1, 1);
  private calcular = new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader,
    uniforms: { fondo: { value: null }, inversa: { value: new THREE.Matrix4() }, foco: { value: 1 }, forma: { value: 1 } },
    fragmentShader: `varying vec2 vUv; uniform float foco, forma; ${posicion}
      void main() {
        vec3 p = lugar(vUv);
        if (-p.z > 25.0) { gl_FragColor = vec4(1.0); return; }
        vec3 n = normalize(cross(dFdx(p), dFdy(p)));
        float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
        float total = 0.0;
        for (int i = 0; i < 12; i++) {
          float k = (float(i) + 0.5) / 12.0, a = giro + float(i) * 2.39996, r = 0.2 * k;
          vec2 u = vUv + vec2(cos(a) / forma, sin(a)) * r * foco * 0.5 / -p.z;
          vec3 v = lugar(u) - p;
          float d = length(v);
          total += max(dot(n, v) / (d + 0.001) - 0.12, 0.0) * smoothstep(0.32, 0.05, d);
        }
        gl_FragColor = vec4(vec3(clamp(1.0 - total / 12.0 * 2.3, 0.0, 1.0)), 1.0);
      }`,
  }));
  private juntar = new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader,
    uniforms: { imagen: { value: null }, fondo: { value: null }, rincones: { value: null },
      inversa: { value: new THREE.Matrix4() }, paso: { value: new THREE.Vector2() }, usar: { value: 1 } },
    fragmentShader: `varying vec2 vUv; uniform sampler2D imagen, rincones; uniform vec2 paso; uniform float usar; ${posicion}
      void main() {
        vec4 c = texture2D(imagen, vUv);
        if (usar > 0.5) {
          float z = lugar(vUv).z, t = 0.0, w = 0.0;
          for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
            vec2 u = vUv + vec2(i, j) * paso;
            float k = 1.0 / (1.0 + 60.0 * abs(lugar(u).z - z));
            t += textureLod(rincones, u, 0.0).x * k; w += k;
          }
          float ao = t / w, brillo = max(c.r, max(c.g, c.b));
          c.rgb *= mix(ao, 1.0, smoothstep(1.0, 2.5, brillo));
        }
        gl_FragColor = c;
      }`,
  }));

  constructor(private escena: THREE.Scene, private camara: THREE.PerspectiveCamera) {
    super();
    this.needsSwap = true;
  }
  setSize(ancho: number, alto: number) {
    this.base.setSize(ancho, alto);
    this.rincones.setSize(Math.ceil(ancho / 2), Math.ceil(alto / 2));
  }
  // Prepara los materiales sin congelar la página.
  preparar(renderer: THREE.WebGLRenderer) {
    renderer.setRenderTarget(this.base);
    const listo = renderer.compileAsync(this.escena, this.camara);
    renderer.setRenderTarget(null);
    return listo;
  }
  render(renderer: THREE.WebGLRenderer, salida: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(this.base);
    renderer.render(this.escena, this.camara);
    const a = (this.calcular.material as THREE.ShaderMaterial).uniforms;
    const b = (this.juntar.material as THREE.ShaderMaterial).uniforms;
    if (this.contacto) {
      a.fondo.value = this.base.depthTexture;
      a.inversa.value.copy(this.camara.projectionMatrixInverse);
      a.foco.value = this.camara.projectionMatrix.elements[5];
      a.forma.value = this.camara.aspect;
      renderer.setRenderTarget(this.rincones);
      this.calcular.render(renderer);
    }
    b.imagen.value = this.base.texture;
    b.fondo.value = this.base.depthTexture;
    b.rincones.value = this.rincones.texture;
    b.inversa.value.copy(this.camara.projectionMatrixInverse);
    b.paso.value.set(2 / this.base.width, 2 / this.base.height);
    b.usar.value = this.contacto ? 1 : 0;
    renderer.setRenderTarget(salida);
    this.juntar.render(renderer);
  }
}

// Acabado de la imagen: sombras de contacto y resplandor del fuego y los faroles.
export function crearAcabado(renderer: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.PerspectiveCamera) {
  const compositor = new EffectComposer(renderer);
  const principal = new EscenaConContacto(escena, camara);
  compositor.addPass(principal);
  compositor.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.5, 1.7));
  compositor.addPass(new OutputPass());
  return {
    medida: (ancho: number, alto: number) => compositor.setSize(ancho, alto),
    preparar: () => principal.preparar(renderer),
    densidad: (d: number) => compositor.setPixelRatio(d),
    dibujar(contacto: boolean) {
      principal.contacto = contacto;
      compositor.render();
    },
  };
}
