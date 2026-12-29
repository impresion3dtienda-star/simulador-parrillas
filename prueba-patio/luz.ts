// Iluminación sacada de la propia foto: la parrilla refleja y recibe la luz del lugar.
import * as THREE from 'three';

// --- Rincones oscuros y sombra de apoyo -------------------------------------------------
// Un domo de luces tenues solo mide cuánto cielo ve cada punto. Con eso se oscurecen los rincones,
// el interior del brasero y el piso donde se apoya. Como la parrilla está quieta, sus mapas se calculan una vez.
const DOMO = 7;
const cambiar = (nombre: keyof typeof THREE.ShaderChunk, a: string, b: string) => {
  const s = THREE.ShaderChunk[nombre] as string;
  if (!s.includes(a)) throw new Error(`Cambió la librería 3D: ${nombre}`);
  (THREE.ShaderChunk as Record<string, string>)[nombre] = s.replace(a, () => b);
};
cambiar('lights_fragment_begin', '	DirectionalLight directionalLight;\n', `	DirectionalLight directionalLight;
	float cieloD = 0.0, pesoD = 0.0, cieloE = 0.0, pesoE = 0.0, cieloT = 0.0, vista = 1.0, peso = 0.0;
	vec3 reflejo = reflect( - geometryViewDir, normal );
`);
cambiar('lights_fragment_begin',
  '		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n',
  `		vista = receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		directLight.color *= vista;
		#if UNROLLED_LOOP_INDEX > 0
		peso = saturate( dot( normal, directLight.direction ) );
		cieloD += vista * peso; pesoD += peso; cieloT += vista;
		peso = pow( saturate( dot( reflejo, directLight.direction ) * 0.5 + 0.5 ), 6.0 );
		cieloE += vista * peso; pesoE += peso;
		#endif
`);
(THREE.ShaderChunk as Record<string, string>).aomap_fragment += `
#if defined( STANDARD ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	float medio = cieloT / float( NUM_DIR_LIGHT_SHADOWS - 1 );
	float claroD = mix( medio, cieloD / max( pesoD, 0.001 ), smoothstep( 0.0, 0.8, pesoD ) );
	float claroE = mix( medio, cieloE / max( pesoE, 0.001 ), 0.8 );
	reflectedLight.indirectDiffuse *= mix( 0.07, 1.0, claroD );
	reflectedLight.indirectSpecular *= mix( 0.10, 1.0, claroE );
#endif`;
// Cada luz reparte sus muestras distinto: juntas dan una sombra pareja, sin punteado.
cambiar('shadowmap_pars_fragment', 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'float phi = fract( interleavedGradientNoise( gl_FragCoord.xy ) + shadowCoord.z * 37.0 ) * PI2;');
// El piso junta la sombra del sol y la del cielo tapado, sin sumar negro sobre negro.
cambiar('shadowmask_pars_fragment', '		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ]', '		v = receiveShadow ? getShadow( directionalShadowMap[ i ]');
cambiar('shadowmask_pars_fragment', '	DirectionalLightShadow directionalLight;\n', '	DirectionalLightShadow directionalLight;\n	float v = 1.0, sol = 1.0, cielo = 0.0, peso = 0.0, total = 0.0;\n');
cambiar('shadowmask_pars_fragment', 'directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n', `directionalLight.shadowRadius * ( UNROLLED_LOOP_INDEX > 0 ? 3.5 : 1.0 ), vDirectionalShadowCoord[ i ] ) : 1.0;
		// Pesa más la luz de arriba: las de los lados dejarían copias de la sombra.
		peso = 1.0 - ( float( UNROLLED_LOOP_INDEX ) - 0.5 ) / float( NUM_DIR_LIGHT_SHADOWS - 1 );
		if ( UNROLLED_LOOP_INDEX == 0 ) sol = v; else { cielo += v * peso * peso; total += peso * peso; }
`);
cambiar('shadowmask_pars_fragment', '	#if NUM_SPOT_LIGHT_SHADOWS > 0', `	#if NUM_DIR_LIGHT_SHADOWS > 1
		float parte = clamp( directionalLights[ 0 ].color.g / ( directionalLights[ 0 ].color.g + 2.8 ), 0.0, 0.8 );
		cielo /= total;
		shadow = mix( cielo * cielo, sol, parte );
	#elif NUM_DIR_LIGHT_SHADOWS > 0
		shadow = sol;
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0`);
// Acabado de cámara: grano, como el del teléfono. Los negros los lava la bruma (ver crearEntorno).
(THREE.ShaderChunk as Record<string, string>).dithering_fragment += `
#if defined( STANDARD ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	float granoC = fract( sin( dot( floor( gl_FragCoord.xy ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5;
	gl_FragColor.rgb += granoC * 0.014;
#endif`;

