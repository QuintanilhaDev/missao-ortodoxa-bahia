'use client';
import { useState } from 'react';
import { ENDERECO, isGestao, nameOf, roleOf, ROLES, RSVP, SONG_TEXT, SONGS, type RoleId } from '@/lib/model';
import { abstinencia, dateOf, dlab, dlong, eventos, festas, meetAberto, sessaoOf, TY, type Evento, type EvTy } from '@/lib/agenda';
import { itensDe, todos } from '@/lib/store';
import { dispatch, nav, toast, useApp } from './ctx';
import { Btn, Card, Chip, Empty, Field, Hero, Hint, Lbl, Sec, Seg } from './ui';

const ddmm = (now: number) => { const d = dateOf(now); return `${d.slice(8, 10)}/${d.slice(5, 7)}`; };
const vis = (e: Evento, r: RoleId) => e.ty !== 'coro' || r === 'coro' || isGestao(r);
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* ═════════ Início ═════════ */
export function Inicio() {
  const { s, role, now } = useApp();
  const td = todos(s, role);
  const hoje = dateOf(now);
  const ev = eventos(now).filter((e) => e.ini >= now - 2 * 3600_000 && vis(e, role)).slice(0, 4);
  const festa = festas(now, 30)[0];
  const h = new Date(now - 3 * 3600_000).getUTCHours();
  return (
    <>
      <div className="hello">
        <Lbl>{dlong(hoje)}</Lbl>
        <h2>{h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, {nameOf(role)}</h2>
        <p>{roleOf(role).d}</p>
      </div>
      {td[0]
        ? <Hero tag={td.length > 1 ? `Sua vez · ${td.length} pendências` : 'Sua vez'} t={td[0].t} onClick={() => nav(td[0].go)}><span className="hero-l">{td[0].m}</span><span className="hero-go">{td[0].b} ›</span></Hero>
        : <div className="card calm"><b>Tudo em dia</b><span className="muted">Nada espera por você agora.</span></div>}
      <div className="grid2">
        <Card onClick={() => nav('cronograma/liturgico')} cls="tile">
          <Lbl>Hoje na Igreja</Lbl>
          <b>{abstinencia(hoje)}</b>
          {festa && <span className="muted">{festa.date === hoje ? 'Hoje' : dlab(festa.date)}: {festa.n}</span>}
        </Card>
        <Card onClick={() => nav('catequese/duvidas')} cls="tile">
          <Lbl>Catequese</Lbl>
          <b>Tem uma dúvida?</b>
          <span className="muted">Pergunte aos catequistas</span>
        </Card>
      </div>
      <Sec>Próximos</Sec>
      {ev.map((e) => (
        <Card key={e.id} onClick={() => nav(e.ty === 'cat' ? 'catequese/agenda' : e.ty === 'agape' ? 'agapes/agenda' : 'cronograma/eventos')} cls="ev">
          <span className={'ev-d ' + e.ty}><b>{e.date.slice(8, 10)}</b>{dlab(e.date).slice(0, 3)}</span>
          <span className="grow"><Lbl>{TY[e.ty]} · {e.t}</Lbl><b>{e.n}</b><span className="muted">{e.sub ?? e.w}</span></span>
        </Card>
      ))}
    </>
  );
}

/* ═════════ Cronograma ═════════ */
export function Eventos() {
  const { s, role, now } = useApp();
  const [fil, setFil] = useState<EvTy | ''>('');
  const hoje = dateOf(now);
  const ev = eventos(now).filter((e) => vis(e, role) && e.date >= hoje && (!fil || e.ty === fil));
  const mine = s.rsvp[role] ?? {};
  return (
    <>
      <div className="fchips" role="group" aria-label="Filtrar por tipo">
        <button type="button" className={'fc' + (!fil ? ' on' : '')} aria-pressed={!fil} onClick={() => setFil('')}>Todos</button>
        {(Object.keys(TY) as EvTy[]).filter((k) => k !== 'coro' || role === 'coro' || isGestao(role)).map((k) => (
          <button key={k} type="button" className={'fc' + (fil === k ? ' on' : '')} aria-pressed={fil === k} onClick={() => setFil(fil === k ? '' : k)}>{TY[k]}</button>
        ))}
      </div>
      {ev.length === 0 && <Empty>Nenhum evento neste filtro.</Empty>}
      {ev.map((e, i) => {
        const head = i === 0 || ev[i - 1].date !== e.date ? <h3 className="day">{dlong(e.date)}{e.date === hoje && <Chip k="hi">hoje</Chip>}</h3> : null;
        const x = e.sessao ? sessaoOf(e.sessao) : undefined;
        return (
          <div key={e.id}>
            {head}
            <div className={'card evc ' + e.ty} data-ev={e.id}>
              <Lbl>{TY[e.ty]} · {e.t}</Lbl>
              <b>{e.n}</b>
              <span className="muted">{e.sub ? e.sub + ' · ' : ''}{e.w}</span>
              {e.ty === 'cat'
                ? <div className="acts">{x && meetAberto(x, now) ? <Btn k="pri sm" href={x.link} ext>Entrar na reunião</Btn> : null}<Btn k="sm" onClick={() => nav('catequese/agenda')}>Ver na agenda da catequese</Btn></div>
                : (
                  <div className="rsvp" role="group" aria-label={`Sua presença em ${e.n}`}>
                    {RSVP.map(([k, n]) => <button key={k} type="button" className={mine[e.id] === k ? 'on ' + k : ''} aria-pressed={mine[e.id] === k} onClick={() => dispatch({ type: 'rsvp', ev: e.id, x: k })}>{n}</button>)}
                  </div>
                )}
            </div>
          </div>
        );
      })}
      <Hint>Sua resposta ajuda a preparar a Liturgia e o ágape. Toque de novo para desmarcar.</Hint>
    </>
  );
}
export function Liturgico() {
  const { now } = useApp();
  const hoje = dateOf(now);
  const fs = festas(now);
  return (
    <>
      <Hero tag="Hoje" t={fs[0]?.date === hoje ? fs[0].n : dlong(hoje)}><span className="hero-l">{abstinencia(hoje)}</span></Hero>
      <Sec>Próximas festas</Sec>
      {fs.filter((f) => f.date !== hoje).map((f) => (
        <div key={f.date + f.n} className={'card ev' + (f.g ? ' great' : '')}>
          <span className="ev-d lit"><b>{f.date.slice(8, 10)}</b>{f.date.slice(5, 7)}/{f.date.slice(2, 4)}</span>
          <span className="grow"><Lbl>{dlab(f.date)}{f.g ? ' · Grande festa' : ''}</Lbl><b>{f.n}</b><span className="muted">{abstinencia(f.date)}</span></span>
        </div>
      ))}
      <Hint>Resumo do calendário novo, com as grandes festas e a regra geral de jejum. Em caso de dúvida sobre o jejum, converse com o padre.</Hint>
    </>
  );
}

/* ═════════ Ágapes ═════════ */
export function Agapes({ id }: { id: string }) {
  const { s, role, now } = useApp();
  const [form, setForm] = useState(false);
  const [n, setN] = useState('');
  const [cx, setCx] = useState(false);
  const hoje = dateOf(now);
  const list = eventos(now).filter((e) => e.ty === 'agape' && e.date >= hoje);
  const adm = isGestao(role);
  const CU: [typeof s.custeio, string][] = [['caixa', 'Caixa paga'], ['cada', 'Cada um leva'], ['misto', 'Misto']];
  const cl = CU.find((c) => c[0] === s.custeio)![1];
  const e = list.find((x) => x.id === id) ?? list[0];
  if (!e) return <Empty>Nenhum ágape marcado.</Empty>;
  const its = itensDe(s, e.id);
  return (
    <>
      <div className="fchips" role="group" aria-label="Escolher o ágape">
        {list.slice(0, 4).map((x) => <button key={x.id} type="button" className={'fc' + (x.id === e.id ? ' on' : '')} aria-pressed={x.id === e.id} onClick={() => nav('agapes/agenda/' + x.id)}>{dlab(x.date)}</button>)}
      </div>
      <div className="card">
        <Lbl>{dlong(e.date)}</Lbl>
        <h2 className="h2">Ágape após a Divina Liturgia</h2>
        <span className="muted">{ENDERECO}</span>
        {adm
          ? <Seg label="Custeio" v={s.custeio} on={(x) => dispatch({ type: 'custeio', x })} opts={CU} />
          : <Chip>Custeio: {cl}</Chip>}
      </div>
      <Sec>O que levar</Sec>
      {its.map((z) => {
        const mine = z.rb === role;
        return (
          <div key={z.id} className="card item">
            <span className="grow">
              <Lbl>{z.fx ? 'Fixo' : z.cx ? 'Pago pelo caixa' : 'Item'}</Lbl>
              <b>{z.n}</b>
              {z.r ? <Chip k={mine ? 'hi' : ''}>Responsável: {mine ? 'você' : z.r}</Chip> : !z.cx && <Chip>Sem responsável</Chip>}
            </span>
            {mine && !z.fx && <Btn k="sm" onClick={() => dispatch({ type: 'idrop', ag: e.id, id: z.id })}>Desistir</Btn>}
            {!z.r && !z.cx && <Btn k="sm pri" onClick={() => { dispatch({ type: 'itake', ag: e.id, id: z.id }); toast('Você leva: ' + z.n); }}>Eu levo</Btn>}
          </div>
        );
      })}
      {adm && (form ? (
        <div className="card form">
          <Field l="Novo item"><input value={n} onChange={(ev) => setN(ev.target.value)} placeholder="Ex.: Água" /></Field>
          <Seg label="Quem paga" v={cx ? 'cx' : 'al'} on={(x) => setCx(x === 'cx')} opts={[['al', 'Alguém leva'], ['cx', 'Pago pelo caixa']]} />
          <div className="acts"><Btn k="pri" disabled={!n.trim()} onClick={() => { dispatch({ type: 'iadd', ag: e.id, n, cx }); setN(''); setForm(false); }}>Salvar</Btn><Btn onClick={() => setForm(false)}>Cancelar</Btn></div>
        </div>
      ) : <Btn onClick={() => setForm(true)}>+ Item</Btn>)}
      <Hint>{adm ? 'Item pago pelo caixa gera uma tarefa para Gabriel lançar na planilha.' : 'Toque em “Eu levo” para assumir um item. Você pode desistir antes do ágape.'}</Hint>
    </>
  );
}

/* ═════════ Coro ═════════ */
export function Repertorio() {
  const { s } = useApp();
  return (
    <>
      {SONGS.map((n, i) => (
        <Card key={n} onClick={() => { dispatch({ type: 'songSet', i }); nav('coro/leitura'); }} cls={'aula' + (i === s.song ? ' turn' : '')}>
          <span className="num">{String(i + 1).padStart(2, '0')}</span>
          <span className="grow"><b>{n}</b><span className="muted">Divina Liturgia</span></span>
        </Card>
      ))}
      <Hint>Toque num hino para abrir no modo leitura, na ordem da Liturgia.</Hint>
    </>
  );
}
export function Leitura() {
  const { s } = useApp();
  const n = SONGS[s.song];
  return (
    <div className="reader">
      <div className="reader-top">
        <Btn k="sm" onClick={() => dispatch({ type: 'song', d: -1 })} label="Hino anterior">‹ Anterior</Btn>
        <div><b>{n}</b><span>{s.song + 1} de {SONGS.length} na Liturgia</span></div>
        <Btn k="sm" onClick={() => dispatch({ type: 'song', d: 1 })} label="Próximo hino">Próximo ›</Btn>
      </div>
      <div className="reader-text" style={{ fontSize: s.size }}>{SONG_TEXT[n] ?? <span className="muted">A letra deste hino ainda não foi cadastrada pelo coro.</span>}</div>
      <div className="acts center">
        <Btn k="sm" onClick={() => dispatch({ type: 'size', d: -2 })} label="Diminuir fonte">A−</Btn>
        <Btn k="sm" onClick={() => dispatch({ type: 'size', d: 2 })} label="Aumentar fonte">A+</Btn>
      </div>
    </div>
  );
}

/* ═════════ Tarefas ═════════ */
export function Tarefas() {
  const { s, role } = useApp();
  const [form, setForm] = useState(false);
  const [t, setT] = useState('');
  const [to, setTo] = useState<RoleId>('membro');
  const [pz, setPz] = useState('');
  const td = todos(s, role);
  const adm = isGestao(role);
  return (
    <>
      {adm && (form ? (
        <div className="card form">
          <b>Nova tarefa</b>
          <Field l="O que fazer"><input value={t} onChange={(e) => setT(e.target.value)} /></Field>
          <Field l="Para quem"><select value={to} onChange={(e) => setTo(e.target.value as RoleId)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.n}</option>)}</select></Field>
          <Field l="Prazo"><input type="date" value={pz} onChange={(e) => setPz(e.target.value)} /></Field>
          <div className="acts"><Btn k="pri" disabled={!t.trim()} onClick={() => { dispatch({ type: 'tkAdd', t, to, pz }); setT(''); setPz(''); setForm(false); }}>Salvar</Btn><Btn onClick={() => setForm(false)}>Cancelar</Btn></div>
        </div>
      ) : <Btn k="pri" onClick={() => setForm(true)}>+ Nova tarefa</Btn>)}
      <Sec n={td.length}>Para fazer</Sec>
      {td.length === 0 && <Empty>Nenhuma tarefa para você.</Empty>}
      {td.map((x, i) => {
        const pl = x.k.startsWith('pl');
        const manual = s.tk.find((k) => k.id === x.k);
        const body = (<><Lbl>{x.m}</Lbl><b>{x.t}</b></>);
        if (pl || manual) {
          return (
            <div key={x.k} className={'card item' + (i === 0 ? ' turn' : '')}>
              <span className="grow">{body}</span>
              <Btn k="sm pri" onClick={() => (pl ? dispatch({ type: 'plDone', i: s.pl.indexOf(x.m) }) : dispatch({ type: 'tkDone', id: x.k }))}>{pl ? 'Lançado' : 'Concluir'}</Btn>
            </div>
          );
        }
        return <Card key={x.k} onClick={() => nav(x.go)} cls={i === 0 ? 'turn' : ''}>{body}<span className="go">{x.b} ›</span></Card>;
      })}
      {adm && (
        <>
          <Sec>Da equipe</Sec>
          {ROLES.filter((r) => r.id !== role).flatMap((r) => todos(s, r.id).map((x) => (
            <div key={r.id + x.k} className="card"><Lbl>{r.who === r.n ? r.n : `${r.who} · ${r.n}`}</Lbl><b>{x.t}</b><span className="muted">{x.m}</span></div>
          )))}
        </>
      )}
      <Hint>{adm ? 'Cada pessoa vê só as tarefas dela. Padre, Gabriel e Dionísio veem as da equipe.' : 'As tarefas aparecem aqui conforme o sistema pede algo de você.'}</Hint>
    </>
  );
}

