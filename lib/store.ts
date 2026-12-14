import {
  FONTES_SEED, isCatequista, isGestao, nameOf, outroCatequista, SONGS, TEMAS, veDemanda,
  type Cadastro, type Catecumeno, type Demanda, type Duvida, type Fin, type Fonte, type Item, type Orcamento,
  type Pessoa, type RoleId, type Tarefa,
} from './model';

export const STORE_KEY = 'missao-app-v2';
export const STATE_V = 2;

export interface State {
  v: number;
  role: RoleId;
  tema: 'escuro' | 'claro';
  dv: Duvida[];
  rd: Demanda[];
  /** Lançamentos pendentes na planilha de fluxo de caixa (tarefa de Gabriel). */
  pl: string[];
  tk: Tarefa[];
  rsvp: Partial<Record<RoleId, Record<string, string>>>;
  /** Presenças: papel → tema → horário em que marcou. Não pode ser alterada. */
  pres: Partial<Record<RoleId, Record<string, string>>>;
  /** Link de presença por encontro: 'on' enquanto o catequista deixa aberto. */
  link: Record<string, 'on' | 'off'>;
  itens: Record<string, Item[]>;
  custeio: 'caixa' | 'cada' | 'misto';
  pend: Cadastro[];
  pessoas: Pessoa[];
  cats: Catecumeno[];
  fontes: Fonte[];
  cf: Fin[];
  pc: Fin[];
  song: number;
  size: number;
  seq: number;
}

const PRES = (skip: string[]) => Object.fromEntries(TEMAS.slice(0, 9).filter((t) => !skip.includes(t.id)).map((t) => [t.id, '14h06']));

export function seedDemandas(): Demanda[] {
  const q = (id: string, emp: string, pr: string, pz: string, r: Orcamento['r']): Orcamento =>
    ({ id, emp, site: '', ig: '', tel: '(71) 90000-0000', pr, ds: 'Conforme pedido.', pz, r });
  return [
    { id: 'dm1', n: 'Estante para os livros de coro', who: 'Marta', by: 'coro', d: '02/12', s: 'pix', rec: false, ap: false, why: 'Os livros ficam empilhados no chão.', ctx: 'Madeira, duas faces.', q: [q('q1', 'Marcenaria Ribeira', 'R$ 480,00', '10 dias', 'ok'), q('q2', 'Móveis do Largo', 'R$ 560,00', '7 dias', 'no')] },
    { id: 'dm2', n: 'Incenso e carvão', who: 'Ana', by: 'membro', d: '08/12', s: 'analise', rec: false, ap: false, why: 'O estoque acaba este mês.', ctx: '', q: [] },
    { id: 'dm3', n: 'Toalhas para o altar', who: 'Dionísio', by: 'dionisio', d: '05/12', s: 'cot', rec: false, ap: false, why: 'As atuais estão gastas.', ctx: 'Linho branco.', q: [q('q3', 'Ateliê Santa Cruz', 'R$ 320,00', '15 dias', '')] },
    { id: 'dm4', n: 'Velas de cera (caixa)', who: 'Lucas', by: 'catec', d: '28/11', s: 'caminho', rec: false, ap: false, why: 'Para as Vésperas.', ctx: '', pix: 'velas@fornecedor.example', q: [q('q4', 'Casa das Velas', 'R$ 210,00', '5 dias', 'ok')] },
  ];
}

