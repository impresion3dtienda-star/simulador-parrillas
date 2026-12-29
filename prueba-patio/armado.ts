// Lo que la persona va armando, listo para apoyarlo en su piso. Hace el papel del terreno 3D del simulador.
import * as THREE from 'three';
import type { Pieza } from '../src/comun/pieza';
import type { Escenario } from '../src/configurador';
import { crearModelo } from '../src/comun/escena/modelos';
import { crearObra, PISO } from '../src/comun/escena/obra';
import { material } from '../src/comun/escena/materiales';
import { superficie } from '../src/comun/escena/superficies';
import { hogar } from '../src/productos/parrilla/escenarios/hogar';

const CAMPANA = 'Q-006';

export function crearArmado() {
  // Origen en el piso, al centro de la parrilla.
  const cuerpo = new THREE.Group();
  const grupos = new Map<string, THREE.Group>();
  const piezas = new Map<THREE.Object3D, Pieza>();
  const centros = new Map<string, THREE.Vector3>();
  let activo = '', alCambiar = () => {}, conSoporte = false, soporte: THREE.Object3D | undefined;

  const grupo = (id: string) => {
    let g = grupos.get(id);
    if (!g) grupos.set(id, (g = new THREE.Group()));
    return g;
  };
  // Solo se modela lo de la parrilla elegida, para cuidar la memoria del teléfono.
  const llenar = (o: THREE.Object3D) => {
    const pieza = piezas.get(o);
    // La campana va colgada del muro: en el patio quedaría flotando.
    if (pieza && !o.children.length && pieza.codigo !== CAMPANA) o.add(crearModelo(pieza));
  };
  // La de ladrillo lleva su obra, y el mesón su pedestal hasta el piso.
  function ponerObra(g: THREE.Group) {
    const o = crearObra(), p = crearObra();
    hogar(o, superficie.ladrillo(), superficie.greda());
    o.caja(1.17, 0.03, 0.68, superficie.ladrillo(), 0, 0, -0.3);
    p.caja(0.4, 0.905, 0.4, superficie.ladrillo(), 0.815, 0, -0.25);
    soporte = p.grupo;
    soporte.visible = conSoporte;
    g.add(o.grupo, soporte);
  }

  // El armado puede cambiar varias veces seguidas: se avisa una sola vez.
  let pendiente = false;
  const cambio = () => {
    if (pendiente) return;
    pendiente = true;
    queueMicrotask(() => {
      pendiente = false;
      alCambiar();
    });
  };

  const escenario: Omit<Escenario, 'foto'> = {
    agregar(id, pieza, [x, y, z], giro = 0) {
      const o = new THREE.Group();
      o.position.set(x / 1000, z / 1000, -y / 1000);
      o.rotation.y = giro;
      piezas.set(o, pieza);
      if (id === activo) llenar(o);
      grupo(id).add(o);
      if (id === activo) cambio();
      return o;
    },
    quitar(o) {
      piezas.delete(o);
      o.removeFromParent();
      cambio();
    },
    activar(id) {
      if (id === activo) return;
      activo = id;
      const g = grupo(id);
      g.children.forEach(llenar);
      if (id === 'empotrada' && !soporte) ponerObra(g);
      // El centro se calcula una vez: al sumar accesorios la parrilla no se corre.
      if (!centros.has(id)) {
        cuerpo.clear();
        g.position.set(0, 0, 0);
        const c = medir(g).getCenter(new THREE.Vector3());
        centros.set(id, c.setY(PISO));
        g.position.copy(c).negate();
      }
      cuerpo.clear();
      cuerpo.add(g);
      cambio();
    },
    marcar() {},
    renovar() {},
    mostrarSoporte(si) {
      conSoporte = si;
      if (soporte) soporte.visible = si;
    },
  };

  // Tamaño de lo que se ve.
  function medir(o: THREE.Object3D = cuerpo) {
    const caja = new THREE.Box3(), una = new THREE.Box3(), paso = new THREE.Matrix4();
    // Medida en su propio lugar, sin importar dónde esté puesta la parrilla.
    o.updateWorldMatrix(true, true);
    const inversa = o.matrixWorld.clone().invert();
    o.traverseVisible((m) => {
      const malla = m as THREE.InstancedMesh;
      if (!malla.isMesh) return;
      if (malla.isInstancedMesh) {
        if (!malla.boundingBox) malla.computeBoundingBox();
        una.copy(malla.boundingBox!);
      } else {
        if (!malla.geometry.boundingBox) malla.geometry.computeBoundingBox();
        una.copy(malla.geometry.boundingBox!);
      }
      // Se juntan los dos giros antes: uno por uno, la caja se agranda.
      caja.union(una.applyMatrix4(paso.multiplyMatrices(inversa, malla.matrixWorld)));
    });
    return caja;
  }
  // Lugar de las brasas, para su resplandor y su humo.
  function brasas() {
    const caja = new THREE.Box3(), una = new THREE.Box3(), paso = new THREE.Matrix4();
    cuerpo.updateWorldMatrix(true, true);
    const inversa = cuerpo.matrixWorld.clone().invert();
    cuerpo.traverseVisible((o) => {
      const m = o as THREE.InstancedMesh;
      if (!m.isInstancedMesh || m.material !== material.brasa) return;
      m.computeBoundingBox();
      caja.union(una.copy(m.boundingBox!).applyMatrix4(paso.multiplyMatrices(inversa, m.matrixWorld)));
    });
    return caja;
  }
  return {
    cuerpo,
    brasas,
    escenario,
    medir,
    elegida: () => activo,
    oir: (f: () => void) => (alCambiar = f),
    // La campana elegida no se dibuja aquí.
    sinCampana: () => !!grupos.get(activo)?.children.some((o) => piezas.get(o)?.codigo === CAMPANA),
  };
}
export type Armado = ReturnType<typeof crearArmado>;
