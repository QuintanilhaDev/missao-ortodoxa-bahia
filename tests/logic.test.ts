import { describe, expect, it } from 'vitest';
import { etapa, isCatequista, isGestao, MODS, POS_BENCAO, ROLES, slidesOf, resumoOf, TEMAS, vePagamento, veDemanda, visibleMods, visibleTabs, type RoleId } from '../lib/model';
import { abstinencia, dateOf, eventos, festas, gcalAssinar, gcalUrl, ics, local, meetAberto, meetLink, passou, sessoes, temasPassados, weekday } from '../lib/agenda';
import { demandasDe, duvidasDe, load, podeVerMaterial, publicas, reducer, seed, STATE_V, todos, type Action, type State } from '../lib/store';

const as = (s: State, role: RoleId, ...acts: Action[]) => acts.reduce((st, a) => reducer({ ...st, role }, a), s);
const NOW = local('2026-12-14', 20);
const dv = (s: State, id: string) => s.dv.find((d) => d.id === id)!;
const rd = (s: State, id: string) => s.rd.find((d) => d.id === id)!;

describe('agenda da catequese', () => {
  const ss = sessoes();
  it('cada tema tem dois encontros', () => { expect(ss).toHaveLength(TEMAS.length * 2); });
  it('sábado 14h com Gabriel e domingo 18h com Dionísio', () => {
    for (const x of ss) {
      expect(weekday(x.date)).toBe(x.turma === 's' ? 6 : 0);
      expect(x.cat).toBe(x.turma === 's' ? 'gabriel' : 'dionisio');
      expect(new Date(x.ini).getUTCHours()).toBe(x.turma === 's' ? 17 : 21);
    }
  });
  it('gera um link de reunião único por encontro', () => {
    const links = new Set(ss.map((x) => x.link));
    expect(links.size).toBe(ss.length);
    for (const l of links) expect(l).toMatch(/^https:\/\/meet\.jit\.si\/MissaoOrtodoxaBahia-Catequese-\d{8}-(Sab|Dom)-[a-z0-9]{7}$/);
  });
  it('o link é estável entre gerações', () => { expect(meetLink('t01-s', '2026-10-17', 's')).toBe(ss[0].link); });
  it('botão de entrar abre 30 min antes e some 2 h depois', () => {
    const x = ss[0];
    expect(meetAberto(x, x.ini - 31 * 60_000)).toBe(false);
    expect(meetAberto(x, x.ini - 30 * 60_000)).toBe(true);
    expect(meetAberto(x, x.ini + 120 * 60_000)).toBe(true);
    expect(meetAberto(x, x.ini + 121 * 60_000)).toBe(false);
    expect(passou(x, x.ini + 121 * 60_000)).toBe(true);
  });
  it('histórico tem os temas já encerrados', () => { expect(temasPassados(NOW).map((t) => t.id)).toEqual(TEMAS.slice(0, 9).map((t) => t.id)); });
  it('data local de Salvador', () => { expect(dateOf(local('2026-12-14', 23, 30))).toBe('2026-12-14'); });
});

