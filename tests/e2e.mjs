// Testes de navegador sobre o site montado. Uso: npm run build && npm run serve & npm run test:e2e
import { chromium } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://localhost:3100/missao-ortodoxa-bahia/';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0;
const fails = [];
const ok = (c, m) => { if (!c) throw new Error(m ?? 'falhou'); };
let cur = null;
async function t(name, fn) { const t0 = Date.now(); if (process.env.DEBUG) console.log("…", name); try { await fn(); pass++; if (process.env.DEBUG) console.log("  ok", ((Date.now() - t0) / 1000).toFixed(1) + "s"); } catch (e) { let extra = ''; try { if (cur && process.env.DEBUG) extra = ' | tela: ' + (await cur.innerText('#content')).replace(/\s+/g, ' ').slice(0, 400); } catch { /* sem tela */ } fails.push(`${name}: ${String(e.message).split('\n')[0]}${extra}`); } }
async function open(vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route('https://meet.jit.si/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'reunião' }));
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(BASE);
  await p.waitForSelector('#content .kc, #content .kt');
  cur = p;
  return p;
}
const perfil = (p) => p.evaluate(() => document.getElementById('who').click());
const como = async (p, r) => { await perfil(p); await p.click(`#content button[data-r="${r}"]`); };
const relogio = async (p, v) => { await perfil(p); await p.selectOption('#clk', v); };
const mod = async (p, m) => { const b = p.locator(`.bottom button[data-mod="${m}"]`); if (await b.count()) await b.click(); else { await p.click('.bottom button[data-more]'); await p.click(`.sheet-in button[data-mod="${m}"]`); } };
const aba = (p, n) => p.click(`#tabs button:has-text("${n}")`);
const txt = (p) => p.innerText('#content');
const btn = (p, n) => p.locator('#content button', { hasText: n }).first();

/* Carga e aparência */
for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 1280, height: 860 }]) {
  const p = await open(vp);
  const tag = vp.width + 'px';
  await t(`${tag} carrega sem erros`, async () => { await p.waitForTimeout(300); ok(p.errs.length === 0, p.errs[0]); });
  await t(`${tag} site sem moldura de aparelho e sem barra do protótipo`, async () => {
    const r = await p.evaluate(() => ({ w: document.getElementById('device').getBoundingClientRect().width, h: document.getElementById('device').getBoundingClientRect().height, roles: !!document.getElementById('roles'), b: getComputedStyle(document.getElementById('device')).borderTopWidth }));
    ok(Math.abs(r.w - vp.width) < 2 && Math.abs(r.h - vp.height) < 2 && !r.roles && r.b === '0px', JSON.stringify(r));
  });
  await t(`${tag} navegação certa para a largura`, async () => {
    const side = await p.isVisible('.side-brand');
    ok(side === vp.width >= 960, 'menu lateral');
    ok((await p.locator('.bottom button[data-more]').count()) === (vp.width >= 960 ? 0 : 1), 'botão Mais');
  });
  await t(`${tag} trocar de perfil pelo perfil`, async () => {
    await como(p, 'coro'); ok((await p.innerText('#who')).includes('Marta'));
    await como(p, 'gabriel');
  });
  await t(`${tag} sem rolagem horizontal da página`, async () => { ok((await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0); });
  await t(`${tag} fontes do protótipo carregadas`, async () => { ok(await p.evaluate(async () => { const a = await document.fonts.load('16px "IBM Plex Sans"'); const b = await document.fonts.load('12px "IBM Plex Mono"'); return a.length > 0 && b.length > 0; })); });
  await p.context().close();
}

/* Telas do protótipo: todos os perfis e módulos abrem */
{
  const p = await open();
  for (const r of ['padre', 'gabriel', 'dionisio', 'membro', 'catec', 'coro', 'orc']) {
    await t(`perfil ${r}: todos os módulos e abas abrem`, async () => {
      await como(p, r);
      const mods = await p.evaluate(() => [...document.querySelectorAll('.bottom button[data-mod]')].map((b) => b.dataset.mod));
      if (await p.locator('.bottom button[data-more]').count()) { await p.click('.bottom button[data-more]'); mods.push(...await p.evaluate(() => [...document.querySelectorAll('.sheet-in button[data-mod]')].map((b) => b.dataset.mod))); await p.click('.sheet-in button[data-close]'); }
      for (const m of mods) {
        await mod(p, m);
        const tabs = await p.locator('#tabs button').count();
        for (let i = 0; i < Math.max(1, tabs); i++) { if (tabs) await p.locator('#tabs button').nth(i).click(); ok((await txt(p)).trim().length > 0, `${m}/${i} vazio`); }
      }
      ok(p.errs.length === 0, p.errs[0]);
    });
  }
  await t('exemplos do protótipo presentes', async () => {
    await como(p, 'gabriel'); await mod(p, 'inicio');
    ok((await txt(p)).includes('Liberar o acesso de Bruno'));
    await mod(p, 'liturgico'); ok((await txt(p)).includes('Daniel the Stylite'));
    await mod(p, 'coro'); await aba(p, 'Folheto'); const f = await txt(p);
    ok(f.includes('PRELÚDIO') && f.includes('BENÇÃO FINAL') && f.includes('Missão Ortodoxa da Bahia.'));
  });
  await p.context().close();
}

/* Agenda: link automático e Google Calendar */
{
  const p = await open();
  await como(p, 'catec'); await mod(p, 'catequese'); await aba(p, 'Próximas');
  await t('agenda: cartão de importação para o Google Calendar', async () => {
    const h = decodeURIComponent(await p.getAttribute('[data-gcal] a:has-text("Assinar no Google Calendar")', 'href'));
    ok(h.startsWith('https://calendar.google.com/calendar/render?cid=webcal://') && h.endsWith('agenda-catequese-domingo.ics'), h);
    const ics = await p.getAttribute('[data-gcal] a:has-text("Baixar arquivo .ics")', 'href');
    const r = await p.request.get(new URL(ics, BASE).href);
    ok(r.status() === 200 && (await r.text()).includes('BEGIN:VEVENT'));
  });
  await t('agenda: gestão recebe a agenda das duas turmas', async () => {
    await como(p, 'gabriel'); await mod(p, 'catequese'); await aba(p, 'Próximas');
    ok((await p.getAttribute('[data-gcal] a:has-text("Baixar arquivo .ics")', 'href')) === 'agenda-catequese.ics');
    for (const f of ['agenda-catequese-sabado.ics', 'agenda-catequese-domingo.ics']) ok((await p.request.get(BASE + f)).status() === 200, f);
  });
  await t('evento: Google Calendar e link da reunião de cada horário', async () => {
    await p.click('#content .kc.k1[data-ev]');
    const hs = await p.$$eval('[data-agenda] a', (a) => a.map((x) => x.href));
    ok(hs.length === 2, 'dois horários');
    const loc = hs.map((h) => new URL(h).searchParams.get('location'));
    ok(loc.every((l) => l.startsWith('https://meet.jit.si/')) && loc[0] !== loc[1]);
    ok((await p.locator('[data-agenda] .lnk').count()) === 2, 'catequista vê o link');
  });
  await t('reunião: botão só 30 min antes, com o link do horário certo', async () => {
    ok((await p.locator('button[data-meet]').count()) === 0, 'fora do horário');
    await relogio(p, '2026-12-12T13:40'); await mod(p, 'catequese'); await aba(p, 'Próximas'); await p.click('#content .kc.k1[data-ev]');
    const m = await p.getAttribute('button.wide[data-meet]', 'data-meet');
    ok(m.includes('20261212-Sab14h'), m);
    await p.evaluate(() => { window.__abertos = []; window.open = (u) => { window.__abertos.push(u); return null; }; });
    await p.click('button.wide[data-meet]');
    const ab = await p.evaluate(() => window.__abertos);
    ok(ab.length === 1 && ab[0] === m, JSON.stringify(ab));
  });
  await t('reunião: catecúmeno de domingo não vê o link de sábado', async () => {
    await como(p, 'catec'); await mod(p, 'catequese'); await aba(p, 'Próximas'); await p.click('#content .kc.k1[data-ev]');
    ok((await p.locator('button[data-meet]').count()) === 0);
    ok((await p.locator('[data-agenda] .lnk').count()) === 0, 'link exposto ao catecúmeno');
    await relogio(p, '2026-12-13T17:40'); await mod(p, 'catequese'); await aba(p, 'Próximas'); await p.click('#content .kc.k1[data-ev]');
    ok((await p.getAttribute('button.wide[data-meet]', 'data-meet')).includes('20261213-Dom18h'));
  });
  await t('presença: link aberto pelo catequista, marcada uma vez', async () => {
    await relogio(p, '2026-12-12T13:40');
    await como(p, 'gabriel'); await mod(p, 'catequese'); await aba(p, 'Próximas'); await p.click('#content .kc.k1[data-ev]');
    await btn(p, 'Gerar link').click();
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Próximas');
    await btn(p, 'Estou presente').click();
    ok((await txt(p)).includes('Registrada às 14h12'));
  });
  await t('agenda sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

/* Gravação e materiais */
{
  const p = await open();
  await como(p, 'catec'); await mod(p, 'catequese'); await aba(p, 'Histórico'); await p.click('#content [data-ev]');
  await t('gravação: toca no app, por endereço temporário, sem baixar', async () => {
    await p.click('.pp');
    await p.waitForFunction(() => { const v = document.querySelector('video.pvid'); return v && v.src.startsWith('blob:') && v.readyState >= 1; });
    const v = await p.$eval('video.pvid', (e) => ({ cl: e.getAttribute('controlslist'), pip: e.disablePictureInPicture }));
    ok(v.cl.includes('nodownload') && v.pip);
    ok(await p.$eval('.player', (e) => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }));
    ok((await p.locator('#content a[href$=".mp4"], #content a[download][href*="media"]').count()) === 0);
  });
  await t('gravação continua do mesmo ponto após outra ação na tela', async () => {
    await p.$eval('video.pvid', (v) => { v.pause(); v.currentTime = 3; v.dispatchEvent(new Event('timeupdate')); });
    await btn(p, 'Resumo').click();
    await p.waitForFunction(() => { const v = document.querySelector('video.pvid'); return v && v.readyState >= 1 && v.currentTime >= 2.9; });
  });
  await t('slides: só leitura, sem copiar e sem baixar', async () => {
    await btn(p, 'Slides').click();
    ok((await p.innerText('.sld .sn')).startsWith('1 /'));
    await btn(p, 'Próximo ›').click(); ok((await p.innerText('.sld .sn')).startsWith('2 /'));
    ok((await p.$eval('[data-prot]', (e) => getComputedStyle(e).userSelect)) === 'none');
    ok(await p.$eval('[data-prot]', (e) => { const ev = new Event('copy', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }));
    ok((await p.locator('[data-prot] a').count()) === 0);
  });
  await t('resumo: só leitura', async () => {
    await btn(p, 'Resumo').click();
    ok((await p.innerText('.rsm')).includes('Este material não pode ser baixado'));
    ok(await p.$eval('.rsm', (e) => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }));
  });
  await t('impressão não mostra o material', async () => {
    await p.emulateMedia({ media: 'print' }); ok((await p.$eval('body', (e) => getComputedStyle(e).display)) === 'none'); await p.emulateMedia({ media: 'screen' });
  });
  await t('fontes: abrir, baixar e compartilhar', async () => {
    await btn(p, 'Fontes').click();
    const row = p.locator('#content [data-fonte="l1"]').first();
    ok((await row.locator('a:has-text("Abrir")').count()) === 1 && (await row.locator('a[download]').count()) === 1);
    const r = await p.request.get(new URL(await row.locator('a[download]').getAttribute('href'), BASE).href);
    ok(r.status() === 200 && r.headers()['content-type'].includes('pdf'));
    ok((await p.locator('#content [data-fonte="l3"] a[download]').count()) === 0, 'link não tem baixar');
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await row.locator('button[data-share]').click();
    ok((await p.evaluate(() => navigator.clipboard.readText())).endsWith('fontes/preparacao-para-a-confissao.pdf'));
  });
  await t('fontes na biblioteca e anexos das dúvidas abrem o arquivo', async () => {
    await como(p, 'gabriel'); await mod(p, 'catequese'); await aba(p, 'Biblioteca');
    ok((await p.locator('#content [data-fonte] a:has-text("Abrir")').count()) === 5);
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click('#content [data-dv="d1"]');
    ok((await p.getAttribute('a.att', 'href')) === 'fontes/preparacao-para-a-confissao.pdf');
  });
  await t('materiais sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

/* Dúvidas: fluxo dos dois catequistas, como no protótipo */
{
  const p = await open();
  const Q = 'Por que acendemos velas?';
  await t('dúvida: pergunta vai aos catequistas', async () => {
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Dúvidas');
    await btn(p, 'Perguntar ao catequista').click(); await p.fill('#f-msg', Q); await btn(p, 'Enviar').click();
    ok((await txt(p)).includes('Aguardando resposta'));
  });
  await t('dúvida: Gabriel responde com anexo e catequese; vai para Dionísio', async () => {
    await como(p, 'gabriel'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    await p.fill('#f-msg', 'A vela é sinal da oração.');
    await p.click('button[data-act="att:l1"]'); await p.click('#content button[data-act^="ref:"] >> nth=0');
    await btn(p, 'Enviar para revisão de Dionísio').click();
    ok((await txt(p)).includes('Aguardando Dionísio'));
  });
  await t('dúvida: quem perguntou ainda não vê a resposta', async () => {
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    ok(!(await txt(p)).includes('sinal da oração'));
  });
  await t('dúvida: Dionísio revisa, Gabriel aceita, resposta enviada', async () => {
    await como(p, 'dionisio'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    await btn(p, 'Revisar').click(); await p.fill('#f-msg', 'A vela é sinal da oração e da luz de Cristo.'); await p.fill('#dv-note', 'Acrescentei a luz.');
    await btn(p, 'Enviar sugestões').click();
    await como(p, 'gabriel'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    ok((await txt(p)).includes('Acrescentei a luz.'));
    await btn(p, 'Aceitar e enviar').click();
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    const x = await txt(p); ok(x.includes('luz de Cristo') && x.toUpperCase().includes('REVISADO POR DIONÍSIO'));
  });
  await t('dúvida: pedido de publicação e permissão de quem perguntou', async () => {
    await como(p, 'dionisio'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click('#content button[data-act="dvt:r"]'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    await btn(p, 'Tornar pública').click();
    await como(p, 'membro'); await mod(p, 'catequese'); await aba(p, 'Dúvidas'); await p.click('#content button[data-act="dvt:p"]'); await p.click(`#content [data-dv]:has-text("${Q}")`);
    await btn(p, 'Permitir').click(); ok((await txt(p)).includes('Público'));
  });
  await t('dúvidas sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

/* Recursos: depois da bênção */
{
  const p = await open();
  await t('recursos: bênção, dados de pagamento, pagamento, nota e recebimento', async () => {
    await como(p, 'gabriel'); await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"], #content .kc[data-rd="dm1"]');
    await btn(p, 'Bênção concedida').click();
    await como(p, 'membro'); await mod(p, 'tarefas'); ok((await txt(p)).includes('Enviar os dados de pagamento'));
    await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"]'); await p.fill('#rd-pix', 'pix@exemplo.com'); await btn(p, 'Enviar para Gabriel').click();
    await como(p, 'dionisio'); await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"]'); ok(!(await txt(p)).includes('pix@exemplo.com'), 'Dionísio vê o pix');
    await como(p, 'gabriel'); await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"]'); ok((await txt(p)).includes('pix@exemplo.com'));
    await btn(p, 'Registrar pagamento').click();
    await mod(p, 'tarefas'); ok((await txt(p)).includes('Lançar na planilha de fluxo de caixa'));
    await como(p, 'membro'); await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"]'); ok((await btn(p, 'Recebido na missão').count()) === 0);
    await p.fill('#rd-nota', 'NF 123'); await btn(p, 'Enviar a nota').click();
    await como(p, 'gabriel'); await mod(p, 'recursos'); await p.click('#content [data-rd="dm1"]'); await btn(p, 'Recebido na missão').click();
    ok((await p.locator('.tl li.done').count()) === 10);
  });
  await t('recursos sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

await browser.close();
console.log(`${pass} passaram, ${fails.length} falharam`);
for (const f of fails) console.log(' ✗ ' + f);
process.exit(fails.length ? 1 : 0);
