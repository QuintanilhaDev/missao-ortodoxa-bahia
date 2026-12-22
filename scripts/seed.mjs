// Gera o SQL com os dados iniciais: agenda da missão e repertório do coro.
import { readFileSync, writeFileSync } from 'node:fs';
const ctx = { __EV: JSON.parse(readFileSync('supabase/dados/eventos-iniciais.json', 'utf8')) };
const W = 'Rua Itaquaraci, 278E · Lobato';
const ev = ctx.__EV.filter((e) => !['bat', 'o1'].includes(e.id)).map((e) => {
  const o = { ...e }; delete o.c; delete o.rs; if (o.w === 'Online · Meet') o.w = 'Online · reunião pelo app'; return o;
});
const ag = new Set(ev.filter((e) => e.ty === 'agape').map((e) => e.d));
const add = (d) => {
  if (!ev.some((e) => e.ty === 'lit' && e.d === d)) ev.push({ id: 'l' + d.replace(/-/g, ''), d, o: 9, t: '10h30', ty: 'lit', n: 'Divina Liturgia', w: W });
  if (!ag.has(d)) ev.push({ id: 'ag' + d.replace(/-/g, ''), d, o: 12, t: 'após', ty: 'agape', n: 'Ágape', sub: 'a Divina Liturgia', w: W });
};
for (let t = Date.UTC(2026, 11, 20); t <= Date.UTC(2027, 2, 28); t += 7 * 864e5) add(new Date(t).toISOString().slice(0, 10));
const SONGS = ['Kyrie Eleison','Filho Unigênito','Trisagion','Aleluia','Hino Querubínico','Trindade Consubstancial e Indivisível','É digno e justo adorar o Pai','Triplamente Santo','Nós te louvamos','É verdadeiramente digno e justo','Um só é santo','Kinonikon','Salmo 135','Vimos a verdadeira luz'];
const MOM = { 'Hino Querubínico': 'Grande Entrada', Kinonikon: 'Comunhão', 'Vimos a verdadeira luz': 'Após a comunhão' };
const TXT = { Trisagion: 'Santo Deus, Santo forte, Santo imortal, tem piedade de nós! (3 vezes)' };
const cantos = SONGS.map((n, i) => ({ id: 'ct' + (i + 1), n, ord: i + 1, mom: MOM[n] || '', txt: TXT[n] || '', vars: [{ id: 'v1', t: 'Versão 1', l: 'Português' }] }));
const q = (s) => "'" + s.replace(/'/g, "''") + "'";
const rows = [...ev.map((e) => ['evento', e.id, e]), ...cantos.map((c) => ['canto', c.id, c]), ['config', 'custeio', { v: 'misto' }]];
const sql = 'insert into public.registros (colecao, id, dono, dados) values\n' + rows.map(([c, i, d]) => `(${q(c)}, ${q(i)}, null, ${q(JSON.stringify(d))}::jsonb)`).join(',\n') + '\non conflict do nothing;\n';
writeFileSync('supabase/migrations/003_dados_iniciais.sql', '-- Agenda inicial da missão e repertório do coro.\n' + sql);
console.log(rows.length, 'linhas', sql.length, 'bytes');