export function crearLuces(producto: THREE.Group) {
  const poner = (l: THREE.DirectionalLight, lado: number, radio: number, separa: number) => {
    l.castShadow = true;
    l.shadow.mapSize.set(lado, lado);
    l.shadow.radius = radio;
    l.shadow.bias = -0.0008;
    l.shadow.normalBias = separa;
    Object.assign(l.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 0.5, far: 8 });
    l.shadow.autoUpdate = false;
    l.shadow.needsUpdate = true;
    l.target.position.set(0, 0.6, 0);
    producto.add(l, l.target);
    return l;
  };
  // El sol va primero: los cálculos de arriba lo reconocen por su orden.
  const sol = poner(new THREE.DirectionalLight('#fff1dc', 1), 1024, 12, 0.02);
  const domo = Array.from({ length: DOMO }, (_, i) => {
    const l = poner(new THREE.DirectionalLight('#000', 1), 512, 5, 0.03);
    // Repartidas por el cielo, con más peso hacia arriba.
    const alto = Math.sqrt(1 - (i + 0.5) / DOMO), a = i * 2.39996 + 0.4, r = Math.sqrt(1 - alto * alto);
    l.position.set(r * Math.cos(a), alto, r * Math.sin(a)).multiplyScalar(4).add(l.target.position);
    return l;
  });
  return {
    sol,
    // Al mover la parrilla, sus sombras ya calculadas van con ella.
    seguir() {
      producto.updateMatrixWorld();
      for (const l of [sol, ...domo]) l.shadow.updateMatrices(l);
    },
    // La parrilla cambió: se recalculan las sombras.
    renovar: () => [sol, ...domo].forEach((l) => (l.shadow.needsUpdate = true)),
  };
}

const lineal = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
const ANCHO = 128, ALTO = 64, W = 48, H = 80;

