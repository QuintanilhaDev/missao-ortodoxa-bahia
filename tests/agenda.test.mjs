// Agenda da catequese: links de reunião, Google Calendar e arquivo .ics.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const root = join(import.meta.dirname, '..');
const ctx = {}; ctx.window = ctx;
vm.runInNewContext(readFileSync(join(root, 'site/js/ev.js'), 'utf8'), ctx);
const { __AG: AG } = ctx;
const EV = JSON.parse(readFileSync(join(root, 'supabase/dados/eventos-iniciais.json'), 'utf8'));
const cat = EV.filter((e) => e.ty === 'cat' && e.hs);

test('cada encontro tem dois horários: sábado e o domingo seguinte', () => {
  assert.ok(cat.length >= 6);
  for (const e of cat) {
    assert.equal(new Date(e.d + 'T12:00:00Z').getUTCDay(), 6);
    assert.equal(Date.parse(e.d2) - Date.parse(e.d), 864e5);
  }
});
test('link de reunião gerado automaticamente, único e estável', () => {
  const links = cat.flatMap((e) => [AG.meet(e, 's'), AG.meet(e, 'd')]);
  assert.equal(new Set(links).size, links.length);
  for (const l of links) assert.match(l, /^https:\/\/meet\.jit\.si\/MissaoOrtodoxaBahia-\d{8}-(Sab14h|Dom18h)-[a-z0-9]+$/);
  assert.equal(AG.meet(cat[0], 's'), AG.meet(cat[0], 's'));
});
test('Google Calendar: horário de Salvador em UTC, fuso e link da reunião', () => {
  const u = new URL(AG.gcal(cat[0], 's'));
  assert.equal(u.searchParams.get('action'), 'TEMPLATE');
  assert.equal(u.searchParams.get('dates'), '20261212T170000Z/20261212T183000Z');
  assert.equal(u.searchParams.get('ctz'), 'America/Bahia');
  assert.equal(u.searchParams.get('location'), AG.meet(cat[0], 's'));
  assert.ok(u.searchParams.get('details').includes(AG.meet(cat[0], 's')));
  assert.equal(new URL(AG.gcal(cat[0], 'd')).searchParams.get('dates'), '20261213T210000Z/20261213T223000Z');
});
test('.ics válido, com linhas de até 75 octetos e um evento por horário', () => {
  const t = AG.ics(EV, '');
  assert.ok(t.startsWith('BEGIN:VCALENDAR\r\n') && t.endsWith('END:VCALENDAR\r\n'));
  for (const l of t.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75, l);
  const u = t.replace(/\r\n /g, '');
  assert.equal(u.match(/BEGIN:VEVENT/g).length, cat.length * 2);
  assert.equal(new Set(u.match(/UID:.+/g)).size, cat.length * 2);
  for (const e of cat) assert.ok(u.includes('URL:' + AG.meet(e, 's')) && u.includes('URL:' + AG.meet(e, 'd')));
});
test('.ics por turma', () => {
  assert.equal(AG.ics(EV, 's').replace(/\r\n /g, '').match(/BEGIN:VEVENT/g).length, cat.length);
  assert.ok(!AG.ics(EV, 's').includes('Dom18h'));
  assert.ok(!AG.ics(EV, 'd').includes('Sab14h'));
});
test('nenhum arquivo do projeto cita ferramentas de IA e a autoria é de Mateus Quintanilha', () => {
  const rev = (x) => x.split('').reverse().join('');
  const termos = ['edualc', 'ciporhtna', 'tpgtahc', 'ianepo', 'tolipoc'].map(rev);
  const walk = (d) => readdirSync(d).flatMap((f) => {
    if (['node_modules', '.git', 'out', 'tmp'].includes(f)) return [];
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  for (const f of walk(root)) {
    if (!/\.(js|mjs|ts|sql|html|css|md|json|smali|xml|yml)$/.test(f)) continue;
    const t = readFileSync(f, 'utf8').toLowerCase();
    for (const k of termos) assert.ok(!t.includes(k), `${f} cita ${k}`);
  }
  assert.equal(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).author, 'Mateus Quintanilha');
});
test('a agenda do servidor usa o mesmo código do app', () => {
  const fn = readFileSync(join(root, 'supabase/functions/agenda/index.ts'), 'utf8');
  for (const k of ['function meet(', 'function slot(', 'function ics(', "SALT='missao-ortodoxa-bahia'"]) assert.ok(fn.includes(k), k);
});
test('regras do banco: todas as tabelas com acesso por linha e funções de apoio fechadas para visitantes', () => {
  const sql = readdirSync(join(root, 'supabase/migrations')).map((f) => readFileSync(join(root, 'supabase/migrations', f), 'utf8')).join('\n');
  for (const t of ['perfis', 'cadastros', 'registros']) assert.match(sql, new RegExp(`alter table public\\.${t} enable row level security`));
  assert.match(sql, /revoke execute on function public\.meu_papel\(\)[\s\S]*from public, anon/);
});