export function seed(): State {
  return {
    v: STATE_V, role: 'gabriel', tema: 'escuro',
    dv: [
      { id: 'd1', who: 'Lucas', asker: 'catec', q: 'Posso comungar antes de ser batizado?', st: 'wait', vis: 'priv', m: [{ f: 'a', t: 'Posso comungar antes de ser batizado?' }], dr: null },
      {
        id: 'd2', who: 'Ana', asker: 'membro', q: 'Como me preparo para a Confissão?', st: 'rev', vis: 'priv', m: [{ f: 'a', t: 'Como me preparo para a Confissão?' }],
        dr: { by: 'gabriel', t: 'Com oração e um exame sincero da consciência. Vale combinar o horário com o padre e chegar com calma.', att: ['f1'], ref: [], disc: [], sug: null },
      },
      {
        id: 'd3', who: 'Marta', asker: 'coro', q: 'Por que fazemos o sinal da cruz da direita para a esquerda?', st: 'ans', vis: 'pub', assunto: 'Vida na Igreja',
        m: [{ f: 'a', t: 'Por que fazemos o sinal da cruz da direita para a esquerda?' }, { f: 'c', by: 'Dionísio', rv: 'Gabriel', t: 'É o costume mais antigo, guardado pela Igreja Ortodoxa. Unimos três dedos, confessando a Trindade, e tocamos a testa, o peito, o ombro direito e o esquerdo.', att: [], ref: ['t03'] }],
        dr: null,
      },
      {
        id: 'd4', who: 'Lucas', asker: 'catec', q: 'O que é a Theosis?', st: 'ans', vis: 'ask', assunto: 'Fé e doutrina',
        m: [{ f: 'a', t: 'O que é a Theosis?' }, { f: 'c', by: 'Gabriel', rv: 'Dionísio', t: 'É a união com Deus pela graça: participar da vida divina sem deixar de ser criatura. Santo Atanásio resume: Deus se fez homem para que o homem se tornasse deus pela graça.', att: ['f3'], ref: ['t05'] }],
        dr: null,
      },
    ],
    rd: seedDemandas(), pl: [], tk: [{ id: 'k1', t: 'Preparar a sala para a Liturgia de domingo', to: 'membro', pz: '', done: false }],
    rsvp: {}, pres: { membro: PRES(['t04']), catec: PRES(['t07']), coro: PRES(['t02', 't06']), orc: PRES(['t01', 't05', 't09']) },
    link: {},
    itens: {
      '*': [
        { id: 'i1', n: 'Pão', r: 'Gabriel', rb: 'gabriel', cx: false, fx: true }, { id: 'i2', n: 'Café e chá', r: '', rb: '', cx: true },
        { id: 'i3', n: 'Bolo ou doce', r: '', rb: '', cx: false }, { id: 'i4', n: 'Frutas', r: '', rb: '', cx: false },
        { id: 'i5', n: 'Salgado (sem carne em dias de jejum)', r: 'Marta', rb: 'coro', cx: false },
      ],
    },
    custeio: 'misto',
    pend: [{ id: 'n1', nome: 'Rafael Souza', email: 'rafael@exemplo.com', contato: '(71) 90000-0001', local: 'Salvador', obj: 'Conhecer a fé ortodoxa', dia: 's', dv: 'Preciso deixar minha igreja atual antes de começar?' }],
    pessoas: [
      { id: 'p1', nome: 'Gabriel', perfis: ['Administrador', 'Catequista'], contato: '(71) 90000-0010', local: 'Salvador', ativo: true },
      { id: 'p2', nome: 'Dionísio', perfis: ['Catequista'], contato: '(71) 90000-0011', local: 'Salvador', ativo: true },
      { id: 'p3', nome: 'Ana', perfis: ['Membro'], contato: '(71) 90000-0012', local: 'Lauro de Freitas', ativo: true },
      { id: 'p4', nome: 'Lucas', perfis: ['Catecúmeno'], contato: '(71) 90000-0013', local: 'Salvador', ativo: true },
      { id: 'p5', nome: 'Marta', perfis: ['Membro', 'Coro'], contato: '(71) 90000-0014', local: 'Salvador', ativo: true },
      { id: 'p6', nome: 'Paulo', perfis: ['Membro', 'Orçamentista'], contato: '(71) 90000-0015', local: 'Camaçari', ativo: true },
    ],
    cats: [
      { id: 'c1', nome: 'Lucas', dia: 's', etapa: 'Catequese em andamento', entrada: '2026-10-10' },
      { id: 'c2', nome: 'Beatriz', dia: 'd', etapa: 'Catequese em andamento', entrada: '2026-10-12' },
      { id: 'c3', nome: 'Tiago', dia: 'd', etapa: 'Triagem pendente', entrada: '2026-12-01' },
    ],
    fontes: FONTES_SEED.map((f) => ({ ...f })),
    cf: [{ id: 'cf1', n: 'Aluguel do espaço', v: 1200, u: 'mês' }, { id: 'cf2', n: 'Energia', v: 180, u: 'mês' }, { id: 'cf3', n: 'Internet', v: 100, u: 'mês' }],
    pc: [{ id: 'pc1', n: 'Ícone da Mãe de Deus (iconostase)', v: 900, u: '', pr: 9 }, { id: 'pc2', n: 'Castiçais de bronze', v: 450, u: '', pr: 6 }, { id: 'pc3', n: 'Tapete para o santuário', v: 700, u: '', pr: 4 }],
    song: 0, size: 26, seq: 100,
  };
}