/* ═════════ Pessoas ═════════ */
export function Pessoas() {
  const { s, role } = useApp();
  return (
    <>
      {s.pessoas.map((p) => (
        <div key={p.id} className="card item">
          <span className="avatar" aria-hidden="true">{p.nome[0]}</span>
          <span className="grow"><b>{p.nome}</b><span className="muted">{p.local} · {p.contato}</span><span className="chips">{p.perfis.map((x) => <Chip key={x}>{x}</Chip>)}{!p.ativo && <Chip k="warn">Acesso desativado</Chip>}</span></span>
          {role === 'gabriel' && <Btn k="sm" onClick={() => dispatch({ type: 'pessoaAtivo', id: p.id })}>{p.ativo ? 'Desativar' : 'Reativar'}</Btn>}
        </div>
      ))}
      <Hint>Dados fictícios de demonstração. Só Gabriel altera os acessos.</Hint>
    </>
  );
}
export function Cadastros() {
  const { s, role } = useApp();
  const vazio = { nome: '', email: '', contato: '', local: '', obj: '', dia: '' as '' | 's' | 'd', dv: '' };
  const [form, setForm] = useState(false);
  const [f, setF] = useState(vazio);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      {form ? (
        <div className="card form">
          <b>Formulário de cadastro</b>
          <Field l="Nome"><input value={f.nome} onChange={set('nome')} autoComplete="name" /></Field>
          <Field l="E-mail"><input value={f.email} onChange={set('email')} type="email" autoComplete="email" /></Field>
          <Field l="Telefone"><input value={f.contato} onChange={set('contato')} inputMode="tel" /></Field>
          <Field l="Cidade"><input value={f.local} onChange={set('local')} /></Field>
          <Field l="O que você procura"><input value={f.obj} onChange={set('obj')} /></Field>
          <Field l="Catequese"><select value={f.dia} onChange={set('dia')}><option value="">Não vou fazer catequese agora</option><option value="s">Sábado 14h · com Gabriel</option><option value="d">Domingo 18h · com Dionísio</option></select></Field>
          <Field l="Alguma dúvida para os catequistas?"><textarea value={f.dv} onChange={set('dv')} rows={2} /></Field>
          <div className="acts"><Btn k="pri" disabled={!f.nome.trim()} onClick={() => { dispatch({ type: 'cadastro', c: f }); setF(vazio); setForm(false); toast('Cadastro enviado'); }}>Enviar cadastro</Btn><Btn onClick={() => setForm(false)}>Cancelar</Btn></div>
        </div>
      ) : <Btn onClick={() => setForm(true)}>Abrir o formulário de cadastro</Btn>}
      <Sec n={s.pend.length}>Aguardando aprovação</Sec>
      {s.pend.length === 0 && <Empty>Nenhum cadastro pendente.</Empty>}
      {s.pend.map((c) => (
        <div key={c.id} className="card">
          <Lbl>{c.dia ? `Catecúmeno · ${c.dia === 's' ? 'sábado 14h' : 'domingo 18h'}` : 'Membro'}</Lbl>
          <b>{c.nome}</b>
          <span className="muted">{[c.local, c.contato, c.email].filter(Boolean).join(' · ')}</span>
          {c.obj && <span className="muted">Procura: {c.obj}</span>}
          {c.dv && <span className="muted">Dúvida: {c.dv}</span>}
          {role === 'gabriel'
            ? <div className="acts"><Btn k="pri sm" onClick={() => { dispatch({ type: 'cadOk', id: c.id }); toast('Cadastro aprovado'); }}>Aprovar</Btn><Btn k="sm" onClick={() => dispatch({ type: 'cadNo', id: c.id })}>Recusar</Btn></div>
            : <span className="muted small">Gabriel aprova os cadastros.</span>}
        </div>
      ))}
      <Hint>Ao aprovar um catecúmeno, ele entra na turma escolhida e a dúvida do formulário vai para os catequistas.</Hint>
    </>
  );
}

