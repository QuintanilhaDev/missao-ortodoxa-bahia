// Teste ponta a ponta contra o banco de verdade: cada pessoa entra com a própria conta.
// Uso: CONTAS=/caminho/contas.json node tests/e2e.mjs   (o site precisa estar em http://localhost:3100)
// contas.json: {"gabriel":[email,senha],"padre":[...],"dionisio":[...],"membro":[...],"catec":[...],"coro":[...],"orc":[...]}
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const C = JSON.parse(readFileSync(process.env.CONTAS, 'utf8'));
const BASE = process.env.BASE || 'http://localhost:3100/missao-ortodoxa-bahia/';
const TAG = 'T' + Date.now().toString(36);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let ok = 0, falhas = 0;
const erros = [];
mkdirSync('tests/tmp', { recursive: true });

async function t(nome, fn) {
  if (process.env.SO && !new RegExp(process.env.SO, 'i').test(nome)) return;
  try { await fn(); ok++; console.log('ok  ', nome); }
  catch (e) { falhas++; console.log('FALHA', nome, '\n     ', String(e.message || e).split('\n').slice(0, 3).join(' | ')); }
}
function assert(c, m) { if (!c) throw new Error(m); }

async function entrar(role, w = 1280) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erros.push(role + ': ' + e.message));
  p.setDefaultTimeout(15000);
  await p.goto(BASE);
  await p.fill('#lg-e', C[role][0]); await p.fill('#lg-s', C[role][1]);
  await p.click('button[data-act=entrar]');
  await p.waitForSelector('#bottom button[data-mod]');
  return p;
}
async function mod(p, m, aba) {
  if (await p.$(`#bottom button[data-mod="${m}"]`)) await p.click(`#bottom button[data-mod="${m}"]`);
  else { await p.click('#bottom button[data-more]'); await p.click(`#sheet button[data-mod="${m}"]`); }
  if (aba !== undefined) await p.click(`#tabs button[data-aba="${aba}"]`);
}
const btn = (p, act) => p.click(`#content [data-act="${act}"]`);
const texto = (p) => p.$eval('#content', (c) => c.innerText);
async function espera(p, re, ms = 15000) {
  try { await p.waitForFunction((s) => new RegExp(s, 'i').test(document.querySelector('#content').innerText), re.source || re, { timeout: ms }); }
  catch (e) { throw new Error('não apareceu ' + re + ' · tela: ' + (await texto(p)).replace(/\s+/g, ' ').slice(0, 400)); }
}
async function salvo(p) { await p.waitForTimeout(1500); }

// ---------------------------------------------------------------------------
const g = await entrar('gabriel');
const d = await entrar('dionisio');
const m = await entrar('membro', 390);
const cat = await entrar('catec', 390);
const orc = await entrar('orc');
const coro = await entrar('coro');

const AULA = 'Aula ' + TAG;
let aulaId = '';

await t('Gabriel cria uma aula de catequese com sábado e domingo', async () => {
  await mod(g, 'catequese', 1);
  await btn(g, 'evnew:cat');
  await g.fill('#f-n', AULA);
  const hoje = await g.evaluate(() => new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10));
  await g.fill('#f-d', hoje);
  await btn(g, 'evsave');
  await espera(g, /Gerar link/);
  await salvo(g);
  aulaId = await g.evaluate((n) => { const el = [...document.querySelectorAll('[data-act^="genlink:"]')][0]; return el ? el.dataset.act.split(':')[1] : ''; }, AULA);
  assert(aulaId, 'aula sem botão de link de presença');
});

await t('A aula aparece ao vivo para o catecúmeno, sem recarregar', async () => {
  await mod(cat, 'catequese', 1);
  await espera(cat, new RegExp(AULA), 15000);
});

await t('Gabriel gera o link de presença e o catecúmeno marca presença pelo link', async () => {
  await btn(g, 'genlink:' + aulaId);
  await espera(g, /Presença · link ativo/);
  await salvo(g);
  await cat.goto('about:blank'); await cat.goto(BASE + '#p/' + aulaId);
  await cat.waitForSelector('#bottom button[data-mod]');
  await espera(cat, /Estou presente/);
  await btn(cat, 'mark:' + aulaId);
  await espera(cat, /Registrada às/);
  await salvo(cat);
  await cat.goto('about:blank'); await cat.goto(BASE + '#p/' + aulaId);
  await cat.waitForSelector('#bottom button[data-mod]');
  await espera(cat, /Registrada às/);
  await espera(g, /link ativo[\s\S]*\n1\n/, 15000);
});

