// Monta o site publicado (pasta out): páginas, scripts, arquivos e a agenda .ics da catequese.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const root = join(import.meta.dirname, '..');
const out = join(root, 'out');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'js'), { recursive: true });

cpSync(join(root, 'public'), out, { recursive: true });
cpSync(join(root, 'site', 'index.html'), join(out, 'index.html'));
for (const f of ['lcd.js', 'fol.js', 'ev.js']) cpSync(join(root, 'site', 'js', f), join(out, 'js', f));
const src = join(root, 'site', 'js', 'src');
writeFileSync(join(out, 'js', 'app.js'), readdirSync(src).sort().map((f) => readFileSync(join(src, f), 'utf8')).join('\n'));

// Agenda: os mesmos encontros e links de reunião que o app mostra.
const ctx = { window: {}, globalThis: {} };
ctx.window = ctx;
vm.runInNewContext(readFileSync(join(root, 'site', 'js', 'ev.js'), 'utf8'), ctx);
const { __EV: ev, __AG: ag } = ctx;
for (const t of ['', 's', 'd']) writeFileSync(join(out, ag.file(t)), ag.ics(ev, t));

writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Missão Ortodoxa da Bahia', short_name: 'Missão', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone',
  background_color: '#141110', theme_color: '#141110',
  icons: [{ src: 'img/selo-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/selo-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 2));
writeFileSync(join(out, '.nojekyll'), '');
console.log('site montado em out/');
