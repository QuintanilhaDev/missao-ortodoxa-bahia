// Testes de navegador contra o build estático. Uso: node tests/serve.mjs & node tests/e2e.mjs
import { chromium } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://localhost:3100/missao-ortodoxa-bahia/';
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0;
const fails = [];
async function t(name, fn) {
  try { await fn(); pass++; } catch (e) { fails.push(`${name}: ${String(e.message).split('\n')[0]}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m ?? 'falhou'); };

async function open(vp, q = '') {
  const ctx = await browser.newContext({ viewport: vp });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto(BASE + q);
  await p.waitForSelector('.shell');
  return p;
}
const wide = (p) => p.viewportSize().width >= 960;
async function como(p, role) {
  if ((await p.getAttribute('.shell', 'data-role')) === role) return;
  await p.click(wide(p) ? '.me' : '.me-btn');
  await p.click(`[data-role="${role}"]`);
  await p.waitForSelector(`.shell[data-role="${role}"]`);
}
async function ir(p, path) { await p.evaluate((h) => { location.hash = '#/' + h; }, path); await p.waitForTimeout(120); }
const txt = async (p) => { await p.waitForTimeout(120); return p.innerText('.content'); };
const btn = (p, name) => p.getByRole('button', { name, exact: true });

/* ── Carga, navegação e aparência ── */
for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 1280, height: 800 }]) {
  const tag = `${vp.width}px`;
  const p = await open(vp);
  await t(`${tag} carrega sem erros`, async () => { ok((await p.title()).includes('Missão Ortodoxa'), 'título'); await p.waitForTimeout(300); ok(p.errs.length === 0, p.errs[0]); });
  await t(`${tag} navegação certa para o tamanho`, async () => {
    ok((await p.isVisible('.side')) === vp.width >= 960, 'lateral'); ok((await p.isVisible('.bnav')) === vp.width < 960, 'barra inferior');
  });
  await t(`${tag} sem rolagem horizontal em nenhum módulo`, async () => {
    for (const h of ['inicio', 'catequese/agenda', 'catequese/historico/t01', 'catequese/duvidas/d2', 'catequese/biblioteca', 'cronograma/eventos', 'cronograma/liturgico', 'tarefas', 'recursos/demandas/dm1', 'recursos/cotacoes/dm3', 'agapes', 'coro/leitura', 'pessoas/cadastro', 'financas/prioridades']) {
      await ir(p, h);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(over <= 0, `${h} estoura ${over}px`);
    }
  });
  await t(`${tag} cantos retos em tudo`, async () => {
    await ir(p, 'catequese/agenda');
    const r = await p.evaluate(() => [...document.querySelectorAll('*')].filter((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0).length);
    ok(r === 0, `${r} elementos arredondados`);
  });
  await t(`${tag} alvos de toque com pelo menos 34px`, async () => {
    await ir(p, 'catequese/agenda');
    const small = await p.evaluate(() => [...document.querySelectorAll('.content button, .content a.btn, .bnav button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height < 34; }).length);
    ok(small === 0, `${small} alvos pequenos`);
  });
  await p.context().close();
}

/* ── Agenda: Google Calendar e link automático ── */
{
  const p = await open({ width: 390, height: 844 });
  await ir(p, 'catequese/agenda');
  await t('agenda: assinar no Google Calendar aponta para o .ics publicado', async () => {
    const h = decodeURIComponent(await p.getAttribute('a:has-text("Assinar no Google Calendar")', 'href'));
    ok(h.startsWith('https://calendar.google.com/calendar/render?cid=webcal://') && h.endsWith('/agenda-catequese.ics'), h);
  });
  await t('agenda: filtro de turma troca o arquivo', async () => {
    await p.click('.gcal .seg button:has-text("Sábado 14h")');
    ok((await p.getAttribute('a:has-text("Baixar arquivo .ics")', 'href')).endsWith('agenda-catequese-sabado.ics'));
    ok((await p.locator('.sess').count()) === 7, 'só sábados');
    await p.click('.gcal .seg button:has-text("As duas turmas")');
  });
  await t('agenda: os três arquivos .ics respondem como calendário', async () => {
    for (const f of ['agenda-catequese.ics', 'agenda-catequese-sabado.ics', 'agenda-catequese-domingo.ics']) {
      const r = await p.request.get(BASE + f);
      ok(r.status() === 200 && (await r.text()).includes('BEGIN:VEVENT'), f);
    }
  });
  await t('agenda: cada encontro tem botão do Google Calendar com o link da reunião', async () => {
    const hs = await p.$$eval('.sess a:has-text("Google Calendar")', (a) => a.map((x) => x.href));
    ok(hs.length === 14, `${hs.length} encontros`);
    ok(hs.every((h) => new URL(h).searchParams.get('location').startsWith('https://meet.jit.si/')), 'link');
    ok(new Set(hs.map((h) => new URL(h).searchParams.get('location'))).size === 14, 'links únicos');
  });
  await t('agenda: catequista vê o link gerado; catecúmeno não', async () => {
    await como(p, 'gabriel'); ok((await p.locator('.meet code').count()) === 14);
    await como(p, 'catec'); ok((await p.locator('.meet code').count()) === 0);
  });
  await t('agenda: fora do horário não há botão de entrar', async () => { ok((await p.locator('a:has-text("Entrar na reunião")').count()) === 0); });
  await p.context().close();
}
{
  const p = await open({ width: 390, height: 844 }, '?agora=2026-12-19T13:45');
  await ir(p, 'catequese/agenda');
  await t('reunião: 15 min antes aparece “Entrar na reunião” só no encontro certo', async () => {
    const a = p.locator('a:has-text("Entrar na reunião")');
    ok((await a.count()) === 1, 'um botão');
    ok((await a.getAttribute('href')).includes('20261219-Sab'), 'encontro certo');
  });
  await t('presença: catequista abre, catecúmeno marca uma vez', async () => {
    await como(p, 'catec');
    ok((await btn(p, 'Marcar presença').count()) === 0, 'fechada antes do link');
    await como(p, 'dionisio');
    ok((await btn(p, 'Gerar link de presença').count()) === 0, 'só o catequista do dia');
    await como(p, 'gabriel');
    await btn(p, 'Gerar link de presença').click();
    await como(p, 'catec');
    await btn(p, 'Marcar presença').click();
    ok((await txt(p)).includes('Presença registrada às 13h45'), 'registro');
    ok((await btn(p, 'Marcar presença').count()) === 0, 'não marca de novo');
  });
  await p.context().close();
}

/* ── Gravações e materiais: só no app ── */
{
  const p = await open({ width: 390, height: 844 });
  await como(p, 'catec');
  await t('histórico: aula sem presença fica trancada', async () => {
    await ir(p, 'catequese/historico/t07');
    ok((await txt(p)).includes('Material indisponível')); ok((await p.locator('.player, .slide, .resumo').count()) === 0);
  });
  await ir(p, 'catequese/historico/t05');
  await t('gravação: toca dentro do app, por blob, sem opção de baixar', async () => {
    await p.click('.poster');
    await p.waitForSelector('.player video');
    const v = await p.$eval('.player video', (e) => ({ src: e.src, cl: e.getAttribute('controlslist'), pip: e.disablePictureInPicture }));
    ok(v.src.startsWith('blob:'), 'src direto exposto'); ok(v.cl.includes('nodownload'), 'controlsList'); ok(v.pip, 'pip');
    await p.waitForFunction(() => document.querySelector('.player video').readyState >= 2);
  });
  await t('gravação: menu de contexto bloqueado', async () => {
    ok(await p.$eval('.player video', (e) => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }));
  });
  await t('gravação, slides e resumo: nenhum link de baixar ou compartilhar no material', async () => {
    for (const aba of ['Gravação', 'Slides', 'Resumo']) {
      await p.click(`.content > .seg button:has-text("${aba}")`);
      const n = await p.evaluate(() => { const fontes = document.querySelector('.sec'); return [...document.querySelectorAll('.content a[download], .content a[href$=".mp4"]')].filter((a) => !(fontes.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)).length; });
      ok(n === 0, aba);
    }
  });
  await t('slides: leitura protegida e navegação', async () => {
    await p.click('.content > .seg button:has-text("Slides")');
    ok((await p.$eval('.prot', (e) => getComputedStyle(e).userSelect)) === 'none', 'seleção');
    ok(await p.$eval('.slide', (e) => { const ev = new Event('copy', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }), 'copiar');
    ok((await p.innerText('.slide-n')).startsWith('1 /'));
    await btn(p, 'Próximo ›').click();
    ok((await p.innerText('.slide-n')).startsWith('2 /'));
    ok((await p.innerText('.prot-mark')).includes('Lucas'), 'marca com o nome');
  });
  await t('resumo: leitura protegida', async () => {
    await p.click('.content > .seg button:has-text("Resumo")');
    ok((await p.innerText('.resumo')).includes('Encarnação'));
    ok(await p.$eval('.resumo', (e) => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev.defaultPrevented; }));
  });
  await t('impressão não mostra o material', async () => {
    await p.emulateMedia({ media: 'print' });
    ok((await p.$eval('body', (e) => getComputedStyle(e).display)) === 'none');
    await p.emulateMedia({ media: 'screen' });
  });
  await t('fontes: abrir, baixar e compartilhar', async () => {
    await ir(p, 'catequese/biblioteca');
    const c = p.locator('[data-fonte="f1"]');
    ok((await c.locator('a:has-text("Abrir")').count()) === 1 && (await c.locator('a[download]').count()) === 1, 'ações');
    const r = await p.request.get(new URL(await c.locator('a[download]').getAttribute('href'), BASE).href);
    ok(r.status() === 200 && r.headers()['content-type'].includes('pdf'), 'arquivo');
    await c.getByRole('button', { name: 'Compartilhar' }).click();
    ok((await p.getAttribute('.sheet a:has-text("WhatsApp")', 'href')).includes('oracoes-diarias.pdf'), 'compartilhar');
    await p.click('.sheet-h .btn');
    ok((await p.locator('[data-fonte="f3"] a[download]').count()) === 0, 'link não tem baixar');
    ok((await btn(p, '+ Nova fonte').count()) === 0, 'catecúmeno não publica');
  });
  await t('fontes: catequista publica um link', async () => {
    await como(p, 'dionisio');
    await btn(p, '+ Nova fonte').click();
    await p.fill('.form input >> nth=0', 'Livro de teste'); await p.fill('.form input >> nth=1', 'https://exemplo.org/livro.pdf');
    await btn(p, 'Publicar').click();
    ok((await txt(p)).includes('Livro de teste'));
  });
  await p.context().close();
}

/* ── Dúvidas: fluxo completo entre quatro pessoas ── */
{
  const p = await open({ width: 1280, height: 800 });
  const Q = 'Por que acendemos velas?';
  await como(p, 'membro'); await ir(p, 'catequese/duvidas');
  await t('dúvida: a pessoa pergunta e ela vai aos catequistas', async () => {
    await btn(p, '+ Fazer uma pergunta').click();
    await p.fill('.form textarea', Q); await btn(p, 'Enviar aos catequistas').click();
    await p.click(`.card:has-text("${Q}")`);
    ok((await txt(p)).includes('Com os catequistas'));
  });
  const url = await p.evaluate(() => location.hash.slice(2));
  await t('dúvida: Gabriel escreve, anexa fonte e indica catequese', async () => {
    await como(p, 'gabriel');
    ok((await p.innerText('.side')).includes('Tarefas'), 'menu');
    await p.fill('.editor textarea', 'A vela é sinal da nossa oração.');
    await btn(p, 'Fontes e materiais').click(); await p.click('.picker .fc:has-text("Orações diárias")');
    await btn(p, /Indicar catequese/).click(); await p.click('.picker .fc:has-text("O Símbolo da Fé")');
    await btn(p, 'Enviar para Dionísio validar').click();
    ok((await txt(p)).includes('Aguardando Dionísio validar'));
    ok((await btn(p, 'Aprovar e enviar').count()) === 0, 'autor não aprova');
  });
  await t('dúvida: quem perguntou não vê o rascunho', async () => {
    await como(p, 'membro');
    const x = await txt(p);
    ok(!x.includes('sinal da nossa oração') && !x.includes('Entre os catequistas') && x.includes('Com os catequistas'));
  });
  await t('dúvida: Dionísio altera o texto e acrescenta material', async () => {
    await como(p, 'dionisio');
    await btn(p, 'Fazer alterações').click();
    ok((await p.inputValue('.editor textarea')) === 'A vela é sinal da nossa oração.', 'parte do texto original');
    await p.fill('.editor textarea', 'A vela é sinal da nossa oração e da luz de Cristo.');
    await btn(p, /Fontes e materiais/).click(); await p.click('.picker .fc:has-text("Resumo · O Símbolo da Fé")');
    await p.fill('.editor input', 'Acrescentei a luz de Cristo.');
    await btn(p, 'Propor alterações').click();
    ok((await txt(p)).includes('Aguardando Gabriel aceitar'));
  });
  await t('dúvida: os dois conversam antes do envio', async () => {
    await p.fill('.chat input', 'Pode ser assim?'); await btn(p, 'Enviar').click();
    await como(p, 'gabriel');
    const x = (await txt(p)).toLowerCase();
    ok(x.includes('dionísio: pode ser assim?') && x.includes('acrescentei a luz de cristo.') && x.includes('versão alterada por dionísio'), x.slice(0, 300));
  });
  await t('dúvida: Gabriel aceita e a resposta é enviada', async () => {
    await btn(p, 'Aceitar e enviar').click();
    await como(p, 'membro');
    const x = await txt(p);
    ok(x.includes('luz de Cristo') && x.toUpperCase().includes('GABRIEL · VALIDADA POR DIONÍSIO') && x.includes('Catequese: O Símbolo da Fé') && x.includes('Orações diárias') && x.includes('Respondida'), x.slice(0, 200));
    ok(!x.includes('Pode ser assim?'), 'conversa interna vazou');
  });
  await t('dúvida: material anexado abre no app; fonte abre como link', async () => {
    ok((await p.locator('.msg.r a.anx[href$="oracoes-diarias.pdf"]').count()) === 1, 'fonte');
    await p.click('.msg.r button.anx:has-text("Resumo")');
    ok((await p.evaluate(() => location.hash)) === '#/catequese/historico/t02');
    await ir(p, url);
  });
  await t('dúvida: pedido de publicação vai para quem perguntou', async () => {
    await como(p, 'dionisio');
    await p.selectOption('.form select', 'Liturgia'); await btn(p, 'Pedir para tornar pública').click();
    await como(p, 'catec'); await ir(p, 'catequese/duvidas'); await p.click('.seg button:has-text("Respostas públicas")');
    ok(!(await txt(p)).includes(Q), 'pública antes da permissão');
  });
  await t('dúvida: com a permissão, fica pública na hora e sem o nome', async () => {
    await como(p, 'membro'); await ir(p, url);
    await btn(p, 'Permitir').click();
    await como(p, 'catec'); await ir(p, 'catequese/duvidas'); await p.click('.seg button:has-text("Respostas públicas")');
    await p.click('.fchips .fc:has-text("Liturgia")');
    await p.click(`.card:has-text("${Q}")`);
    const x = await txt(p);
    ok(x.includes('luz de Cristo') && !x.includes('Ana'), 'conteúdo público: ' + x.slice(0, 300));
  });
  await t('dúvida: recusar alterações mantém a versão do autor', async () => {
    await como(p, 'gabriel'); await ir(p, 'catequese/duvidas/d2');
    ok((await txt(p)).includes('Aguardando Dionísio'));
    await como(p, 'dionisio'); await btn(p, 'Fazer alterações').click();
    await p.fill('.editor textarea', 'Outra versão.'); await btn(p, 'Propor alterações').click();
    await como(p, 'gabriel'); await btn(p, 'Não aceitar').click();
    await como(p, 'dionisio'); await btn(p, 'Aprovar e enviar').click();
    await como(p, 'membro');
    const x = await txt(p);
    ok(x.includes('exame sincero') && !x.includes('Outra versão.'));
  });
  await t('fluxo de dúvidas sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

/* ── Recursos: depois da bênção ── */
{
  const p = await open({ width: 390, height: 844 });
  await como(p, 'coro');
  await t('recursos: tarefa “Enviar os dados de pagamento” para quem pediu', async () => {
    await ir(p, 'tarefas'); ok((await txt(p)).includes('Enviar os dados de pagamento'));
    await p.click('.card:has-text("Enviar os dados de pagamento")');
    ok((await p.evaluate(() => location.hash)) === '#/recursos/demandas/dm1');
  });
  await t('recursos: quem pediu envia a chave Pix', async () => {
    await p.fill('.hero input', 'marcenaria@pix.example'); await btn(p, 'Enviar para Gabriel').click();
    ok((await txt(p)).includes('Gabriel vai fazer o pagamento') && (await p.locator('[data-pagamento]').count()) === 1);
  });
  await t('recursos: padre, Dionísio e outros não veem os dados de pagamento', async () => {
    for (const r of ['padre', 'dionisio']) { await como(p, r); ok((await p.locator('[data-pagamento]').count()) === 0 && !(await txt(p)).includes('marcenaria@pix'), r); ok((await btn(p, 'Registrar pagamento').count()) === 0, r + ' paga'); }
    await como(p, 'membro'); ok((await txt(p)).includes('Demanda não encontrada'), 'membro vê demanda alheia');
  });
  await t('recursos: Gabriel paga e nasce a tarefa da planilha', async () => {
    await como(p, 'gabriel');
    ok((await txt(p)).includes('marcenaria@pix.example'), 'Gabriel vê os dados');
    await btn(p, 'Registrar pagamento').click();
    await ir(p, 'tarefas');
    ok((await txt(p)).includes('Lançar na planilha de fluxo de caixa') && (await txt(p)).includes('Registrar o recebimento'));
  });
  await t('recursos: quem pediu envia a nota e não registra recebimento', async () => {
    await como(p, 'coro'); ok((await txt(p)).includes('Enviar a nota'));
    await ir(p, 'recursos/demandas/dm1');
    ok((await btn(p, 'Recebido na missão').count()) === 0, 'botão de recebimento');
    await p.fill('.hero input', 'NF 4471'); await btn(p, 'Enviar a nota').click();
    ok((await txt(p)).includes('Nota enviada. Gabriel registra'));
    ok((await p.locator('.steps li.now').innerText()).includes('Nota e entrega'));
  });
  await t('recursos: só Gabriel registra “Recebido na missão”', async () => {
    await como(p, 'padre'); ok((await btn(p, 'Recebido na missão').count()) === 0);
    await como(p, 'gabriel'); ok((await txt(p)).includes('Nota: NF 4471'));
    await btn(p, 'Recebido na missão').click();
    ok((await p.locator('.steps li.done').count()) === 5 && (await txt(p)).includes('Recebida na missão'));
  });
  await t('recursos: etapas na ordem pedida', async () => {
    const li = await p.$$eval('.steps li', (x) => x.map((e) => e.innerText.trim()));
    ok(li.join('|') === 'Bênção do padre|Dados de pagamento|Paga|Nota e entrega|Recebida na missão', li.join('|'));
  });
  await t('recursos: nova demanda, análise e orçamento', async () => {
    await como(p, 'catec'); await ir(p, 'recursos/demandas');
    await btn(p, '+ Nova demanda').click(); await p.fill('.form input', 'Toalha do batismo'); await btn(p, 'Enviar para análise').click();
    await como(p, 'gabriel'); await p.click('.card:has-text("Toalha do batismo")'); await btn(p, 'Aprovar para orçamento').click();
    await como(p, 'orc'); await ir(p, 'tarefas'); await p.click('.card:has-text("Aceitar ou recusar o orçamento")'); await btn(p, 'Aceitar').click();
    await btn(p, '+ Adicionar orçamento').click(); await p.fill('.form input >> nth=0', 'Loja A'); await p.fill('.form input >> nth=1', 'R$ 90,00'); await btn(p, 'Salvar orçamento').click();
    await btn(p, 'Concluir e enviar para avaliação').click();
    await como(p, 'gabriel'); await btn(p, 'Aprovar').click();
    await ir(p, 'tarefas'); ok((await txt(p)).includes('Registrar a bênção do padre'));
  });
  await t('fluxo de recursos sem erros de console', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

/* ── Demais módulos e aparelho ── */
{
  const p = await open({ width: 390, height: 844 });
  await t('acesso: membro não vê Pessoas nem Finanças', async () => {
    await como(p, 'membro'); await p.click('.bnav button:has-text("Mais")');
    const x = await p.innerText('.more'); ok(!x.includes('Pessoas') && !x.includes('Finanças') && x.includes('Coro'));
    await p.click('.sheet-h .btn');
    await ir(p, 'financas'); ok((await p.getAttribute('.shell', 'data-mod')) === 'inicio', 'rota protegida');
  });
  await t('cronograma: confirmar e desmarcar presença', async () => {
    await ir(p, 'cronograma/eventos');
    const b = p.locator('.rsvp >> nth=0').getByRole('button', { name: 'Eu vou' });
    await b.click(); ok((await b.getAttribute('aria-pressed')) === 'true');
    await p.reload(); await p.waitForSelector('.rsvp');
    ok((await p.locator('.rsvp >> nth=0').getByRole('button', { name: 'Eu vou' }).getAttribute('aria-pressed')) === 'true', 'não persistiu');
  });
  await t('ágape: assumir e desistir de um item', async () => {
    await ir(p, 'agapes'); await p.locator('.item:has-text("Frutas")').getByRole('button', { name: 'Eu levo' }).click();
    ok((await p.innerText('.item:has-text("Frutas")')).includes('Responsável: você'));
    await p.locator('.item:has-text("Frutas")').getByRole('button', { name: 'Desistir' }).click();
    ok((await p.innerText('.item:has-text("Frutas")')).includes('Sem responsável'));
  });
  await t('coro: repertório abre no modo leitura e a fonte aumenta', async () => {
    await ir(p, 'coro'); await p.click('.card:has-text("Trisagion")');
    ok((await p.innerText('.reader-text')).includes('Santo Deus'));
    const a = await p.$eval('.reader-text', (e) => parseFloat(e.style.fontSize)); await p.click('[aria-label="Aumentar fonte"]');
    ok((await p.$eval('.reader-text', (e) => parseFloat(e.style.fontSize))) === a + 2);
  });
  await t('pessoas: cadastro aprovado vira catecúmeno e dúvida', async () => {
    await como(p, 'gabriel'); await ir(p, 'pessoas/cadastro'); await btn(p, 'Aprovar').click();
    await ir(p, 'catequese/catecumenos'); ok((await txt(p)).includes('Rafael Souza'));
    await ir(p, 'catequese/duvidas'); ok((await txt(p)).includes('Preciso deixar minha igreja atual'));
  });
  await t('tema claro aplica e persiste', async () => {
    await p.click('.me-btn'); await p.click('.sheet .seg button:has-text("Claro")'); await p.click('.sheet-h .btn');
    ok((await p.getAttribute('html', 'data-tema')) === 'claro'); await p.reload(); await p.waitForSelector('.shell');
    await p.waitForFunction(() => document.documentElement.dataset.tema === 'claro');
  });
  await t('contraste do texto principal nos dois temas', async () => {
    const lum = (c) => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cr = async (sel) => { const [f, b] = await p.$eval(sel, (e) => [getComputedStyle(e).color, getComputedStyle(document.body).backgroundColor]); const [x, y] = [lum(f), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    await ir(p, 'catequese/agenda');
    for (const s of ['.tema h3', '.hint', '.lbl', '.muted']) ok((await cr(s)) >= 4.5, `claro ${s} ${(await cr(s)).toFixed(2)}`);
    await p.click('.me-btn'); await p.click('.sheet .seg button:has-text("Escuro")'); await p.click('.sheet-h .btn');
    for (const s of ['.tema h3', '.hint', '.lbl']) ok((await cr(s)) >= 4.5, `escuro ${s} ${(await cr(s)).toFixed(2)}`);
  });
  await t('botão voltar do aparelho volta de tela', async () => {
    await ir(p, 'catequese/historico'); await p.click('.card.aula >> nth=0'); await p.goBack();
    ok((await p.evaluate(() => location.hash)) === '#/catequese/historico');
  });
  await t('reiniciar devolve os dados de exemplo', async () => {
    await p.click('.me-btn'); await btn(p, 'Reiniciar os dados de exemplo').click(); await ir(p, 'pessoas/cadastro');
    ok((await txt(p)).includes('Rafael Souza'));
  });
  await t('manifesto e ícones publicados', async () => {
    const m = await (await p.request.get(BASE + 'manifest.webmanifest')).json();
    ok(m.display === 'standalone' && m.icons.length === 2);
    ok((await p.request.get(new URL(m.icons[0].src, BASE).href)).status() === 200);
  });
  await t('sem erros de console no percurso', async () => ok(p.errs.length === 0, p.errs[0]));
  await p.context().close();
}

await browser.close();
console.log(`${pass} passaram, ${fails.length} falharam`);
for (const f of fails) console.log(' ✗ ' + f);
process.exit(fails.length ? 1 : 0);