await t('Presença não muda depois de marcada (o banco recusa alteração)', async () => {
  const r = await cat.evaluate(async (id) => { const sb = window.supabase.createClient(window.__CFG.url, window.__CFG.key, { auth: { storageKey: 'missao-sessao' } });
    const u = (await sb.auth.getUser()).data.user.id; const x = await sb.from('registros').update({ dados: { ev: id, h: '00h00', u } }).eq('colecao', 'presenca').eq('id', id + ':' + u).select(); return x.data ? x.data.length : -1; }, aulaId);
  assert(r === 0, 'presença foi alterada');
});

const PASSADA = 'c2';
await t('Gabriel cadastra fonte na biblioteca e publica gravação, slides, resumo e fonte de uma aula', async () => {
  await mod(g, 'catequese', 4);
  await btn(g, 'libnew');
  await g.fill('#l-t', 'Fonte ' + TAG);
  writeFileSync('tests/tmp/fonte.pdf', '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
  await g.setInputFiles('#l-f', 'tests/tmp/fonte.pdf');
  await btn(g, 'libsave');
  await espera(g, new RegExp('Fonte ' + TAG));
  await mod(g, 'admin', 1);
  await g.click(`#content [data-act="amat:${PASSADA}"]`);
  await g.setInputFiles('#am-v', 'tests/fixtures/video.mp4');
  await espera(g, /Gravação enviada/, 60000);
  await g.fill('#am-s', 'Primeiro slide ' + TAG + '\nTópico A\n---\nSegundo slide\nTópico B');
  await g.fill('#am-r', 'Resumo da aula ' + TAG + '.\n\nSegundo parágrafo.');
  await g.click(`#content button[data-act^="amatf:"]:has-text("Fonte ${TAG}")`);
  await btn(g, 'amatsave:' + PASSADA);
  await espera(g, /Material salvo/, 60000);
  await salvo(g);
});

await t('O catecúmeno assiste à gravação sem link de download e lê slides e resumo protegidos', async () => {
  await mod(cat, 'catequese', 2);
  await cat.click(`#content [data-ev="${PASSADA}"]`);
  await btn(cat, 'play:' + PASSADA);
  await cat.waitForFunction(() => { const v = document.querySelector('video.pvid'); return v && /^blob:/.test(v.src); }, null, { timeout: 30000 });
  const cl = await cat.$eval('video.pvid', (v) => v.getAttribute('controlslist'));
  assert(/nodownload/.test(cl), 'player sem nodownload');
  await btn(cat, 'mat:slides:' + PASSADA);
  await espera(cat, new RegExp('Primeiro slide ' + TAG));
  assert(await cat.$('#content [data-prot="1"]'), 'slides sem proteção');
  await btn(cat, 'sl:1'); await espera(cat, /Segundo slide/);
  await btn(cat, 'mat:resumo:' + PASSADA);
  await espera(cat, new RegExp('Resumo da aula ' + TAG));
  await btn(cat, 'mat:fontes:' + PASSADA);
  await espera(cat, new RegExp('Fonte ' + TAG));
  const dl = await cat.$eval('#content a[download]', (a) => a.href);
  const r = await cat.evaluate((u) => fetch(u).then((x) => x.status), dl);
  assert(r === 200 && /[?&]download=/.test(dl), 'fonte não baixa: ' + r + ' ' + dl);
});

await t('Dúvida: catecúmeno pergunta, Gabriel responde, Dionísio revisa e aprova, catecúmeno lê', async () => {
  await mod(cat, 'catequese', 3);
  await cat.click('#content [data-act="dvt:p"]');
  await btn(cat, 'dvnew');
  await cat.fill('#f-msg', 'Pergunta ' + TAG);
  await btn(cat, 'dvsendq');
  await salvo(cat);
  await mod(g, 'catequese', 3); await g.click('#content [data-act="dvt:p"]');
  await espera(g, new RegExp('Pergunta ' + TAG));
  await g.click(`#content [data-dv]:has-text("Pergunta ${TAG}")`);
  await g.fill('#f-msg', 'Resposta ' + TAG);
  await g.click('#content [data-act^="dvsend:"]');
  await espera(g, /Em revisão/);
  await salvo(g);
  await mod(d, 'inicio');
  await espera(d, new RegExp('Revisar a resposta'), 15000);
  await d.click('#content .k-go');
  await espera(d, new RegExp('Resposta ' + TAG));
  await d.click('#content [data-act^="dvok:"]');
  await salvo(d);
  await mod(cat, 'catequese', 3); await cat.click('#content [data-act="dvt:p"]');
  await cat.click(`#content [data-dv]:has-text("Pergunta ${TAG}")`);
  await espera(cat, new RegExp('Resposta ' + TAG));
  await espera(cat, /revisado por/);
});

const REC = 'Recurso ' + TAG;
await t('Recursos: do pedido do membro até "Recebida na missão"', async () => {
  await mod(m, 'recursos', 0);
  await btn(m, 'rdnew');
  await m.fill('#rf-n', REC); await m.fill('#rf-w', 'motivo'); await m.fill('#rf-c', 'contexto');
  await btn(m, 'rdsend'); await salvo(m);
  await mod(g, 'recursos', 0);
  await espera(g, new RegExp(REC));
  await g.click(`#content [data-rd]:has-text("${REC}")`);
  await g.click('#content [data-act^="rok:"]'); await salvo(g);
  await mod(orc, 'recursos', 1);
  await espera(orc, new RegExp(REC));
  await orc.click(`#content [data-cq]:has-text("${REC}")`);
  await orc.click('#content [data-act^="qacc:"]'); await salvo(orc);
  await btn(orc, 'qnew');
  await orc.fill('#q-emp', 'Empresa ' + TAG); await orc.fill('#q-pr', 'R$ 100,00'); await orc.fill('#q-pz', '5 dias');
  await orc.click('#content [data-act^="qsave:"]');
  await orc.click('#content [data-act^="qdone:"]'); await salvo(orc);
  await mod(g, 'recursos', 1);
  await g.click(`#content [data-cq]:has-text("${REC}")`);
  await g.click('#content [data-act^="qok:"]'); await salvo(g);
  await mod(g, 'recursos', 0);
  await g.click(`#content [data-rd]:has-text("${REC}")`);
  await g.click('#content [data-act^="bless:"]'); await salvo(g);
  await mod(m, 'recursos', 0);
  await m.click(`#content [data-rd]:has-text("${REC}")`);
  await espera(m, /Enviar os dados de pagamento/);
  await m.fill('#rd-pix', 'pix-' + TAG);
  await m.click('#content [data-act^="pixsend:"]'); await salvo(m);
  await mod(g, 'recursos', 0);
  await g.click(`#content [data-rd]:has-text("${REC}")`);
  await espera(g, new RegExp('pix-' + TAG));
  await g.click('#content [data-act^="pay:"]'); await salvo(g);
  await mod(g, 'tarefas');
  await espera(g, new RegExp('Lançar na planilha de fluxo de caixa: ' + REC.toLowerCase()));
  await mod(m, 'recursos', 0);
  await m.click(`#content [data-rd]:has-text("${REC}")`);
  await m.fill('#rd-nota', 'NF-' + TAG);
  await m.click('#content [data-act^="notasend:"]'); await salvo(m);
  await mod(g, 'recursos', 0);
  await g.click(`#content [data-rd]:has-text("${REC}")`);
  await espera(g, new RegExp('NF-' + TAG));
  await g.click('#content [data-act^="recv:"]'); await salvo(g);
  await espera(g, /Recebida na missão/);
});

await t('Dados de pagamento ficam ocultos para o orçamentista e o padre', async () => {
  const p = await entrar('padre');
  for (const pg of [orc, p]) {
    const n = await pg.evaluate(async () => { const sb = window.supabase.createClient(window.__CFG.url, window.__CFG.key, { auth: { storageKey: 'missao-sessao' } }); const r = await sb.from('registros').select('id').eq('colecao', 'demanda_priv'); return r.data.length; });
    assert(n === 0, 'vê dados de pagamento');
  }
  await p.close();
});

await t('O membro não consegue pular etapas da demanda (o banco recusa)', async () => {
  await mod(m, 'recursos', 0);
  const r = await m.evaluate(async () => { const sb = window.supabase.createClient(window.__CFG.url, window.__CFG.key, { auth: { storageKey: 'missao-sessao' } });
    const u = (await sb.auth.getUser()).data.user.id; const id = 'dm' + Date.now();
    await sb.from('registros').insert({ colecao: 'demanda', id, dados: { id, n: 'x', s: 'analise', by: u, q: [] } });
    const x = await sb.from('registros').update({ dados: { id, n: 'x', s: 'pix', by: u, q: [] } }).eq('colecao', 'demanda').eq('id', id);
    await sb.from('registros').delete().eq('colecao', 'demanda').eq('id', id);
    return x.error ? x.error.message : 'aceitou'; });
  assert(/não permitida/.test(r), r);
});

await t('Divina Liturgia: membro confirma presença e assume item do ágape; a gestão vê a contagem', async () => {
  await mod(m, 'cronograma');
  await m.click('#content [data-view="lista"]');
  await m.click('#content [data-filter="lit"]');
  const lit = await m.$eval('#content .kc.k1[data-ev]', (x) => x.dataset.ev);
  await m.click('#content .kc.k1[data-ev]');
  if (await m.getAttribute(`#content button[data-rsvp="${lit}:c"]`, 'aria-pressed') !== 'true') { await m.click(`#content button[data-rsvp="${lit}:c"]`); await salvo(m); }
  await btn(m, 'evback');
  await mod(m, 'agapes');
  await m.click('#content [data-ag]');
  if (await m.$('#content [data-act^="idrop:"]')) { await m.click('#content [data-act^="idrop:"]'); await salvo(m); }
  await m.click('#content [data-act^="itake:"]'); await salvo(m);
  await espera(m, /Responsável: Você/);
  await mod(g, 'agapes');
  await espera(g, /1 pessoas prováveis|1 pessoa/);
});

await t('Tarefa enviada ao coro aparece para o coro e some quando concluída', async () => {
  await mod(g, 'tarefas');
  await btn(g, 'tknew');
  await g.fill('#tk-t', 'Tarefa ' + TAG); await g.selectOption('#tk-to', 'coro');
  await btn(g, 'tksave'); await salvo(g);
  await mod(coro, 'tarefas');
  await espera(coro, new RegExp('Tarefa ' + TAG));
  await coro.click(`#content [data-act^="tkdone:"]`); await salvo(coro);
  await espera(coro, /Ensaiar|Nenhuma tarefa/);
});

const NOVO = { nome: 'Pessoa ' + TAG, email: TAG.toLowerCase() + '@exemplo.com' };
let cred = null;
await t('Cadastro público, liberação por Gabriel e primeiro acesso com troca de senha', async () => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 } }); const p = await ctx.newPage();
  await p.goto(BASE + '#cadastro');
  await p.waitForSelector('#cd-nome');
  await p.fill('#cd-nome', NOVO.nome); await p.fill('#cd-email', NOVO.email); await p.fill('#cd-tel', '(71) 99999-0000');
  await p.selectOption('#cd-dia', 'd'); await p.fill('#cd-dv', 'Dúvida do cadastro ' + TAG);
  await p.click('button[data-act=cadenviar]');
  await espera(p, /Cadastro enviado/);
  await mod(g, 'pessoas', 1);
  await espera(g, new RegExp(NOVO.nome));
  await g.waitForTimeout(1500);
  await g.click(`#content [data-pp]:has-text("${NOVO.nome}")`);
  await espera(g, new RegExp(NOVO.email));
  await g.click('#content [data-act^="ppok:"]');
  await espera(g, /Acesso pronto/);
  cred = await g.evaluate(() => { const r = [...document.querySelectorAll('.qrow')].map((x) => x.innerText.split('\n')); return { e: r[0][1], s: r[1][1] }; });
  await btn(g, 'credx');
  await p.goto(BASE); await p.reload();
  await p.fill('#lg-e', cred.e); await p.fill('#lg-s', cred.s); await p.click('button[data-act=entrar]');
  await p.waitForSelector('#bottom button[data-mod]');
  await p.click('[data-act="profile"]:visible'); await p.click('#content [data-act=pwedit]');
  await p.fill('#pw-1', 'senha-nova-' + TAG); await p.fill('#pw-2', 'senha-nova-' + TAG);
  await p.click('#content [data-act=pwsave]');
  await espera(p, /Senha alterada/);
  await p.click('#content [data-act=sair]');
  await p.waitForSelector('#lg-e');
  await p.fill('#lg-e', cred.e); await p.fill('#lg-s', 'senha-nova-' + TAG); await p.click('button[data-act=entrar]');
  await p.waitForSelector('#bottom button[data-mod]');
  await mod(p, 'catequese', 3);
  await espera(p, new RegExp('Dúvida do cadastro ' + TAG));
  await ctx.close();
});

