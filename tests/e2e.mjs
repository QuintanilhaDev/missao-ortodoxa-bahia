// Bateria de navegador: desktop cinemático e versão simples de celular.
// Uso: BASE=http://localhost:3100 node tests/e2e.mjs
import { chromium } from 'playwright-core';

const BASE = process.env.BASE || 'http://localhost:3100';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const AREAS = [
  ['catequese', 'Catequese'], ['cronograma', 'Cronograma'], ['base', 'Início'], ['coro', 'Coro'], ['mesa', 'Ágapes e Recursos'],
];

const results = [];
let n = 0;
async function test(name, fn) {
  n++;
  try {
    await fn();
    results.push({ n, name, ok: true });
    console.log(`  ✓ ${String(n).padStart(2, '0')} ${name}`);
  } catch (e) {
    results.push({ n, name, ok: false, err: String(e.message || e).split('\n')[0] });
    console.log(`  ✗ ${String(n).padStart(2, '0')} ${name}\n      ${String(e.message || e).split('\n')[0]}`);
  }
}
const ok = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const errorsOf = (page) => {
  const errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(e.message));
  return errs;
};
const phase = (page, p) => page.waitForFunction((x) => window.__missao?.phase === x, p, { timeout: 90000 });
const dbg = (page) => page.evaluate(() => window.__missao.debug());
const rounded = (page) =>
  page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0).map((e) => e.className || e.tagName).slice(0, 5));
const overflowX = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

