// Construye la app y la sube a GitHub Pages (rama gh-pages).
import { execFileSync, execSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const git = (args, cwd = '.') => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

execSync('npm run build', { stdio: 'inherit' });
const destino = git(['remote', 'get-url', 'origin']);
writeFileSync('dist/.nojekyll', '');
git(['init', '-q', '-b', 'gh-pages'], 'dist');
git(['add', '-A'], 'dist');
git(['-c', 'user.name=Simulador de parrillas', '-c', 'user.email=sin-correo@localhost',
  'commit', '-q', '-m', 'Publicación'], 'dist');
git(['push', '-f', destino, 'gh-pages'], 'dist');
rmSync('dist/.git', { recursive: true, force: true });
console.log('Publicado. Los cambios se ven en un par de minutos.');
