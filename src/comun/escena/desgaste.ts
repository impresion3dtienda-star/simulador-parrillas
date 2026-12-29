import * as THREE from 'three';

// Detalle que se calcula al dibujar: manchas, veta del pulido, chapa apenas ondulada, ceniza y grietas al rojo.
// Trabaja sobre la medida real de la pieza, así nada se ve estirado.
const RUIDO = /* glsl */ `
varying vec3 vPieza;
varying vec3 vArriba;
uniform vec4 uDesgaste;
float azarP( vec3 p ) {
  p = fract( p * vec3( 0.1031, 0.11369, 0.13787 ) );
  p += dot( p, p.yzx + 19.19 );
  return fract( ( p.x + p.y ) * p.z );
}
float ruidoP( vec3 p ) {
  vec3 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( mix( azarP( i ), azarP( i + vec3( 1, 0, 0 ) ), f.x ), mix( azarP( i + vec3( 0, 1, 0 ) ), azarP( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
    mix( mix( azarP( i + vec3( 0, 0, 1 ) ), azarP( i + vec3( 1, 0, 1 ) ), f.x ), mix( azarP( i + vec3( 0, 1, 1 ) ), azarP( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
float nubeP( vec3 p ) { return ruidoP( p ) * 0.6 + ruidoP( p * 2.7 + 7.0 ) * 0.28 + ruidoP( p * 6.1 + 3.0 ) * 0.12; }
// El detalle muy fino se apaga de lejos, para que no parpadee.
float finoP( float veces ) { return clamp( 1.4 - length( fwidth( vPieza ) ) * veces, 0.0, 1.0 ); }
`;

function preparar(m: THREE.MeshStandardMaterial, valores: [number, number, number, number], piezas: Record<string, string>) {
  const desgaste = new THREE.Vector4(...valores);
  m.onBeforeCompile = (s) => {
    s.uniforms.uDesgaste = { value: desgaste };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPieza;\nvarying vec3 vArriba;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPieza = position; vArriba = normal;
        #ifdef USE_INSTANCING
          vPieza = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; vArriba = mat3( instanceMatrix ) * normal;
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${RUIDO}`);
    for (const [trozo, codigo] of Object.entries(piezas))
      s.fragmentShader = s.fragmentShader.replace(`#include <${trozo}>`, `#include <${trozo}>\n${codigo}`);
  };
  // Los que comparten receta comparten programa.
  const clave = Object.keys(piezas).join() + Object.values(piezas).join().length;
  m.customProgramCacheKey = () => clave;
  return m;
}

// Metal usado. Manchas de brillo, manchas de color, ondulación de la chapa y veta del pulido.
export const metal = (m: THREE.MeshStandardMaterial, brillo: number, color: number, onda: number, veta: number) =>
  preparar(m, [brillo, color, onda, veta], {
    color_fragment: /* glsl */ `
      float mancha = nubeP( vPieza * 9.0 );
      float poro = ruidoP( vPieza * 700.0 ) - 0.5;
      float rayas = ( ruidoP( vPieza * vec3( 5.0, 900.0, 900.0 ) ) - 0.5 ) * uDesgaste.w * finoP( 900.0 );
      diffuseColor.rgb *= 1.0 + ( mancha - 0.5 ) * 2.0 * uDesgaste.y + rayas * 0.5;`,
    roughnessmap_fragment: /* glsl */ `
      roughnessFactor = clamp( roughnessFactor + ( mancha - 0.5 ) * 2.0 * uDesgaste.x + rayas * 0.4, 0.08, 1.0 );`,
    normal_fragment_maps: /* glsl */ `
      vec3 ondaP = vec3( ruidoP( vPieza * 7.0 ), ruidoP( vPieza * 7.0 + 31.0 ), ruidoP( vPieza * 7.0 + 57.0 ) ) - 0.5;
      normal = normalize( normal + ondaP * uDesgaste.z + poro * uDesgaste.z * 0.9 * finoP( 700.0 ) );`,
  });

// Carbón: negro quebrado, ceniza arriba y, si está encendido, rojo por las grietas y por abajo.
export const carbon = (m: THREE.MeshStandardMaterial, fuego: number, ceniza: number) =>
  preparar(m, [fuego, ceniza, 0, 0], {
    color_fragment: /* glsl */ `
      float grano = nubeP( vPieza * 95.0 );
      float encima = smoothstep( -0.1, 0.8, normalize( vArriba ).y );
      float polvo = smoothstep( 0.42, 0.72, nubeP( vPieza * 48.0 + 11.0 ) + encima * 0.18 ) * uDesgaste.y;
      diffuseColor.rgb = mix( vec3( 0.012, 0.011, 0.010 ) + grano * 0.02, vec3( 0.36, 0.34, 0.32 ) * ( 0.6 + grano * 0.6 ), polvo );`,
    emissivemap_fragment: /* glsl */ `
      float brasaP = smoothstep( 0.4, 0.78, nubeP( vPieza * 60.0 + 23.0 ) + ( 1.0 - encima ) * 0.22 ) * ( 1.0 - polvo * 0.75 );
      totalEmissiveRadiance = mix( vec3( 0.55, 0.035, 0.0 ), vec3( 1.0, 0.36, 0.06 ), brasaP * brasaP ) * brasaP * uDesgaste.x;`,
    normal_fragment_maps: /* glsl */ `
      normal = normalize( normal + ( vec3( ruidoP( vPieza * 210.0 ), ruidoP( vPieza * 210.0 + 9.0 ), ruidoP( vPieza * 210.0 + 17.0 ) ) - 0.5 ) * 0.9 );`,
  });

// Trozo de carbón irregular, partido.
export function trozoCarbon(radio: number) {
  const g = new THREE.IcosahedronGeometry(radio, 1), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const k = 0.84 + 0.26 * Math.sin(n.x * 5.1 + n.y * 3.3) * Math.cos(n.z * 4.7 - n.y * 2.1) + 0.12 * Math.sin(n.z * 11 + n.x * 9);
    p.setXYZ(i, v.x * k * 1.35, v.y * k * 0.8, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}