// Convierte la imagen de la cámara en el entorno que rodea a la parrilla.
export function crearEntorno(renderer: THREE.WebGLRenderer, escena: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const muestra = document.createElement('canvas');
  muestra.width = W;
  muestra.height = H;
  const c = muestra.getContext('2d', { willReadFrequently: true })!;
  const datos = new Float32Array(ANCHO * ALTO * 4);
  const textura = new THREE.DataTexture(datos, ANCHO, ALTO, THREE.RGBAFormat, THREE.FloatType);
  textura.mapping = THREE.EquirectangularReflectionMapping;
  textura.minFilter = textura.magFilter = THREE.LinearFilter;
  let destino: THREE.WebGLRenderTarget | undefined;
  // Bruma pareja: iguala los negros de la parrilla con los de la foto.
  const bruma = new THREE.Fog('#888', -1, 1000);
  escena.fog = bruma;
  const v = new THREE.Vector3(), giro = new THREE.Euler();

  // "pintar" dibuja en el recuadro lo mismo que se ve detrás de la parrilla.
  return function mirar(pintar: (c: CanvasRenderingContext2D, w: number, h: number) => void, camara: THREE.PerspectiveCamera, sol: THREE.DirectionalLight) {
    pintar(c, W, H);
    const { data } = c.getImageData(0, 0, W, H);
    const luz = new Float32Array(W * H * 3), techo = [0, 0, 0];
    const brillos: number[] = [];
    let suma = 0, izq = 0, der = 0, quemados = 0, solX = 0, solY = 0;
    for (let i = 0; i < W * H; i++) {
      const r = lineal[data[i * 4]], g = lineal[data[i * 4 + 1]], b = lineal[data[i * 4 + 2]];
      const l = r * 0.21 + g * 0.72 + b * 0.07;
      suma += l;
      brillos.push(l);
      if (l > 0.93) {
        quemados++;
        solX += (i % W) + 0.5;
        solY += Math.floor(i / W) + 0.5;
      }
      // La cámara recorta lo muy brillante; en el lugar es mucho más intenso.
      const k = 1 + 2 * THREE.MathUtils.smoothstep(Math.max(r, g, b), 0.7, 1);
      // El teléfono compensa el color de la luz: algo gris sale casi gris aunque lo ilumine un cielo azul.
      const c = [r, g, b].map((x) => (l + (x - l) * 0.3) * k);
      luz.set(c, i * 3);
      if (i < W * H * 0.4) (i % W < W / 2 ? (izq += l) : (der += l));
      if (i < W * 6) { for (let q = 0; q < 3; q++) techo[q] += c[q]; }
    }
    for (let q = 0; q < 3; q++) techo[q] /= W * 6;
    const media = suma / (W * H);

    giro.setFromQuaternion(camara.quaternion, 'YXZ');
    const mira = giro.y, sube = giro.x, vf = THREE.MathUtils.degToRad(camara.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camara.aspect);
    const cae = [0, 0, 0];
    let pesos = 0;
    for (let y = 0; y < ALTO; y++) {
      const alto = ((y + 0.5) / ALTO - 0.5) * Math.PI;
      const fy = THREE.MathUtils.clamp(0.5 - (alto - sube) / vf, 0, 0.999);
      // Sobre lo que alcanza a ver la foto sigue el mismo cielo o techo.
      const aTecho = THREE.MathUtils.smoothstep(alto, sube + vf / 2, sube + vf / 2 + 0.5);
      for (let x = 0; x < ANCHO; x++) {
        // Dirección de este punto, según el orden de las texturas de entorno.
        const az = ((x + 0.5) / ANCHO - 0.5) * 2 * Math.PI;
        v.set(Math.cos(az), 0, Math.sin(az));
        let d = Math.atan2(-v.x, -v.z) - mira;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        // A los lados y atrás se repite la foto en espejo.
        let fx = 0.5 - d / hf;
        fx = Math.abs(((((fx + 1) % 2) + 2) % 2) - 1);
        const j = (Math.floor(fy * H) * W + Math.min(W - 1, Math.floor(fx * W))) * 3, o = (y * ANCHO + x) * 4;
        for (let q = 0; q < 3; q++) datos[o + q] = luz[j + q] * (1 - aTecho) + techo[q] * aTecho;
        datos[o + 3] = 1;
        const p = Math.max(0, Math.sin(alto)) * Math.cos(alto);
        for (let q = 0; q < 3; q++) cae[q] += datos[o + q] * p;
        pesos += p;
      }
    }
    const arriba = (cae[0] * 0.21 + cae[1] * 0.72 + cae[2] * 0.07) / pesos;
    textura.needsUpdate = true;
    destino?.dispose();
    destino = pmrem.fromEquirectangular(textura);
    escena.environment = destino.texture;
    // Las cosas de un patio devuelven cerca de un cuarto de la luz: de ahí sale cuánta luz hay.
    escena.environmentIntensity = THREE.MathUtils.clamp(media / 0.3 / Math.max(0.02, arriba), 0.2, 2.2);
    // El sol viene del lado más claro de la imagen, desde atrás de la persona.
    const lado = izq > der ? -1 : 1;
    const s = mira + Math.PI - lado * -0.9;
    sol.userData.hacia = v.set(-Math.sin(s) * 0.75, 1.15, -Math.cos(s) * 0.75).normalize().clone();
    sol.intensity = THREE.MathUtils.clamp(media * 5, 0.25, 1.6);
    // Si en la foto se ve el sol o una lámpara fuerte, la luz y los brillos vienen de ahí.
    const parte = quemados / (W * H);
    const seVe = parte > 0.0008 && parte < 0.05 && solY / quemados < H * 0.6;
    if (seVe) {
      const t = Math.tan(vf / 2);
      v.set((solX / quemados / W * 2 - 1) * t * camara.aspect, (1 - solY / quemados / H * 2) * t, -1).applyQuaternion(camara.quaternion);
      v.y = Math.max(v.y, 0.5);
      sol.userData.hacia = v.normalize().clone();
      sol.intensity = 1.5;
    }
    // Corrección de color: el negro más oscuro y el tono general salen de la foto.
    brillos.sort((a, b) => a - b);
    const negro = brillos[Math.floor(W * H * 0.03)], tono = new THREE.Color(0, 0, 0);
    for (let i = 0; i < W * H; i++) if (luz[i * 3 + 1] < 0.8) tono.add(new THREE.Color(luz[i * 3], luz[i * 3 + 1], luz[i * 3 + 2]));
    tono.multiplyScalar(0.5 / Math.max(tono.r, tono.g, tono.b, 1e-4));
    bruma.color.copy(tono);
    const cuanta = THREE.MathUtils.clamp(negro / 0.45, 0.004, 0.12) + (seVe ? 0.035 : 0);
    // La mezcla de la librería es una curva suave entre "near" y "far": se elige para que dé "cuanta" a 3 m.
    const e = Math.sqrt(cuanta / 3);
    bruma.near = -1;
    bruma.far = -1 + 4 / e;
    return { media, tono };
  };
}