/* ───────── Ações ───────── */
export type Action =
  | { type: 'role'; role: RoleId } | { type: 'tema'; tema: State['tema'] } | { type: 'reset' }
  // dúvidas
  | { type: 'dvAsk'; t: string }
  | { type: 'dvFollow'; id: string; t: string }
  | { type: 'dvDraft'; id: string; t: string; att: string[]; ref: string[] }
  | { type: 'dvApprove'; id: string }
  | { type: 'dvSuggest'; id: string; t: string; att: string[]; ref: string[]; note: string }
  | { type: 'dvAccept'; id: string }
  | { type: 'dvReject'; id: string; note: string }
  | { type: 'dvComment'; id: string; t: string }
  | { type: 'dvResolve'; id: string }
  | { type: 'dvPublish'; id: string; assunto: string }
  | { type: 'dvAllow'; id: string } | { type: 'dvDeny'; id: string }
  // recursos
  | { type: 'rdNew'; n: string; why: string; ctx: string; d: string }
  | { type: 'rdOk'; id: string } | { type: 'rdNo'; id: string }
  | { type: 'qAcc'; id: string } | { type: 'qDec'; id: string }
  | { type: 'qAdd'; id: string; q: Omit<Orcamento, 'id' | 'r'> }
  | { type: 'qDone'; id: string }
  | { type: 'qOk'; id: string; q: string } | { type: 'qNo'; id: string; q: string }
  | { type: 'bless'; id: string } | { type: 'deny'; id: string } | { type: 'appeal'; id: string }
  | { type: 'pixSend'; id: string; pix: string }
  | { type: 'pay'; id: string }
  | { type: 'notaSend'; id: string; nota: string }
  | { type: 'recv'; id: string }
  | { type: 'plDone'; i: number }
  // catequese
  | { type: 'linkOn'; s: string } | { type: 'linkOff'; s: string }
  | { type: 'presenca'; s: string; tema: string; hora: string }
  | { type: 'fonteAdd'; t: string; url: string } | { type: 'fonteDel'; id: string }
  // demais
  | { type: 'rsvp'; ev: string; x: string }
  | { type: 'itake'; ag: string; id: string } | { type: 'idrop'; ag: string; id: string }
  | { type: 'iadd'; ag: string; n: string; cx: boolean }
  | { type: 'custeio'; x: State['custeio'] }
  | { type: 'tkAdd'; t: string; to: RoleId; pz: string } | { type: 'tkDone'; id: string }
  | { type: 'cadastro'; c: Omit<Cadastro, 'id'> }
  | { type: 'cadOk'; id: string } | { type: 'cadNo'; id: string }
  | { type: 'pessoaAtivo'; id: string }
  | { type: 'finAdd'; k: 'cf' | 'pc'; n: string; v: number; u: string; pr?: number }
  | { type: 'finDel'; k: 'cf' | 'pc'; id: string }
  | { type: 'pcDem'; id: string; d: string }
  | { type: 'song'; d: number } | { type: 'songSet'; i: number } | { type: 'size'; d: number };

const upd = <T extends { id: string }>(arr: T[], id: string, f: (x: T) => T | null): T[] => {
  let hit = false;
  const out = arr.map((x) => { if (x.id !== id) return x; const y = f(x); if (y) { hit = true; return y; } return x; });
  return hit ? out : arr;
};
export const itensDe = (s: State, ag: string) => s.itens[ag] ?? s.itens['*'].map((i) => ({ ...i }));