/* ═════════ Finanças ═════════ */
export function Financas({ k }: { k: 'cf' | 'pc' }) {
  const { s, role, now } = useApp();
  const [form, setForm] = useState(false);
  const [n, setN] = useState('');
  const [v, setV] = useState('');
  const [pr, setPr] = useState('5');
  const g = role === 'gabriel';
  const list = k === 'pc' ? [...s.pc].sort((a, b) => (b.pr ?? 0) - (a.pr ?? 0)) : s.cf;
  return (
    <>
      {k === 'cf' && <Hero tag="Custos fixos" t={brl(s.cf.reduce((a, b) => a + b.v, 0)) + ' por mês'}><span className="hero-l">Soma do que a missão paga todo mês.</span></Hero>}
      {list.map((f) => (
        <div key={f.id} className="card item">
          <span className="grow">
            <Lbl>{k === 'pc' ? `Prioridade ${f.pr}` : 'Mensal'}</Lbl>
            <b>{f.n}</b>
            <span className="price">{brl(f.v)}</span>
            {f.dm && <Chip k="ok">Demanda criada</Chip>}
          </span>
          {k === 'pc' && !f.dm && <Btn k="sm" onClick={() => { dispatch({ type: 'pcDem', id: f.id, d: ddmm(now) }); toast('Demanda criada em Recursos'); }}>Gerar demanda</Btn>}
          {g && <Btn k="sm ghost" onClick={() => dispatch({ type: 'finDel', k, id: f.id })} label={`Remover ${f.n}`}>Remover</Btn>}
        </div>
      ))}
      {g && (form ? (
        <div className="card form">
          <Field l="Nome"><input value={n} onChange={(e) => setN(e.target.value)} /></Field>
          <Field l="Valor (R$)"><input value={v} onChange={(e) => setV(e.target.value)} inputMode="decimal" /></Field>
          {k === 'pc' && <Field l="Prioridade (1 a 10)"><input value={pr} onChange={(e) => setPr(e.target.value)} inputMode="numeric" /></Field>}
          <div className="acts"><Btn k="pri" disabled={!n.trim()} onClick={() => { dispatch({ type: 'finAdd', k, n, v: parseFloat(v.replace(',', '.')) || 0, u: 'mês', pr: parseInt(pr, 10) }); setN(''); setV(''); setForm(false); }}>Salvar</Btn><Btn onClick={() => setForm(false)}>Cancelar</Btn></div>
        </div>
      ) : <Btn onClick={() => setForm(true)}>+ Adicionar</Btn>)}
      <Hint>{k === 'pc' ? 'Uma prioridade vira demanda em Recursos e segue o fluxo normal até a bênção.' : 'Valores fictícios de demonstração. Os lançamentos reais continuam na planilha de fluxo de caixa.'}</Hint>
    </>
  );
}
