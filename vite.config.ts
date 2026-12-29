import { defineConfig, type Plugin } from 'vite';

// "Mi patio" se publica como página aparte, con su propia carpeta "public".
// Al probar en el computador se sirve todo junto: esto le muestra dónde están esos archivos.
const archivosDelPatio: Plugin = {
  name: 'archivos-del-patio',
  apply: 'serve',
  configureServer(servidor) {
    servidor.middlewares.use((pedido, _respuesta, seguir) => {
      pedido.url = pedido.url?.replace(/^\/prueba-patio\/(ia\/|bandeja\.)/, '/prueba-patio/public/$1');
      seguir();
    });
  },
};

// Rutas relativas para que funcione en GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [archivosDelPatio],
  // Se preparan al partir, para que la página no se recargue sola al usarlos por primera vez.
  optimizeDeps: { include: ['onnxruntime-web/wasm', 'jspdf'] },
});
