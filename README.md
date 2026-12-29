# Simulador de parrillas 3D

Borrador para revisar. Hechas las etapas 1 y 2: vista 3D y panel por pasos (1 Producto, 2 Parrillas, 3 Accesorios) con el total y el botón Cotizar siempre a la vista (`pedido.ts`), piezas modeladas en el código con referencia a parrillas del mercado y ambiente de quincho.

Para probarlo en el computador: `npm run dev` y abrir http://localhost:5173

Publicado en https://impresion3dtienda-star.github.io/simulador-parrillas/ (para actualizar: `npm run publicar`).

Las parrillas son **a carbón** (no a leña). El modelo sigue las fotos reales de `modelos/fotos/`: empotrada en obra, con manivela y cadenas. La empotrada se muestra dos veces, lado a lado: en ladrillo (solo bastidor) y con bandeja de acero a la vista. Además hay móvil con ruedas (60 × 50 cm, medidas por confirmar) y circular Origen 360 (110 cm, 4 sectores; en `src/productos/parrilla360/`) y la Cuadrada 360 (65 × 65 cm, dos módulos y marco superior con accesorios colgantes; en `src/productos/parrillaCuadrada/`; los archivos traen también 50 y 80 cm).

Hay dos ambientes para elegir (`src/productos/parrilla/escenarios/`): rústico (`rustico.ts`, campo chileno) y moderno (`moderno.ts`). En ambos, las tres parrillas y el fogón comparten el terreno y ocupan el mismo lugar (`lugares.ts`): la empotrada bajo techo, la móvil, la circular y la cuadrada al aire libre (estas dos en la misma plaza). Para sumar otro ambiente se agrega a `ambientes.ts`; se arma recién al elegirlo. Los materiales, plantas y cielo se dibujan por código en `src/comun/escena/`. Solo se redibuja cuando algo cambia, y en equipos lentos la calidad baja sola.

Los fogones están en `src/productos/fogones/`: siete modelos (`origami`, `zen`, `nativo`, `lounge`, `social`, `refugio`, `zeroInox`), cada uno con sus piezas en `piezas/`. El cliente elige el fogón completo y le suma accesorios; los del mismo `grupo` se reemplazan entre sí. Para agregar otro se suma a la lista de `modeloFogon.ts`. Son diseños referenciales: no son planos de fabricación.

Precios: **de ejemplo**, se cambian en `src/productos/parrilla/precios.ts` (ahí está también el número de WhatsApp). La cotización se envía como texto por WhatsApp; el PDF se descarga con su propio botón.

## Para qué sirve
- Mostrar a los clientes cómo quedaría su asador.
- Cotizarlo: ver el precio según lo que elijan.

Lo creamos nosotros y lo usan los clientes, desde el computador o el teléfono.

## Cómo funciona para el cliente
1. Parte del tamaño estándar (por ahora hay uno; después serán tres).
2. Agrega o quita piezas, que se encajan solas.
3. En el apartado **Personalizar** elige medidas, material, color y terminación.
4. Gira y acerca la vista 3D.
5. Ve referencias de tamaño (pared, persona).
6. Ve el precio y pide la cotización.

## Precio
Precio fijo del tamaño + suma de cada pieza agregada. Lo que sea a medida queda "a confirmar".

## Cotización
El botón de WhatsApp envía el detalle y el total como texto (un enlace no puede adjuntar archivos). La cotización tiene datos del cliente (comunas en `src/comun/cotizador/comunas.ts`) que van en el mensaje y en el PDF. La instalación por modelo y las condiciones (IVA, entrega, garantía, vigencia) están en `precios.ts`. Ahí mismo se pega el enlace de pago del abono; con el enlace vacío no se muestra el botón. La sección "Conócenos" (fotos de trabajos y contacto) se llena en `src/productos/parrilla/taller/` y no aparece mientras esté vacía. **Enviar foto** comparte una imagen con la parrilla, el modelo y el total (`src/comun/cotizador/tarjeta.ts`): en el teléfono abre el menú de compartir y la persona elige el chat; en el computador se descarga. El PDF se descarga aparte. Más adelante se pueden sumar otras integraciones.

## Estructura
```
src/
  comun/                 sirve para cualquier producto
    escena/              vista 3D y referencias de tamaño
    encaje/              cómo se unen las piezas
    cotizador/           suma de precios
    interfaz/            catálogo y botones
  productos/
    parrilla/            piezas, tamaños y precios del asador
```
Otro producto (por ejemplo, el modular vertical de plantas) se agrega como otra carpeta en `productos/`. La impresión 3D queda para esos proyectos; la parrilla no la necesita.