await t('Gabriel desativa o acesso e a pessoa não entra mais', async () => {
  await mod(g, 'pessoas', 1);
  await g.click(`#content [data-pp]:has-text("${NOVO.nome}")`);
  await g.click('#content [data-act^="ppoff:"]'); await salvo(g);
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(BASE); await p.fill('#lg-e', cred.e); await p.fill('#lg-s', 'senha-nova-' + TAG); await p.click('button[data-act=entrar]');
  await espera(p, /não está ativo/);
  await ctx.close();
});

await t('Perfil: o membro edita os dados e envia uma foto', async () => {
  await m.click('[data-act="profile"]:visible'); await btn(m, 'pfedit');
  await m.fill('#pf-contato', '(71) 98888-' + TAG.slice(-4));
  await btn(m, 'pfsave'); await espera(m, /Perfil salvo/);
  await m.setInputFiles('#pf-photo', 'public/img/selo-64.png');
  await m.waitForSelector('#content img.av.lg', { timeout: 20000 });
});

await t('Coro: Gabriel edita o texto do canto e envia o áudio; o coro ouve', async () => {
  await mod(g, 'coro', 0);
  await g.click('#content [data-co="0"]'); await btn(g, 'credit');
  await g.fill('#ce-t', 'Texto do canto ' + TAG);
  await g.setInputFiles('#content input[data-up^="audio:"]', 'tests/fixtures/audio.wav');
  await espera(g, /Áudio enviado/, 30000);
  await g.fill('#ce-t', 'Texto do canto ' + TAG);
  await g.click('#content [data-act^="crupd:"]'); await salvo(g);
  await mod(coro, 'coro', 0);
  await coro.click('#content [data-co="0"]');
  await espera(coro, new RegExp('Texto do canto ' + TAG));
  await coro.waitForSelector('#content audio');
});

await t('Visão geral da administração mostra os números reais', async () => {
  await mod(g, 'admin', 0);
  await espera(g, /Pessoas com acesso/);
  const tx = await texto(g);
  assert(/Demandas em andamento/i.test(tx) && /Presença média/i.test(tx), 'faltam indicadores');
});

await t('Pessoas sem permissão não veem finanças nem pessoas', async () => {
  const mods = await m.$$eval('#bottom button[data-mod]', (bs) => bs.map((x) => x.dataset.mod));
  assert(!mods.includes('financas') && !mods.includes('pessoas') && !mods.includes('admin'), mods.join());
  const n = await m.evaluate(async () => { const sb = window.supabase.createClient(window.__CFG.url, window.__CFG.key, { auth: { storageKey: 'missao-sessao' } }); const a = await sb.from('perfis').select('id'); const c = await sb.from('cadastros').select('id'); return a.data.length + ':' + c.data.length; });
  assert(n === '1:0', n);
});

console.log(`\n${ok} ok, ${falhas} falhas`);
if (erros.length) console.log('Erros de página:\n' + erros.join('\n'));
writeFileSync('tests/tmp/ultimo-tag.txt', TAG);
await b.close();
process.exit(falhas ? 1 : 0);