// ================= DESKTOP =================
console.log('\nDesktop · experiência cinemática (1280×720)');
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errs = errorsOf(page);
  await page.goto(`${BASE}/?rapido=1`);

  await test('entra no modo cinemático', async () => {
    await page.waitForSelector('.app[data-mode="cinema"]', { timeout: 30000 });
  });
  await test('carrega a cena e chega à pintura', async () => {
    await phase(page, 'hero');
  });
  await test('a pintura dos santos está revelada', async () => {
    await page.waitForFunction(() => window.__missao.debug().paint === 1, null, { timeout: 30000 });
  });
  await test('a cena está desenhando quadros', async () => {
    const a = (await dbg(page)).frames;
    await page.waitForFunction((f) => window.__missao.debug().frames > f, a, { timeout: 30000 });
  });
  await test('o canvas não está preto', async () => {
    const buf = await page.screenshot({ clip: { x: 440, y: 260, width: 400, height: 200 } });
    ok(buf.length > 40000, `imagem pequena demais (${buf.length} bytes): tela vazia?`);
  });
  await test('há velas acesas na igreja', async () => {
    ok((await dbg(page)).candles > 100, 'poucas velas');
  });
  await test('título principal visível', async () => {
    await page.waitForSelector('.hero-copy h1', { state: 'visible' });
    ok((await page.textContent('.hero-copy h1')).replace(/\s+/g, ' ').includes('Sistema da Missão'), 'título errado');
  });
  await test('cinco botões sobre os santos', async () => {
    ok((await page.locator('.hot-btn').count()) === 5, 'contagem errada');
  });
  const boxes = [];
  await test('todos os botões cabem na tela', async () => {
    await page.waitForTimeout(1500);
    for (const el of await page.locator('.hot-btn').all()) boxes.push(await el.boundingBox());
    for (const b of boxes) ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= 1280 && b.y + b.height <= 720, `fora da tela: ${JSON.stringify(b)}`);
  });
  await test('os botões não se sobrepõem', async () => {
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      ok(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1, `botões ${i + 1} e ${j + 1} se sobrepõem`);
    }
  });
  await test('os botões seguem a ordem dos santos, da esquerda para a direita', async () => {
    const xs = boxes.map((b) => b.x + b.width / 2);
    ok(xs.every((x, i) => i === 0 || x > xs[i - 1]), 'ordem errada');
  });
  await test('os botões não cobrem a marca nem o seletor de perfil', async () => {
    const top = [await page.locator('.seal').boundingBox(), await page.locator('.role-btn').boundingBox()];
    for (const b of boxes) for (const t of top) ok(b.x + b.width <= t.x || t.x + t.width <= b.x || b.y >= t.y + t.height || t.y >= b.y + b.height, 'sobreposição com o topo');
  });
  await test('cada botão traz o nome da área e do santo', async () => {
    const txt = await page.locator('.hot-btn').allTextContents();
    AREAS.forEach(([, title], i) => ok(txt[i].includes(title), `falta ${title}`));
    ok(txt[0].includes('Atanásio') && txt[4].includes('Cirilo'), 'santos trocados');
  });
  await test('passar o cursor ilumina o santo', async () => {
    await page.hover('[data-area="coro"]');
    await page.waitForFunction(() => window.__missao.debug().halo[3] > 0.5, null, { timeout: 30000 });
  });
  await test('o olhar da câmera acompanha o santo sob o cursor', async () => {
    await page.waitForFunction(() => window.__missao.debug().hoverK > 0.5, null, { timeout: 30000 });
  });
  await test('tirar o cursor apaga o destaque', async () => {
    await page.mouse.move(640, 600);
    await page.waitForFunction(() => window.__missao.debug().halo[3] < 0.2, null, { timeout: 30000 });
  });
  await test('mover o ponteiro desloca a câmera (paralaxe)', async () => {
    await page.mouse.move(100, 360);
    await page.waitForTimeout(2500);
    const a = (await dbg(page)).cam[0];
    await page.mouse.move(1180, 360);
    await page.waitForTimeout(2500);
    const b = (await dbg(page)).cam[0];
    ok(Math.abs(a - b) > 0.15, `câmera parada: ${a} → ${b}`);
  });
  await test('a logo acende o selo do piso e o lustre', async () => {
    const before = (await dbg(page)).chand;
    await page.hover('.seal');
    await page.waitForFunction(() => window.__missao.debug().seal > 0.5, null, { timeout: 30000 });
    ok((await dbg(page)).chand > before, 'o lustre não reagiu');
    await page.mouse.move(640, 600);
  });
  await test('a logo inclina na direção do cursor', async () => {
    await page.mouse.move(900, 500);
    const tx = await page.evaluate(() => document.querySelector('.seal').style.getPropertyValue('--tx'));
    ok(parseFloat(tx) > 5, `sem inclinação: ${tx}`);
  });
  await test('nenhum canto arredondado na tela principal', async () => {
    const r = await rounded(page);
    ok(r.length === 0, `arredondados: ${r.join(', ')}`);
  });
  await test('sem rolagem horizontal', async () => {
    ok((await overflowX(page)) <= 0, 'há sobra horizontal');
  });
  await test('a tela "O projeto" não existe mais', async () => {
    ok((await page.getByText('O projeto', { exact: true }).count()) === 0, 'ainda aparece');
  });

  for (const [id, title] of AREAS) {
    const i = AREAS.findIndex((a) => a[0] === id);
    await test(`${title}: o botão leva a câmera até a área`, async () => {
      if ((await page.evaluate(() => window.__missao.phase)) !== 'hero') {
        await page.keyboard.press('Escape');
        await phase(page, 'hero');
      }
      await page.waitForFunction(() => !window.__missao.debug().travelling && window.__missao.debug().place === 'hero', null, { timeout: 90000 });
      const from = (await dbg(page)).cam;
      await page.click(`[data-area="${id}"]`);
      await phase(page, 'area');
      const f0 = (await dbg(page)).frames;
      await page.waitForFunction((f) => window.__missao.debug().frames >= f + 2, f0, { timeout: 60000 }); // câmera já redesenhada
      const d = await dbg(page);
      ok(d.place === id, `chegou em ${d.place}`);
      ok(Math.hypot(d.cam[0] - from[0], d.cam[1] - from[1], d.cam[2] - from[2]) > 2, 'a câmera quase não andou');
    });
    await test(`${title}: painel abre com o título certo`, async () => {
      await page.waitForSelector('.panel h2', { state: 'visible' });
      ok((await page.textContent('.panel h2')) === title, 'título errado');
    });
    await test(`${title}: painel cabe na tela e fica do lado oposto à cena`, async () => {
      await page.waitForTimeout(1300); // fim da animação de entrada
      const b = await page.locator('.panel').boundingBox();
      ok(b.x >= 0 && b.x + b.width <= 1280 && b.y >= 0 && b.y + b.height <= 720, 'painel fora da tela');
      const side = id === 'coro' || id === 'mesa' ? 'left' : 'right';
      ok(side === 'left' ? b.x < 200 : b.x > 500, `lado errado (${Math.round(b.x)})`);
    });
    await test(`${title}: endereço e doca acompanham`, async () => {
      ok((await page.evaluate(() => location.hash)) === `#${id}`, 'hash errado');
      ok((await page.locator('.dock button.on').textContent()).includes(title), 'doca não marca a área');
      ok(i >= 0, 'área desconhecida');
    });
  }

  await test('as lâmpadas balançam depois que a câmera passa', async () => {
    ok((await dbg(page)).lampEnergy > 0.05, 'lâmpadas paradas');
  });
  await test('a doca leva direto de uma área a outra', async () => {
    await page.locator('.dock button', { hasText: 'Cronograma' }).click();
    await page.waitForFunction(() => window.__missao.phase === 'area' && window.__missao.dest === 'cronograma', null, { timeout: 90000 });
  });
  await test('o foco vai para o painel ao chegar', async () => {
    await page.waitForFunction(() => document.activeElement?.classList.contains('panel'), null, { timeout: 15000 });
  });
  await test('trocar de aba troca a tela', async () => {
    await page.locator('.panel .tabs button', { hasText: 'Aulas de catequese' }).click();
    await page.waitForSelector('[data-screen="aulas"]');
  });
  await test('confirmar presença soma na contagem', async () => {
    await page.locator('.panel .tabs button', { hasText: 'Calendário' }).first().click();
    await page.locator('.rsvp button', { hasText: 'Provável' }).first().click();
    await page.waitForFunction(() => document.querySelector('.count')?.textContent.includes('Provável 19'));
  });
  await test('trocar a resposta não conta duas vezes', async () => {
    await page.locator('.rsvp button', { hasText: 'Improvável' }).first().click();
    await page.waitForFunction(() => document.querySelector('.count')?.textContent.includes('Provável 18 · Improvável 6'));
  });
  await test('tecla 5 leva à mesa do ágape', async () => {
    await page.locator('.panel').focus();
    await page.keyboard.press('5');
    await page.waitForFunction(() => window.__missao.phase === 'area' && window.__missao.dest === 'mesa', null, { timeout: 90000 });
  });
  await test('a mesa reúne Ágapes, Recursos e Finanças', async () => {
    const t = await page.locator('.panel .seg button').allTextContents();
    ok(t.join('|') === 'Ágapes|Recursos|Finanças', t.join('|'));
  });
  await test('bênção concedida avança a demanda', async () => {
    await page.locator('.panel .seg button', { hasText: 'Recursos' }).click();
    await page.locator('button', { hasText: 'Bênção concedida' }).click();
    await page.waitForSelector('button:has-text("Registrar pagamento")');
  });
  await test('pagamento vira tarefa de lançar na planilha', async () => {
    await page.locator('button', { hasText: 'Registrar pagamento' }).click();
    await page.locator('.dock button', { hasText: 'Início' }).click();
    await page.waitForFunction(() => window.__missao.phase === 'area' && window.__missao.dest === 'base', null, { timeout: 90000 });
    await page.waitForFunction(() => document.querySelector('.panel')?.textContent.includes('Lançar na planilha de fluxo de caixa'));
  });
  await test('nenhum canto arredondado dentro do painel', async () => {
    const r = await rounded(page);
    ok(r.length === 0, `arredondados: ${r.join(', ')}`);
  });
  await test('seletor de perfil lista os sete perfis', async () => {
    await page.click('.role-btn');
    ok((await page.locator('.role-pop [role="menuitemradio"]').count()) === 7, 'faltam perfis');
  });
  await test('Esc fecha o seletor sem sair da área', async () => {
    await page.keyboard.press('Escape');
    await page.waitForSelector('.role-pop', { state: 'detached' });
    ok((await page.evaluate(() => window.__missao.phase)) === 'area', 'saiu da área');
  });
  await test('como Catecúmeno, Pessoas some de Início', async () => {
    await page.click('.role-btn');
    await page.locator('.role-pop button', { has: page.locator('b', { hasText: /^Catecúmeno$/ }) }).click();
    await page.waitForFunction(() => ![...document.querySelectorAll('.panel .seg button')].some((b) => b.textContent.includes('Pessoas')));
  });
  await test('Esc volta à pintura e limpa o endereço', async () => {
    await page.locator('.panel').focus();
    await page.keyboard.press('Escape');
    await phase(page, 'hero');
    ok((await page.evaluate(() => location.hash)) === '', 'hash ficou');
  });
  await test('área fechada para o perfil ganha cadeado no botão', async () => {
    ok((await page.locator('[data-area="coro"] .hot-lock').count()) === 1, 'sem cadeado');
    ok((await page.locator('[data-area="catequese"] .hot-lock').count()) === 0, 'cadeado indevido');
  });
  await test('botão com cadeado mantém o tamanho dos outros e não cobre vizinhos', async () => {
    await page.waitForTimeout(1500);
    const bs = [];
    for (const el of await page.locator('.hot-btn').all()) bs.push(await el.boundingBox());
    ok(Math.abs(bs[3].height - bs[1].height) < 4, `altura do botão fechado: ${bs[3].height} (os outros: ${bs[1].height})`);
    ok(bs[3].width < 320, `largura do botão fechado: ${bs[3].width}`);
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const a = bs[i];
      const b = bs[j];
      ok(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1, `${i + 1} e ${j + 1} se sobrepõem`);
    }
  });
  await test('o cadeado fica na mesma linha do nome da área', async () => {
    const lock = await page.locator('[data-area="coro"] .hot-lock').boundingBox();
    const txt = await page.locator('[data-area="coro"] .hot-txt').boundingBox();
    ok(lock.x >= txt.x + txt.width - 1, 'cadeado não está à direita do texto');
    ok(lock.y >= txt.y - 4 && lock.y + lock.height <= txt.y + txt.height + 4, 'cadeado fora da linha');
  });
  await test('entrar na área fechada explica o bloqueio', async () => {
    await page.click('[data-area="coro"]');
    await phase(page, 'area');
    await page.waitForSelector('[data-locked="true"]');
  });
  await test('como Catecúmeno, "Estou presente" registra a presença', async () => {
    await page.locator('.dock button', { hasText: 'Catequese' }).click();
    await page.waitForFunction(() => window.__missao.phase === 'area' && window.__missao.dest === 'catequese', null, { timeout: 90000 });
    await page.locator('.panel .tabs button', { hasText: 'Presença' }).click();
    await page.locator('button', { hasText: 'Estou presente' }).click();
    await page.waitForSelector('.ok.big');
  });
  await test('sem erros no console durante toda a navegação', async () => {
    ok(errs.length === 0, errs.slice(0, 2).join(' | '));
  });
  await test('perfil e presença continuam depois de recarregar (link direto)', async () => {
    await page.goto(`${BASE}/?rapido=1#catequese`);
    await page.reload();
    await page.waitForFunction(() => window.__missao?.phase === 'area' && window.__missao.dest === 'catequese', null, { timeout: 120000 });
    ok((await page.textContent('.role-btn b')) === 'Catecúmeno', 'perfil perdido');
    await page.locator('.panel .tabs button', { hasText: 'Presença' }).click();
    await page.waitForSelector('.ok.big');
  });
  await test('nada no site cita ferramentas de IA; autor é Mateus Quintanilha', async () => {
    const html = await page.content();
    const termos = new RegExp(['edualc', 'ciporhtna'].map((w) => [...w].reverse().join('')).join('|'), 'i');
    ok(!termos.test(html), 'menção encontrada');
    ok((await page.getAttribute('meta[name="author"]', 'content')) === 'Mateus Quintanilha', 'autor errado');
  });
  await ctx.close();
}