describe('Google Calendar e .ics', () => {
  const x = sessoes()[0];
  it('link de adicionar traz datas em UTC, fuso e link da reunião', () => {
    const u = new URL(gcalUrl(x));
    expect(u.origin + u.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(u.searchParams.get('action')).toBe('TEMPLATE');
    expect(u.searchParams.get('dates')).toBe('20261017T170000Z/20261017T183000Z');
    expect(u.searchParams.get('ctz')).toBe('America/Bahia');
    expect(u.searchParams.get('location')).toBe(x.link);
    expect(u.searchParams.get('details')).toContain(x.link);
  });
  it('link de assinar usa webcal', () => {
    expect(decodeURIComponent(gcalAssinar('https://a.b/c.ics'))).toContain('cid=webcal://a.b/c.ics');
  });
  const txt = ics();
  const unfolded = txt.replace(/\r\n /g, '');
  it('estrutura válida', () => {
    expect(txt.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(txt.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(unfolded.match(/BEGIN:VEVENT/g)).toHaveLength(32);
    expect(unfolded.match(/END:VEVENT/g)).toHaveLength(32);
  });
  it('linhas dobradas em até 75 octetos', () => {
    for (const l of txt.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
  });
  it('UIDs únicos e todo evento leva o link da reunião', () => {
    const uids = unfolded.match(/UID:.+/g)!;
    expect(new Set(uids).size).toBe(32);
    for (const s of sessoes()) { expect(unfolded).toContain('URL:' + s.link); }
  });
  it('filtra por turma', () => {
    expect(ics('s').replace(/\r\n /g, '').match(/BEGIN:VEVENT/g)).toHaveLength(16);
    expect(ics('d')).not.toContain('-Sab-');
  });
  it('escapa vírgulas e quebras', () => { expect(unfolded).toContain('\\n'); expect(unfolded).not.toMatch(/DESCRIPTION:.*[^\\],/); });
});

describe('acesso', () => {
  it('pessoas só para a gestão; finanças só padre e Gabriel', () => {
    expect(visibleMods('membro').map((m) => m.id)).not.toContain('pessoas');
    expect(visibleMods('dionisio').map((m) => m.id)).toContain('pessoas');
    expect(visibleMods('dionisio').map((m) => m.id)).not.toContain('financas');
    expect(visibleMods('gabriel').map((m) => m.id)).toContain('financas');
  });
  it('catecúmenos só para a gestão', () => {
    const cat = MODS.find((m) => m.id === 'catequese')!;
    expect(visibleTabs(cat, 'catec').map((t) => t.id)).not.toContain('catecumenos');
    expect(visibleTabs(cat, 'padre').map((t) => t.id)).toContain('catecumenos');
  });
  it('todo perfil tem início e catequese', () => {
    for (const r of ROLES) { const ids = visibleMods(r.id).map((m) => m.id); expect(ids).toContain('inicio'); expect(ids).toContain('catequese'); }
  });
  it('papéis', () => { expect(isCatequista('padre')).toBe(false); expect(isGestao('padre')).toBe(true); expect(isCatequista('dionisio')).toBe(true); });
});

describe('gravações e materiais', () => {
  const s = seed();
  it('gestão vê tudo', () => { for (const t of TEMAS.slice(0, 9)) expect(podeVerMaterial(s, 'dionisio', t.id)).toBe(true); });
  it('os demais só veem aulas em que estiveram', () => {
    expect(podeVerMaterial(s, 'catec', 't01')).toBe(true);
    expect(podeVerMaterial(s, 'catec', 't07')).toBe(false);
    expect(podeVerMaterial(s, 'membro', 't04')).toBe(false);
  });
  it('slides e resumo existem para os temas dados', () => {
    for (const t of TEMAS.slice(0, 9)) { expect(slidesOf(t).length).toBeGreaterThanOrEqual(4); expect(resumoOf(t).length).toBeGreaterThanOrEqual(3); }
  });
  it('presença exige link aberto, vale uma vez e não muda', () => {
    let st = as(s, 'catec', { type: 'presenca', s: 't10-s', tema: 't10', hora: '14h02' });
    expect(st.pres.catec?.t10).toBeUndefined();
    st = as(st, 'catec', { type: 'linkOn', s: 't10-s' });
    expect(st.link['t10-s']).toBeUndefined();
    st = as(st, 'gabriel', { type: 'linkOn', s: 't10-s' });
    st = as(st, 'catec', { type: 'presenca', s: 't10-s', tema: 't10', hora: '14h02' }, { type: 'presenca', s: 't10-s', tema: 't10', hora: '15h00' });
    expect(st.pres.catec?.t10).toBe('14h02');
    st = as(st, 'gabriel', { type: 'linkOff', s: 't10-s' });
    st = as(st, 'membro', { type: 'presenca', s: 't10-s', tema: 't10', hora: '14h30' });
    expect(st.pres.membro?.t10).toBeUndefined();
  });
  it('só catequistas publicam fontes, com link válido', () => {
    const n = s.fontes.length;
    expect(as(s, 'membro', { type: 'fonteAdd', t: 'X', url: 'https://a.b' }).fontes).toHaveLength(n);
    expect(as(s, 'gabriel', { type: 'fonteAdd', t: 'X', url: 'nada' }).fontes).toHaveLength(n);
    expect(as(s, 'dionisio', { type: 'fonteAdd', t: 'X', url: 'https://a.b/c' }).fontes).toHaveLength(n + 1);
    expect(as(s, 'catec', { type: 'fonteDel', id: 'f1' }).fontes).toHaveLength(n);
  });
});

describe('dúvidas: dois catequistas precisam concordar', () => {
  const s0 = seed();
  const ask = as(s0, 'membro', { type: 'dvAsk', t: '  O que é a Quaresma? ' });
  const id = ask.dv[0].id;
  it('a pergunta vai para os catequistas, privada', () => {
    expect(ask.dv[0]).toMatchObject({ q: 'O que é a Quaresma?', st: 'wait', vis: 'priv', asker: 'membro', who: 'Ana' });
    expect(todos(ask, 'gabriel').some((t) => t.k === 'dw' + id)).toBe(true);
    expect(todos(ask, 'dionisio').some((t) => t.k === 'dw' + id)).toBe(true);
    expect(todos(ask, 'padre').some((t) => t.k === 'dw' + id)).toBe(false);
  });
  it('pergunta vazia não é criada', () => { expect(as(s0, 'membro', { type: 'dvAsk', t: '  ' }).dv).toHaveLength(s0.dv.length); });
  it('quem não é catequista não escreve resposta', () => {
    expect(dv(as(ask, 'padre', { type: 'dvDraft', id, t: 'x', att: [], ref: [] }), id).st).toBe('wait');
  });
  const draft = as(ask, 'gabriel', { type: 'dvDraft', id, t: 'Tempo de preparação.', att: ['f1'], ref: ['t06'] });
  it('o rascunho não chega a quem perguntou e vai para validação', () => {
    expect(dv(draft, id).st).toBe('rev');
    expect(dv(draft, id).m).toHaveLength(1);
    expect(todos(draft, 'dionisio').some((t) => t.k === 'dr' + id)).toBe(true);
    expect(todos(draft, 'gabriel').some((t) => t.k === 'dr' + id)).toBe(false);
  });
  it('o autor não valida a própria resposta', () => { expect(dv(as(draft, 'gabriel', { type: 'dvApprove', id }), id).st).toBe('rev'); });
  it('aprovação direta envia a resposta', () => {
    const d = dv(as(draft, 'dionisio', { type: 'dvApprove', id }), id);
    expect(d.st).toBe('ans'); expect(d.dr).toBeNull();
    expect(d.m[1]).toMatchObject({ f: 'c', by: 'Gabriel', rv: 'Dionísio', t: 'Tempo de preparação.', att: ['f1'], ref: ['t06'] });
  });
  const sug = as(draft, 'dionisio', { type: 'dvSuggest', id, t: 'Tempo de preparação para a Páscoa.', att: ['f1', 'm:t06:resumo'], ref: ['t06', 't02'], note: 'Incluí a Páscoa.' });
  it('o revisor pode editar texto, anexar e indicar catequese', () => {
    const d = dv(sug, id);
    expect(d.st).toBe('chg');
    expect(d.dr!.sug).toMatchObject({ by: 'dionisio', att: ['f1', 'm:t06:resumo'], ref: ['t06', 't02'] });
    expect(d.dr!.t).toBe('Tempo de preparação.');
    expect(d.dr!.disc).toEqual([{ by: 'dionisio', t: 'Incluí a Páscoa.' }]);
    expect(d.m).toHaveLength(1);
    expect(todos(sug, 'gabriel').some((t) => t.k === 'dc' + id)).toBe(true);
  });
  it('o autor da resposta não propõe alterações à própria resposta', () => {
    expect(dv(as(draft, 'gabriel', { type: 'dvSuggest', id, t: 'y', att: [], ref: [], note: '' }), id).st).toBe('rev');
  });
  it('só o autor aceita as mudanças; aceitar envia a versão alterada', () => {
    expect(dv(as(sug, 'dionisio', { type: 'dvAccept', id }), id).st).toBe('chg');
    const d = dv(as(sug, 'gabriel', { type: 'dvAccept', id }), id);
    expect(d.st).toBe('ans');
    expect(d.m[1]).toMatchObject({ by: 'Gabriel', rv: 'Dionísio', t: 'Tempo de preparação para a Páscoa.', ref: ['t06', 't02'] });
  });
  it('recusar volta para validação e mantém a versão original', () => {
    const r = as(sug, 'gabriel', { type: 'dvReject', id, note: '' });
    const d = dv(r, id);
    expect(d.st).toBe('rev'); expect(d.dr!.sug).toBeNull(); expect(d.dr!.t).toBe('Tempo de preparação.');
    expect(d.dr!.disc.at(-1)).toEqual({ by: 'gabriel', t: 'Prefiro manter a minha versão.' });
    expect(dv(as(r, 'dionisio', { type: 'dvApprove', id }), id).m[1].t).toBe('Tempo de preparação.');
  });
  it('os dois conversam antes do envio; outros não', () => {
    let st = as(draft, 'dionisio', { type: 'dvComment', id, t: 'Cito o jejum?' });
    st = as(st, 'gabriel', { type: 'dvComment', id, t: 'Sim.' });
    st = as(st, 'membro', { type: 'dvComment', id, t: 'oi' });
    expect(dv(st, id).dr!.disc.map((c) => c.by)).toEqual(['dionisio', 'gabriel']);
    expect(dv(st, id).st).toBe('rev');
  });
  const ans = as(draft, 'dionisio', { type: 'dvApprove', id });
  it('publicar depende de pedido do catequista e permissão de quem perguntou', () => {
    expect(dv(as(ans, 'membro', { type: 'dvPublish', id, assunto: 'Liturgia' }), id).vis).toBe('priv');
    const req = as(ans, 'dionisio', { type: 'dvPublish', id, assunto: 'Liturgia' });
    expect(dv(req, id)).toMatchObject({ vis: 'ask', assunto: 'Liturgia' });
    expect(publicas(req).some((d) => d.id === id)).toBe(false);
    expect(todos(req, 'membro').some((t) => t.k === 'dp' + id)).toBe(true);
    expect(dv(as(req, 'catec', { type: 'dvAllow', id }), id).vis).toBe('ask');
    expect(dv(as(req, 'gabriel', { type: 'dvAllow', id }), id).vis).toBe('ask');
    const pub = as(req, 'membro', { type: 'dvAllow', id });
    expect(publicas(pub).some((d) => d.id === id)).toBe(true);
    expect(dv(as(req, 'membro', { type: 'dvDeny', id }), id).vis).toBe('priv');
  });
  it('não se pede publicação antes de haver resposta', () => { expect(dv(as(draft, 'gabriel', { type: 'dvPublish', id, assunto: 'x' }), id).vis).toBe('priv'); });
  it('quem perguntou pode continuar a conversa ou encerrar', () => {
    const f = as(ans, 'membro', { type: 'dvFollow', id, t: 'E o jejum?' });
    expect(dv(f, id).st).toBe('wait'); expect(dv(f, id).m).toHaveLength(3);
    expect(dv(as(ans, 'membro', { type: 'dvResolve', id }), id).st).toBe('done');
    expect(dv(as(ans, 'catec', { type: 'dvResolve', id }), id).st).toBe('ans');
  });
  it('cada um vê só as próprias dúvidas; a gestão vê todas', () => {
    expect(duvidasDe(ask, 'membro').every((d) => d.asker === 'membro')).toBe(true);
    expect(duvidasDe(ask, 'dionisio')).toHaveLength(ask.dv.length);
  });
});

describe('recursos: depois da bênção do padre', () => {
  const s0 = seed();
  it('exemplo começa com a demanda de Marta em dados de pagamento', () => { expect(rd(s0, 'dm1').s).toBe('pix'); });
  it('só quem pediu envia os dados de pagamento', () => {
    expect(rd(as(s0, 'gabriel', { type: 'pixSend', id: 'dm1', pix: 'x' }), 'dm1').s).toBe('pix');
    expect(rd(as(s0, 'coro', { type: 'pixSend', id: 'dm1', pix: '  ' }), 'dm1').s).toBe('pix');
    const p = as(s0, 'coro', { type: 'pixSend', id: 'dm1', pix: ' chave@pix ' });
    expect(rd(p, 'dm1')).toMatchObject({ s: 'pagar', pix: 'chave@pix' });
  });
  const pago0 = as(s0, 'coro', { type: 'pixSend', id: 'dm1', pix: 'chave@pix' });
  it('só Gabriel registra o pagamento, que gera a tarefa da planilha', () => {
    for (const r of ['coro', 'padre', 'dionisio', 'orc'] as RoleId[]) expect(rd(as(pago0, r, { type: 'pay', id: 'dm1' }), 'dm1').s).toBe('pagar');
    const p = as(pago0, 'gabriel', { type: 'pay', id: 'dm1' });
    expect(rd(p, 'dm1').s).toBe('caminho');
    expect(p.pl).toEqual(['Estante para os livros de coro']);
    expect(todos(p, 'gabriel').some((t) => t.t === 'Lançar na planilha de fluxo de caixa')).toBe(true);
  });
  const pago = as(pago0, 'gabriel', { type: 'pay', id: 'dm1' });
  it('quem pediu envia a nota, uma vez', () => {
    expect(rd(as(pago, 'gabriel', { type: 'notaSend', id: 'dm1', nota: '1' }), 'dm1').nota).toBeUndefined();
    const n = as(pago, 'coro', { type: 'notaSend', id: 'dm1', nota: 'NF 123' }, { type: 'notaSend', id: 'dm1', nota: 'NF 999' });
    expect(rd(n, 'dm1').nota).toBe('NF 123');
    expect(rd(n, 'dm1').s).toBe('caminho');
  });
  it('só Gabriel registra o recebimento na missão', () => {
    for (const r of ['coro', 'padre', 'dionisio', 'membro'] as RoleId[]) expect(rd(as(pago, r, { type: 'recv', id: 'dm1' }), 'dm1').s).toBe('caminho');
    expect(rd(as(pago, 'gabriel', { type: 'recv', id: 'dm1' }), 'dm1').s).toBe('fim');
  });
  it('não pula etapas', () => {
    expect(rd(as(s0, 'gabriel', { type: 'pay', id: 'dm1' }), 'dm1').s).toBe('pix');
    expect(rd(as(s0, 'gabriel', { type: 'recv', id: 'dm1' }), 'dm1').s).toBe('pix');
    expect(rd(as(s0, 'coro', { type: 'notaSend', id: 'dm1', nota: 'x' }), 'dm1').nota).toBeUndefined();
  });
  it('etapas na ordem pedida', () => {
    expect(POS_BENCAO.map((e) => e.n)).toEqual(['Bênção do padre', 'Dados de pagamento', 'Paga', 'Nota e entrega', 'Recebida na missão']);
    expect(POS_BENCAO.map((e) => etapa(rd(pago, 'dm1'), e.k))).toEqual(['done', 'done', 'done', 'now', 'todo']);
    expect(POS_BENCAO.map((e) => etapa(rd(s0, 'dm1'), e.k))).toEqual(['done', 'now', 'todo', 'todo', 'todo']);
    const fim = as(pago, 'gabriel', { type: 'recv', id: 'dm1' });
    expect(POS_BENCAO.every((e) => etapa(rd(fim, 'dm1'), e.k) === 'done')).toBe(true);
  });
  it('dados de pagamento e nota: só quem pediu e Gabriel', () => {
    const d = rd(pago, 'dm1');
    expect(vePagamento(d, 'coro')).toBe(true); expect(vePagamento(d, 'gabriel')).toBe(true);
    for (const r of ['padre', 'dionisio', 'membro', 'catec', 'orc'] as RoleId[]) expect(vePagamento(d, r)).toBe(false);
  });
  it('cada pendência vira tarefa do responsável', () => {
    const has = (st: State, r: RoleId, t: string) => todos(st, r).some((x) => x.t === t && x.m === 'Estante para os livros de coro');
    expect(has(s0, 'coro', 'Enviar os dados de pagamento')).toBe(true);
    expect(has(s0, 'gabriel', 'Enviar os dados de pagamento')).toBe(false);
    expect(has(pago0, 'gabriel', 'Registrar o pagamento')).toBe(true);
    expect(has(pago0, 'coro', 'Registrar o pagamento')).toBe(false);
    expect(has(pago, 'coro', 'Enviar a nota')).toBe(true);
    expect(has(pago, 'gabriel', 'Registrar o recebimento')).toBe(true);
    expect(has(pago, 'coro', 'Registrar o recebimento')).toBe(false);
    const nota = as(pago, 'coro', { type: 'notaSend', id: 'dm1', nota: 'NF' });
    expect(has(nota, 'coro', 'Enviar a nota')).toBe(false);
    const fim = as(nota, 'gabriel', { type: 'recv', id: 'dm1' });
    expect(todos(fim, 'gabriel').some((x) => x.k.endsWith('dm1'))).toBe(false);
  });
  it('fluxo inteiro, do pedido ao recebimento', () => {
    let st = as(s0, 'membro', { type: 'rdNew', n: 'Turíbulo', why: 'Quebrou', ctx: '', d: '14/12' });
    const id = st.rd.at(-1)!.id;
    st = as(st, 'membro', { type: 'rdOk', id }); expect(rd(st, id).s).toBe('analise');
    st = as(st, 'gabriel', { type: 'rdOk', id }); expect(rd(st, id).s).toBe('orc');
    st = as(st, 'orc', { type: 'qAcc', id }); expect(rd(st, id).s).toBe('cot');
    st = as(st, 'orc', { type: 'qDone', id }); expect(rd(st, id).s).toBe('cot');
    st = as(st, 'orc', { type: 'qAdd', id, q: { emp: 'A', site: '', ig: '', tel: '', pr: 'R$ 10', ds: '', pz: '' } }, { type: 'qAdd', id, q: { emp: 'B', site: '', ig: '', tel: '', pr: 'R$ 12', ds: '', pz: '' } });
    expect(rd(st, id).q).toHaveLength(2); expect(new Set(rd(st, id).q.map((q) => q.id)).size).toBe(2);
    st = as(st, 'orc', { type: 'qDone', id }); expect(rd(st, id).s).toBe('aval');
    const q1 = rd(st, id).q[0].id;
    st = as(st, 'orc', { type: 'qOk', id, q: q1 }); expect(rd(st, id).s).toBe('aval');
    st = as(st, 'gabriel', { type: 'qOk', id, q: q1 }); expect(rd(st, id).s).toBe('bencao');
    expect(rd(st, id).q.map((q) => q.r)).toEqual(['ok', 'no']);
    st = as(st, 'padre', { type: 'bless', id }); expect(rd(st, id).s).toBe('bencao');
    st = as(st, 'gabriel', { type: 'bless', id }); expect(rd(st, id).s).toBe('pix');
    st = as(st, 'membro', { type: 'pixSend', id, pix: 'pix' });
    st = as(st, 'gabriel', { type: 'pay', id });
    st = as(st, 'membro', { type: 'notaSend', id, nota: 'NF 1' });
    st = as(st, 'gabriel', { type: 'recv', id });
    expect(rd(st, id)).toMatchObject({ s: 'fim', pix: 'pix', nota: 'NF 1' });
  });
  it('reprovar todos os orçamentos devolve ao orçamentista', () => {
    let st = as(s0, 'gabriel', { type: 'qDone', id: 'dm3' });
    st = as(st, 'gabriel', { type: 'qNo', id: 'dm3', q: 'q3' });
    expect(rd(st, 'dm3').s).toBe('cot');
  });
  it('bênção negada permite uma apelação de quem pediu', () => {
    let st = as(s0, 'gabriel', { type: 'rdOk', id: 'dm2' }, { type: 'qAcc', id: 'dm2' }, { type: 'qAdd', id: 'dm2', q: { emp: 'A', site: '', ig: '', tel: '', pr: '1', ds: '', pz: '' } }, { type: 'qDone', id: 'dm2' });
    st = as(st, 'gabriel', { type: 'qOk', id: 'dm2', q: rd(st, 'dm2').q[0].id }, { type: 'deny', id: 'dm2' });
    expect(rd(st, 'dm2').s).toBe('bneg');
    expect(rd(as(st, 'coro', { type: 'appeal', id: 'dm2' }), 'dm2').ap).toBe(false);
    expect(rd(as(st, 'membro', { type: 'appeal', id: 'dm2' }), 'dm2').ap).toBe(true);
  });
  it('cada um vê as próprias demandas; a gestão vê todas', () => {
    expect(demandasDe(s0, 'coro').map((d) => d.id)).toEqual(['dm1']);
    expect(demandasDe(s0, 'padre')).toHaveLength(4);
    expect(veDemanda(rd(s0, 'dm1'), 'membro')).toBe(false);
  });
});

describe('demais módulos', () => {
  const s0 = seed();
  it('RSVP por perfil, com desmarcar', () => {
    let st = as(s0, 'membro', { type: 'rsvp', ev: 'e1', x: 'c' });
    expect(st.rsvp.membro).toEqual({ e1: 'c' }); expect(st.rsvp.coro).toBeUndefined();
    st = as(st, 'membro', { type: 'rsvp', ev: 'e1', x: 'c' }); expect(st.rsvp.membro).toEqual({});
  });
  it('itens do ágape: assumir, desistir, fixo não solta', () => {
    let st = as(s0, 'membro', { type: 'itake', ag: 'ag-x', id: 'i3' });
    expect(st.itens['ag-x'].find((i) => i.id === 'i3')).toMatchObject({ r: 'Ana', rb: 'membro' });
    expect(s0.itens['*'].find((i) => i.id === 'i3')!.r).toBe('');
    st = as(st, 'coro', { type: 'itake', ag: 'ag-x', id: 'i3' }); expect(st.itens['ag-x'].find((i) => i.id === 'i3')!.rb).toBe('membro');
    st = as(st, 'coro', { type: 'idrop', ag: 'ag-x', id: 'i3' }); expect(st.itens['ag-x'].find((i) => i.id === 'i3')!.rb).toBe('membro');
    st = as(st, 'membro', { type: 'idrop', ag: 'ag-x', id: 'i3' }); expect(st.itens['ag-x'].find((i) => i.id === 'i3')!.r).toBe('');
    st = as(st, 'gabriel', { type: 'idrop', ag: 'ag-x', id: 'i1' }); expect(st.itens['ag-x'].find((i) => i.id === 'i1')!.r).toBe('Gabriel');
    st = as(st, 'membro', { type: 'itake', ag: 'ag-x', id: 'i2' }); expect(st.itens['ag-x'].find((i) => i.id === 'i2')!.r).toBe('');
  });
  it('item pago pelo caixa gera lançamento', () => {
    const st = as(s0, 'dionisio', { type: 'iadd', ag: 'ag-x', n: 'Água', cx: true });
    expect(st.pl).toEqual(['Ágape: Água']);
    expect(as(s0, 'membro', { type: 'iadd', ag: 'ag-x', n: 'Água', cx: true }).pl).toEqual([]);
  });
  it('cadastro aprovado vira pessoa, catecúmeno e dúvida', () => {
    const st = as(s0, 'gabriel', { type: 'cadOk', id: 'n1' });
    expect(st.pend).toHaveLength(0);
    expect(st.pessoas.at(-1)).toMatchObject({ nome: 'Rafael Souza', perfis: ['Catecúmeno'] });
    expect(st.cats.at(-1)).toMatchObject({ nome: 'Rafael Souza', dia: 's' });
    expect(st.dv[0]).toMatchObject({ who: 'Rafael', st: 'wait' });
    expect(as(s0, 'dionisio', { type: 'cadOk', id: 'n1' }).pend).toHaveLength(1);
  });
  it('tarefas manuais', () => {
    let st = as(s0, 'membro', { type: 'tkAdd', t: 'X', to: 'coro', pz: '' }); expect(st.tk).toHaveLength(1);
    st = as(s0, 'padre', { type: 'tkAdd', t: 'Afinar', to: 'coro', pz: '2026-12-20' });
    expect(todos(st, 'coro').some((t) => t.t === 'Afinar' && t.m === 'Prazo 20/12')).toBe(true);
    st = as(st, 'coro', { type: 'tkDone', id: st.tk.at(-1)!.id });
    expect(todos(st, 'coro').some((t) => t.t === 'Afinar')).toBe(false);
  });
  it('prioridade vira demanda uma única vez', () => {
    let st = as(s0, 'gabriel', { type: 'pcDem', id: 'pc1', d: '14/12' });
    expect(st.rd).toHaveLength(5); expect(st.pc[0].dm).toBe(st.rd.at(-1)!.id);
    st = as(st, 'gabriel', { type: 'pcDem', id: 'pc1', d: '14/12' }); expect(st.rd).toHaveLength(5);
  });
  it('coro: navegação circular e limites de fonte', () => {
    expect(as(s0, 'coro', { type: 'song', d: -1 }).song).toBe(13);
    let st = s0; for (let i = 0; i < 20; i++) st = as(st, 'coro', { type: 'size', d: 2 }); expect(st.size).toBe(40);
  });
  it('eventos ordenados, com ágape em todo domingo', () => {
    const ev = eventos(NOW);
    expect(ev.every((e, i) => i === 0 || ev[i - 1].ini <= e.ini)).toBe(true);
    expect(ev.filter((e) => e.ty === 'lit').length).toBe(ev.filter((e) => e.ty === 'agape').length);
    expect(ev.some((e) => e.ty === 'cat' && e.sessao === 't10-s')).toBe(true);
  });
  it('calendário litúrgico', () => {
    expect(festas(NOW).some((f) => f.date === '2026-12-25' && f.g)).toBe(true);
    expect(festas(NOW).some((f) => f.date === '2027-05-02' && f.n === 'Santa Páscoa')).toBe(true);
    expect(abstinencia('2026-12-16')).toContain('Natividade');
    expect(abstinencia('2026-12-25')).toContain('Sem jejum');
    expect(abstinencia('2027-02-10')).toBe('Jejum (quarta e sexta)');
    expect(abstinencia('2027-02-11')).toBe('Sem jejum');
    expect(abstinencia('2027-04-01')).toBe('Grande Quaresma');
  });
  it('estado: carrega, descarta inválido e reinicia mantendo o perfil', () => {
    expect(load(null).v).toBe(STATE_V);
    expect(load('{lixo').dv).toHaveLength(4);
    expect(load(JSON.stringify({ v: 1, dv: [], rd: [] })).dv).toHaveLength(4);
    const st = as(s0, 'coro', { type: 'pixSend', id: 'dm1', pix: 'k' });
    expect(load(JSON.stringify(st)).rd[0].s).toBe('pagar');
    expect(reducer({ ...st, role: 'coro', tema: 'claro' }, { type: 'reset' })).toMatchObject({ role: 'coro', tema: 'claro' });
  });
  it('ações inválidas devolvem o mesmo estado', () => {
    expect(reducer(s0, { type: 'recv', id: 'nao-existe' })).toBe(s0);
    expect(reducer(s0, { type: 'dvApprove', id: 'nao-existe' })).toBe(s0);
  });
});

describe('autoria', () => {
  it('nenhum arquivo do projeto cita ferramentas de IA', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const rev = (x: string) => x.split('').reverse().join('');
    const termos = ['edualc', 'ciporhtna', 'tpgtahc', 'ianepo', 'tolipoc'].map(rev);
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => {
      if (['node_modules', '.next', '.git', 'out', 'package-lock.json'].includes(f)) return [];
      const p = join(d, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
    for (const f of walk(join(__dirname, '..'))) {
      if (!/\.(ts|tsx|css|md|json|mjs|example|smali|xml)$/.test(f)) continue;
      const t = readFileSync(f, 'utf8').toLowerCase();
      for (const k of termos) expect(t.includes(k), `${f} cita ${k}`).toBe(false);
    }
  });
});