export function reducer(s: State, a: Action): State {
  const r = s.role;
  const id = () => 'x' + (s.seq + 1);
  const dv = (i: string, f: (d: Duvida) => Duvida | null): State => { const n = upd(s.dv, i, f); return n === s.dv ? s : { ...s, dv: n }; };
  const rd = (i: string, f: (d: Demanda) => Demanda | null, extra: Partial<State> = {}): State => { const n = upd(s.rd, i, f); return n === s.rd ? s : { ...s, rd: n, ...extra }; };
  switch (a.type) {
    case 'role': return { ...s, role: a.role };
    case 'tema': return { ...s, tema: a.tema };
    case 'reset': return { ...seed(), role: s.role, tema: s.tema };

    /* Dúvidas: pergunta → rascunho → validação do outro catequista → envio. */
    case 'dvAsk': {
      const t = a.t.trim();
      if (!t) return s;
      return { ...s, seq: s.seq + 1, dv: [{ id: id(), who: nameOf(r), asker: r, q: t, st: 'wait', vis: 'priv', m: [{ f: 'a', t }], dr: null }, ...s.dv] };
    }
    case 'dvFollow': return dv(a.id, (d) => (d.asker === r && d.st === 'ans' && a.t.trim() ? { ...d, st: 'wait', m: [...d.m, { f: 'a', t: a.t.trim() }] } : null));
    case 'dvDraft': return dv(a.id, (d) => (isCatequista(r) && d.st === 'wait' && a.t.trim()
      ? { ...d, st: 'rev', dr: { by: r, t: a.t.trim(), att: a.att, ref: a.ref, disc: [], sug: null } } : null));
    case 'dvApprove': return dv(a.id, (d) => {
      if (!d.dr || d.st !== 'rev' || r !== outroCatequista(d.dr.by)) return null;
      return { ...d, st: 'ans', dr: null, m: [...d.m, { f: 'c', by: nameOf(d.dr.by), t: d.dr.t, att: d.dr.att, ref: d.dr.ref, rv: nameOf(r) }] };
    });
    case 'dvSuggest': return dv(a.id, (d) => {
      if (!d.dr || d.st !== 'rev' || r !== outroCatequista(d.dr.by) || !a.t.trim()) return null;
      const disc = a.note.trim() ? [...d.dr.disc, { by: r, t: a.note.trim() }] : d.dr.disc;
      return { ...d, st: 'chg', dr: { ...d.dr, disc, sug: { by: r, t: a.t.trim(), att: a.att, ref: a.ref } } };
    });
    case 'dvAccept': return dv(a.id, (d) => {
      if (!d.dr || !d.dr.sug || d.st !== 'chg' || r !== d.dr.by) return null;
      const g = d.dr.sug;
      return { ...d, st: 'ans', dr: null, m: [...d.m, { f: 'c', by: nameOf(d.dr.by), t: g.t, att: g.att, ref: g.ref, rv: nameOf(g.by) }] };
    });
    case 'dvReject': return dv(a.id, (d) => {
      if (!d.dr || d.st !== 'chg' || r !== d.dr.by) return null;
      return { ...d, st: 'rev', dr: { ...d.dr, sug: null, disc: [...d.dr.disc, { by: r, t: a.note.trim() || 'Prefiro manter a minha versão.' }] } };
    });
    case 'dvComment': return dv(a.id, (d) => (d.dr && isCatequista(r) && a.t.trim() ? { ...d, dr: { ...d.dr, disc: [...d.dr.disc, { by: r, t: a.t.trim() }] } } : null));
    case 'dvResolve': return dv(a.id, (d) => (d.asker === r && d.st === 'ans' ? { ...d, st: 'done' } : null));
    case 'dvPublish': return dv(a.id, (d) => (isCatequista(r) && (d.st === 'ans' || d.st === 'done') && d.vis === 'priv' ? { ...d, vis: 'ask', assunto: a.assunto } : null));
    case 'dvAllow': return dv(a.id, (d) => (d.asker === r && d.vis === 'ask' ? { ...d, vis: 'pub' } : null));
    case 'dvDeny': return dv(a.id, (d) => (d.asker === r && d.vis === 'ask' ? { ...d, vis: 'priv' } : null));

    /* Recursos */
    case 'rdNew': {
      if (!a.n.trim()) return s;
      return { ...s, seq: s.seq + 1, rd: [...s.rd, { id: id(), n: a.n.trim(), who: nameOf(r), by: r, d: a.d, s: 'analise', rec: false, ap: false, q: [], why: a.why.trim(), ctx: a.ctx.trim() }] };
    }
    case 'rdOk': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'analise' ? { ...d, s: 'orc' } : null));
    case 'rdNo': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'analise' ? { ...d, s: 'neg' } : null));
    case 'qAcc': return rd(a.id, (d) => ((r === 'orc' || r === 'gabriel') && d.s === 'orc' ? { ...d, s: 'cot', rec: false } : null));
    case 'qDec': return rd(a.id, (d) => (r === 'orc' && d.s === 'orc' ? { ...d, rec: true } : null));
    case 'qAdd': return rd(a.id, (d) => ((r === 'orc' || r === 'gabriel') && d.s === 'cot' && a.q.emp.trim() && a.q.pr.trim()
      ? { ...d, q: [...d.q, { ...a.q, id: id(), r: '' }] } : null), { seq: s.seq + 1 });
    case 'qDone': return rd(a.id, (d) => ((r === 'orc' || r === 'gabriel') && d.s === 'cot' && d.q.length ? { ...d, s: 'aval' } : null));
    case 'qOk': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'aval' && d.q.some((x) => x.id === a.q)
      ? { ...d, s: 'bencao', q: d.q.map((x) => ({ ...x, r: x.id === a.q ? 'ok' as const : 'no' as const })) } : null));
    case 'qNo': return rd(a.id, (d) => {
      if (r !== 'gabriel' || d.s !== 'aval') return null;
      const q = d.q.map((x) => (x.id === a.q ? { ...x, r: 'no' as const } : x));
      return { ...d, q, s: q.every((x) => x.r === 'no') ? 'cot' : 'aval' };
    });
    case 'bless': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'bencao' ? { ...d, s: 'pix' } : null));
    case 'deny': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'bencao' ? { ...d, s: 'bneg' } : null));
    case 'appeal': return rd(a.id, (d) => (d.by === r && d.s === 'bneg' && !d.ap ? { ...d, ap: true } : null));
    /* Depois da bênção: quem pediu cuida de tudo, menos do pagamento. */
    case 'pixSend': return rd(a.id, (d) => (d.by === r && d.s === 'pix' && a.pix.trim() ? { ...d, pix: a.pix.trim(), s: 'pagar' } : null));
    case 'pay': {
      const d = s.rd.find((x) => x.id === a.id);
      if (!d || r !== 'gabriel' || d.s !== 'pagar') return s;
      return rd(a.id, (x) => ({ ...x, s: 'caminho' }), { pl: [...s.pl, d.n] });
    }
    case 'notaSend': return rd(a.id, (d) => (d.by === r && d.s === 'caminho' && !d.nota && a.nota.trim() ? { ...d, nota: a.nota.trim() } : null));
    /* Só Gabriel registra o recebimento na missão. */
    case 'recv': return rd(a.id, (d) => (r === 'gabriel' && d.s === 'caminho' ? { ...d, s: 'fim' } : null));
    case 'plDone': return r === 'gabriel' && s.pl[a.i] !== undefined ? { ...s, pl: s.pl.filter((_, i) => i !== a.i) } : s;

    /* Catequese */
    case 'linkOn': return isCatequista(r) ? { ...s, link: { ...s.link, [a.s]: 'on' } } : s;
    case 'linkOff': return isCatequista(r) ? { ...s, link: { ...s.link, [a.s]: 'off' } } : s;
    case 'presenca': {
      if (s.link[a.s] !== 'on' || s.pres[r]?.[a.tema]) return s;
      return { ...s, pres: { ...s.pres, [r]: { ...s.pres[r], [a.tema]: a.hora } } };
    }
    case 'fonteAdd': {
      const t = a.t.trim();
      const url = a.url.trim();
      if (!isCatequista(r) || !t || !/^https?:\/\/\S+\.\S+/.test(url)) return s;
      return { ...s, seq: s.seq + 1, fontes: [...s.fontes, { id: id(), ty: 'link', t, url, by: nameOf(r) }] };
    }
    case 'fonteDel': return isCatequista(r) ? { ...s, fontes: s.fontes.filter((f) => f.id !== a.id) } : s;

    /* Demais módulos */
    case 'rsvp': {
      const cur = { ...s.rsvp[r] };
      if (cur[a.ev] === a.x) delete cur[a.ev]; else cur[a.ev] = a.x;
      return { ...s, rsvp: { ...s.rsvp, [r]: cur } };
    }
    case 'itake': return { ...s, itens: { ...s.itens, [a.ag]: itensDe(s, a.ag).map((i) => (i.id === a.id && !i.r && !i.cx ? { ...i, r: nameOf(r), rb: r } : i)) } };
    case 'idrop': return { ...s, itens: { ...s.itens, [a.ag]: itensDe(s, a.ag).map((i) => (i.id === a.id && i.rb === r && !i.fx ? { ...i, r: '', rb: '' as const } : i)) } };
    case 'iadd': {
      if (!isGestao(r) || !a.n.trim()) return s;
      const it: Item = { id: id(), n: a.n.trim(), r: '', rb: '', cx: a.cx };
      return { ...s, seq: s.seq + 1, itens: { ...s.itens, [a.ag]: [...itensDe(s, a.ag), it] }, pl: a.cx ? [...s.pl, 'Ágape: ' + it.n] : s.pl };
    }
    case 'custeio': return isGestao(r) ? { ...s, custeio: a.x } : s;
    case 'tkAdd': return isGestao(r) && a.t.trim() ? { ...s, seq: s.seq + 1, tk: [...s.tk, { id: id(), t: a.t.trim(), to: a.to, pz: a.pz, done: false }] } : s;
    case 'tkDone': return { ...s, tk: s.tk.map((t) => (t.id === a.id && (t.to === r || isGestao(r)) ? { ...t, done: true } : t)) };
    case 'cadastro': return a.c.nome.trim() ? { ...s, seq: s.seq + 1, pend: [...s.pend, { ...a.c, id: id() }] } : s;
    case 'cadOk': {
      const c = s.pend.find((x) => x.id === a.id);
      if (!c || r !== 'gabriel') return s;
      const cat = !!c.dia;
      const first = c.nome.split(' ')[0];
      return {
        ...s, seq: s.seq + 1, pend: s.pend.filter((x) => x !== c),
        pessoas: [...s.pessoas, { id: 'p' + id(), nome: c.nome, perfis: [cat ? 'Catecúmeno' : 'Membro'], contato: c.contato, local: c.local, ativo: true }],
        cats: cat ? [...s.cats, { id: 'c' + id(), nome: c.nome, dia: c.dia as 's' | 'd', etapa: 'Triagem pendente', entrada: '' }] : s.cats,
        dv: c.dv.trim() ? [{ id: 'd' + id(), who: first, asker: 'catec', q: c.dv.trim(), st: 'wait', vis: 'priv', m: [{ f: 'a', t: c.dv.trim() }], dr: null }, ...s.dv] : s.dv,
      };
    }
    case 'cadNo': return r === 'gabriel' ? { ...s, pend: s.pend.filter((x) => x.id !== a.id) } : s;
    case 'pessoaAtivo': return r === 'gabriel' ? { ...s, pessoas: s.pessoas.map((p) => (p.id === a.id ? { ...p, ativo: !p.ativo } : p)) } : s;
    case 'finAdd': {
      if (r !== 'gabriel' || !a.n.trim()) return s;
      const f: Fin = { id: id(), n: a.n.trim(), v: a.v || 0, u: a.u, pr: a.k === 'pc' ? Math.max(1, Math.min(10, a.pr || 5)) : undefined };
      return { ...s, seq: s.seq + 1, [a.k]: [...s[a.k], f] };
    }
    case 'finDel': return r === 'gabriel' ? { ...s, [a.k]: s[a.k].filter((f) => f.id !== a.id) } : s;
    case 'pcDem': {
      const p = s.pc.find((x) => x.id === a.id);
      if (!p || p.dm || !isGestao(r)) return s;
      const nid = id();
      return {
        ...s, seq: s.seq + 1, pc: s.pc.map((x) => (x === p ? { ...x, dm: nid } : x)),
        rd: [...s.rd, { id: nid, n: p.n, who: nameOf(r), by: r, d: a.d, s: 'analise', rec: false, ap: false, q: [], why: 'Item das prioridades de compra', ctx: '' }],
      };
    }
    case 'song': return { ...s, song: (s.song + a.d + SONGS.length) % SONGS.length };
    case 'songSet': return { ...s, song: Math.max(0, Math.min(SONGS.length - 1, a.i)) };
    case 'size': return { ...s, size: Math.max(18, Math.min(40, s.size + a.d)) };
  }
}