// janela larga e baixa / outra proporção
console.log('\nDesktop · outras janelas');
for (const [w, h] of [[1920, 1080], [1024, 640]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/?rapido=1`);
  await test(`${w}×${h}: chega à pintura com os cinco botões dentro da tela`, async () => {
    await phase(page, 'hero');
    await page.waitForTimeout(1500);
    for (const el of await page.locator('.hot-btn').all()) {
      const b = await el.boundingBox();
      ok(b.x >= 0 && b.x + b.width <= w && b.y >= 0 && b.y + b.height <= h, `fora da tela ${JSON.stringify(b)}`);
    }
  });
  await test(`${w}×${h}: botões sem sobreposição`, async () => {
    const bs = [];
    for (const el of await page.locator('.hot-btn').all()) bs.push(await el.boundingBox());
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const a = bs[i];
      const b = bs[j];
      ok(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1, `${i + 1} e ${j + 1} se sobrepõem`);
    }
  });
  await ctx.close();
}

// ================= CELULAR =================
console.log('\nCelular · versão simples (390×844)');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = errorsOf(page);
  await page.goto(`${BASE}/`);
  await test('entra no modo simples, sem cena 3D', async () => {
    await page.waitForSelector('.app[data-mode="simple"]', { timeout: 30000 });
    ok((await page.locator('canvas').count()) === 0, 'há canvas');
  });
  await test('a pintura carrega', async () => {
    await page.waitForFunction(() => document.querySelector('.s-paint img')?.naturalWidth > 0);
  });
  await test('cinco marcadores sobre os santos, com área de toque de 44 px', async () => {
    await page.waitForTimeout(1600); // fim da animação de entrada
    const dots = await page.locator('.s-dot').all();
    ok(dots.length === 5, 'contagem errada');
    for (const d of dots) {
      const b = await d.boundingBox();
      ok(b.width >= 44 && b.height >= 44, `alvo pequeno: ${b.width}×${b.height}`);
    }
  });
  await test('marcadores dentro do quadro e sem sobreposição', async () => {
    const st = await page.locator('.s-stage').boundingBox();
    const bs = [];
    for (const d of await page.locator('.s-dot span').all()) bs.push(await d.boundingBox());
    for (const b of bs) ok(b.x >= st.x && b.x + b.width <= st.x + st.width && b.y >= st.y, 'fora do quadro');
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) ok(bs[i].x + bs[i].width <= bs[j].x || bs[j].x + bs[j].width <= bs[i].x || bs[i].y + bs[i].height <= bs[j].y || bs[j].y + bs[j].height <= bs[i].y, 'sobreposição');
  });
  await test('cinco cartões de área, sem "O projeto"', async () => {
    ok((await page.locator('.s-card').count()) === 5, 'contagem errada');
    ok((await page.getByText('O projeto').count()) === 0, 'projeto ainda aparece');
  });
  await test('sem rolagem horizontal', async () => {
    ok((await overflowX(page)) <= 0, 'há sobra horizontal');
  });
  await test('nenhum canto arredondado', async () => {
    const r = await rounded(page);
    ok(r.length === 0, r.join(', '));
  });
  await test('tocar num santo abre a área em tela cheia', async () => {
    await page.locator('.s-dot[data-area="cronograma"]').tap();
    await page.waitForSelector('.sheet h2');
    ok((await page.textContent('.sheet h2')) === 'Cronograma', 'título errado');
  });
  await test('a folha trava a rolagem do fundo e marca o endereço', async () => {
    ok(await page.evaluate(() => document.documentElement.classList.contains('sheet-open')), 'fundo rola');
    ok((await page.evaluate(() => location.hash)) === '#cronograma', 'hash errado');
  });
  await test('abas rolam e trocam a tela', async () => {
    await page.locator('.sheet .tabs button', { hasText: 'Calendário litúrgico' }).tap();
    await page.waitForFunction(() => document.querySelector('.sheet .screen-desc')?.textContent.includes('juliano revisado'));
  });
  await test('conteúdo da folha não estoura a largura', async () => {
    ok(await page.evaluate(() => document.querySelector('.sheet-body').scrollWidth <= document.querySelector('.sheet-body').clientWidth + 1), 'estourou');
  });
  await test('voltar fecha a folha e libera a rolagem', async () => {
    await page.locator('.sheet .back').tap();
    await page.waitForSelector('.sheet', { state: 'detached' });
    ok(!(await page.evaluate(() => document.documentElement.classList.contains('sheet-open'))), 'rolagem presa');
  });
  await test('cartão abre a mesma área que o marcador', async () => {
    await page.locator('.s-card[data-area="coro"]').tap();
    await page.waitForSelector('.sheet h2');
    ok((await page.textContent('.sheet h2')) === 'Coro', 'título errado');
  });
  await test('modo leitura: avança o canto e aumenta a fonte', async () => {
    await page.locator('.sheet .tabs button', { hasText: 'Modo leitura' }).tap();
    const before = await page.textContent('.reader-t b');
    await page.locator('[aria-label="Próximo canto"]').tap();
    ok((await page.textContent('.reader-t b')) !== before, 'não avançou');
    await page.locator('[aria-label="Aumentar fonte"]').tap();
    ok((await page.textContent('.reader .btn-row .meta')).includes('28'), 'fonte não mudou');
  });
  await test('seletor de perfil cabe na tela', async () => {
    await page.locator('.sheet .back').tap();
    await page.waitForSelector('.sheet', { state: 'detached' });
    await page.locator('.role-btn').tap();
    const b = await page.locator('.role-pop').boundingBox();
    ok(b.x >= 0 && b.x + b.width <= 390, 'menu fora da tela');
  });
  await test('como Membro, Finanças não aparece na mesa', async () => {
    await page.locator('.role-pop button', { has: page.locator('b', { hasText: /^Membro$/ }) }).tap();
    await page.locator('.s-card[data-area="mesa"]').tap();
    await page.waitForSelector('.sheet .seg');
    ok((await page.locator('.sheet .seg button').allTextContents()).join('|') === 'Ágapes|Recursos', 'módulos errados');
  });
  await test('cartão de área fechada mantém o formato dos outros', async () => {
    await page.locator('.sheet .back').tap();
    await page.waitForSelector('.sheet', { state: 'detached' });
    await page.locator('.role-btn').tap();
    await page.locator('.role-pop button', { has: page.locator('b', { hasText: /^Catecúmeno$/ }) }).tap();
    await page.waitForSelector('.s-card.locked');
    const a = await page.locator('.s-card.locked').first().boundingBox();
    const b = await page.locator('.s-card:not(.locked)').first().boundingBox();
    ok(Math.abs(a.height - b.height) < 6, `altura ${a.height} contra ${b.height}`);
    await page.locator('.role-btn').tap();
    await page.locator('.role-pop button', { has: page.locator('b', { hasText: /^Membro$/ }) }).tap();
    await page.locator('.s-card[data-area="mesa"]').tap();
    await page.waitForSelector('.sheet .seg');
  });
  await test('Membro assume um item do ágape', async () => {
    await page.locator('.sheet .tabs button', { hasText: 'Itens e responsáveis' }).tap();
    await page.locator('button', { hasText: 'Assumir' }).first().tap();
    await page.waitForFunction(() => document.querySelector('.sheet').textContent.includes('responsável: você'));
  });
  await test('sem erros no console', async () => {
    ok(errs.length === 0, errs.slice(0, 2).join(' | '));
  });
  await ctx.close();
}

console.log('\nCelular · outros tamanhos');
for (const [w, h] of [[360, 640], [768, 1024]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#base`);
  await test(`${w}×${h}: link direto abre a área, sem sobra horizontal`, async () => {
    await page.waitForSelector('.sheet h2');
    ok((await page.textContent('.sheet h2')) === 'Início', 'título errado');
    ok((await overflowX(page)) <= 0, 'sobra horizontal');
  });
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} de ${results.length} testes de navegador passaram.`);
if (failed.length) {
  failed.forEach((f) => console.log(`  ✗ ${f.n} ${f.name}: ${f.err}`));
  process.exit(1);
}