## Piezas 3D
Están en `modelos/parrilla/Origen_Quincho_v01/` (kit conceptual, no sirve para fabricar). La app dibuja sus propias versiones con más detalle (`src/productos/parrilla/piezas/`); los archivos del kit quedan como referencia.

Tamaño estándar: superficie de 90 × 50 cm con 3 espacios de 30 cm.

| Código | Pieza | Dónde va |
|---|---|---|
| Q-001 | Bandeja brasero y bastidor, con patas | base de la empotrada con bandeja |
| Q-012 | Bastidor para obra de ladrillo | base de la empotrada en ladrillo |
| Q-002 | Rejilla de varillas redondas | un espacio |
| Q-003 | Rejilla de perfiles en V | un espacio |
| Q-004 | Canaleta de grasa | obligatoria con cada Q-003 |
| Q-005 | Elevador con manivela | sobre el bastidor |
| Q-006 | Campana extractora | arriba |
| Q-007 | Espiedo motorizado | sobre el bastidor |
| Q-008 | Rodillos giratorios | un espacio |
| Q-009 | Canastillo para vegetales | un espacio |
| Q-010 | Plancha lisa | un espacio |
| Q-011 | Mesón de madera | al costado |

Según el kit, la cotización debe decir **"referencial"** mientras las piezas no estén validadas técnicamente.

## Precios
La página es pública: cualquier persona con conocimientos puede leer lo que contiene. Por eso solo se guardan **precios de venta**, nunca costos ni márgenes.

## Tecnología
TypeScript, Vite y Three.js. Publicación en GitHub Pages. Instalable en el teléfono (PWA).

## Etapas
1. Vista 3D con una pieza.
2. Catálogo y encaje entre piezas.
3. Tamaño estándar y precio.
4. Personalizar y referencias de tamaño.
5. PDF, WhatsApp e instalación en el teléfono.
6. Dos tamaños más.

## Por definir
- Lista de piezas y cómo se unen.
- Medidas del tamaño estándar (y luego de los otros dos).
- Precio del tamaño y de cada pieza.
- Materiales, colores y terminaciones disponibles, y si cambian el precio.
- Número de WhatsApp que recibe las cotizaciones.

## Modo noche

El botón **Noche** cambia la luz de Rústico y Moderno sin tocar el escenario: `src/comun/escena/noche.ts` tiene el cielo, la luna y la fuerza de faroles y brasas. En "Mi patio" no hace falta, porque la parrilla toma la luz real de la cámara.

## Prueba "Ver en mi patio" (realidad aumentada)

**Mi patio** es el tercer escenario, junto a Rústico y Moderno: la cámara del teléfono con la parrilla a tamaño real. Es una página aparte (`prueba-patio/`), para no cargar a la vez el terreno 3D y la cámara. El panel y la cotización son los mismos en ambas (`src/configurador.ts`), y lo armado pasa de una a otra mientras la pestaña esté abierta. `armado.ts` arma la parrilla elegida; al tocar "Siguiente" la imagen queda quieta y se abre el panel, donde la parrilla todavía se puede arrastrar y girar. "Atrás" (en pantalla o el del teléfono) vuelve un paso sin perder nada. La campana no se dibuja ahí, porque va colgada del muro. Para que la parrilla calce con la foto, `luz.ts` saca de la misma imagen los reflejos, la dirección y fuerza de la luz, las sombras de contacto y la corrección de color, y `fuego.ts` agrega el resplandor y el humo de las brasas. El desgaste de los metales y el carbón está en `src/comun/escena/desgaste.ts` y se ve en todos los escenarios. La cámara propia (`camara.ts`) usa la inclinación del teléfono y la estatura de la persona para ubicar el piso; el tamaño está bloqueado y hay que quedarse en el mismo lugar. También se puede **usar una foto** en vez de la cámara, desde el teléfono o el computador (`foto.ts`): como no se sabe desde dónde se tomó, el piso y el tamaño se ajustan con dos reglas, y del JPG se lee el lente si viene anotado. Lo que ya está en el lugar se puede quitar: se congela la imagen, se pinta con el dedo (`borrador.ts`) y la inteligencia artificial LaMa (Apache 2.0, `public/ia/lama.onnx`) completa lo de atrás en el mismo teléfono, con `onnxruntime-web` (`rellenar-obra.ts`). Se usa su motor simple y no el de tarjeta gráfica, porque ese agota la memoria en iPhone con iOS 26. Para caminar alrededor usa el visor de Apple (`bandeja.usdz`) y el de Google (`bandeja.glb`). Los dos archivos se crean con `prueba-patio/generar.ts` a partir de las mismas piezas del simulador; si cambian las piezas, hay que generarlos de nuevo.