/* ───────── Tarefas derivadas: cada pendência vira tarefa de quem responde por ela ───────── */
export interface Todo { k: string; t: string; m: string; go: string; b: string }
export function todos(s: State, r: RoleId): Todo[] {
  const out: Todo[] = [];
  const g = r === 'gabriel';
  for (const d of s.rd) {
    const go = `recursos/demandas/${d.id}`;
    const mine = d.by === r;
    if (g && d.s === 'analise') out.push({ k: 'an' + d.id, t: 'Analisar a demanda', m: d.n, go, b: 'Analisar' });
    if ((r === 'orc' || g) && d.s === 'orc' && !d.rec) out.push({ k: 'oa' + d.id, t: 'Aceitar ou recusar o orçamento', m: d.n, go: `recursos/cotacoes/${d.id}`, b: 'Abrir' });
    if ((r === 'orc' || g) && d.s === 'cot') out.push({ k: 'oc' + d.id, t: 'Registrar os orçamentos', m: d.n, go: `recursos/cotacoes/${d.id}`, b: 'Abrir' });
    if (g && d.s === 'aval') out.push({ k: 'av' + d.id, t: 'Avaliar os orçamentos', m: d.n, go: `recursos/cotacoes/${d.id}`, b: 'Avaliar' });
    if (g && d.s === 'bencao') out.push({ k: 'be' + d.id, t: 'Registrar a bênção do padre', m: d.n, go, b: 'Registrar' });
    if (mine && d.s === 'pix') out.push({ k: 'px' + d.id, t: 'Enviar os dados de pagamento', m: d.n, go, b: 'Enviar' });
    if (g && d.s === 'pagar') out.push({ k: 'pg' + d.id, t: 'Registrar o pagamento', m: d.n, go, b: 'Registrar' });
    if (mine && d.s === 'caminho' && !d.nota) out.push({ k: 'nt' + d.id, t: 'Enviar a nota', m: d.n, go, b: 'Enviar' });
    if (g && d.s === 'caminho') out.push({ k: 'rc' + d.id, t: 'Registrar o recebimento', m: d.n, go, b: 'Registrar' });
  }
  if (g) s.pl.forEach((n, i) => out.push({ k: 'pl' + i + n, t: 'Lançar na planilha de fluxo de caixa', m: n, go: 'tarefas/lista', b: 'Ver' }));
  for (const d of s.dv) {
    const go = `catequese/duvidas/${d.id}`;
    if (isCatequista(r) && d.st === 'wait') out.push({ k: 'dw' + d.id, t: `Responder a dúvida de ${d.who}`, m: d.q, go, b: 'Responder' });
    if (d.dr && d.st === 'rev' && r === outroCatequista(d.dr.by)) out.push({ k: 'dr' + d.id, t: `Validar a resposta de ${nameOf(d.dr.by)}`, m: d.q, go, b: 'Validar' });
    if (d.dr && d.st === 'chg' && r === d.dr.by) out.push({ k: 'dc' + d.id, t: `Avaliar as alterações de ${nameOf(outroCatequista(d.dr.by))}`, m: d.q, go, b: 'Avaliar' });
    if (d.asker === r && d.vis === 'ask') out.push({ k: 'dp' + d.id, t: 'Permitir que sua resposta fique pública?', m: d.q, go, b: 'Decidir' });
  }
  if (g) s.pend.forEach((c) => out.push({ k: 'cd' + c.id, t: 'Analisar novo cadastro', m: c.nome, go: 'pessoas/cadastro', b: 'Abrir' }));
  s.tk.filter((t) => t.to === r && !t.done).forEach((t) => out.push({ k: t.id, t: t.t, m: t.pz ? `Prazo ${t.pz.slice(8, 10)}/${t.pz.slice(5, 7)}` : 'Tarefa da equipe', go: 'tarefas/lista', b: 'Ver' }));
  return out;
}

/** Dúvidas que o perfil enxerga em "Minhas" (ou todas, para os catequistas e o padre). */
export const duvidasDe = (s: State, r: RoleId) => (isGestao(r) ? s.dv : s.dv.filter((d) => d.asker === r));
export const publicas = (s: State) => s.dv.filter((d) => d.vis === 'pub');
export const demandasDe = (s: State, r: RoleId) => s.rd.filter((d) => veDemanda(d, r));
/** A gestão vê o material de todas as aulas; os demais, só das aulas em que estiveram. */
export const podeVerMaterial = (s: State, r: RoleId, tema: string) => isGestao(r) || !!s.pres[r]?.[tema];

export function load(raw: string | null): State {
  if (!raw) return seed();
  try {
    const p = JSON.parse(raw) as State;
    if (p && p.v === STATE_V && Array.isArray(p.dv) && Array.isArray(p.rd)) return { ...seed(), ...p };
  } catch { /* estado inválido: volta ao exemplo */ }
  return seed();
}
