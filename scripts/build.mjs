// Monta o site publicado (pasta out): páginas, scripts e arquivos.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'out');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'js'), { recursive: true });

cpSync(join(root, 'public'), out, { recursive: true });
cpSync(join(root, 'site', 'index.html'), join(out, 'index.html'));
for (const f of ['lcd.js', 'fol.js', 'ev.js', 'config.js']) cpSync(join(root, 'site', 'js', f), join(out, 'js', f));
cpSync(join(root, 'node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'), join(out, 'js', 'supabase.js'));
const src = join(root, 'site', 'js', 'src');
writeFileSync(join(out, 'js', 'app.js'), readdirSync(src).sort().map((f) => readFileSync(join(src, f), 'utf8')).join('\n'));

writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Missão Ortodoxa da Bahia', short_name: 'Missão', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone',
  background_color: '#141110', theme_color: '#141110',
  icons: [{ src: 'img/selo-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/selo-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));
writeFileSync(join(out, '.nojekyll'), '');
console.log('site montado em out/');
