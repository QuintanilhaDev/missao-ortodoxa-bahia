'use client';

import type { ReactNode } from 'react';
import { DEMAND_STEPS, LEVEL_LABEL, SONGS, SONG_TEXT, cleanFunc, isManager, isSuggestion, levelOf, moduleById, type Aba, type Level, type RoleId } from '@/lib/data';
import { MAX_SIZE, MIN_SIZE, RSVP_LABEL, agapeCount, demandStatus, pendingFor, rsvpCounts, stepState, tasksFor, type Action, type DemoState, type Rsvp } from '@/lib/store';

interface P { aba: Aba; level: Level; role: RoleId; s: DemoState; d: (a: Action) => void; goto?: (dest: string) => void }

const Card = ({ t, children, className = '' }: { t?: string; children: ReactNode; className?: string }) => (
  <div className={`card ${className}`}>
    {t ? <div className="card-t">{t}</div> : null}
    {children}
  </div>
);
const Bar = ({ w, strong }: { w: number; strong?: boolean }) => <span className={`bar${strong ? ' strong' : ''}`} style={{ width: `${w}%` }} aria-hidden="true" />;
const Ok = ({ children, big }: { children: ReactNode; big?: boolean }) => <div className={`ok${big ? ' big' : ''}`}>{children}</div>;

const HELLO: Partial<Record<RoleId, string>> = { padre: 'A bênção, padre', admin: 'Olá, Administrador', catequista: 'Olá, Catequista' };

function Painel({ role, s, goto }: P) {
  const lit = s.rsvp.lit;
  const tasks = tasksFor(role, s);
  const pend = pendingFor(role, s);
  const seesTasks = levelOf(moduleById('tarefas').abas[0], role) !== 'N';
  return (
    <>
      <div className="hello">{HELLO[role] ?? 'Olá'}</div>
      <Card t="Próximo evento">
        <b>Divina Liturgia</b>
        <div className="meta">dom 01/11 · 9h · [local]</div>
        {lit ? <Ok>Sua resposta: {RSVP_LABEL[lit]}</Ok> : (
          <button className="btn sm" type="button" onClick={() => goto?.('cronograma')}>Confirmar presença</button>
        )}
      </Card>
      {seesTasks ? (
        <Card t="Minhas tarefas">
          {tasks.length ? tasks.slice(0, 2).map((x) => <div key={x}>{x}</div>) : <div className="meta">Nenhuma tarefa</div>}
        </Card>
      ) : null}
      {role === 'membro' ? <Card t="Minhas demandas"><div>Turíbulo novo · {demandStatus(s)}</div></Card> : null}
      {pend.length ? <Card t="Pendências">{pend.map((x) => <div key={x}>{x}</div>)}</Card> : null}
    </>
  );
}

function Turmas({ level }: P) {
  if (level === 'E') {
    return (
      <>
        <Card t="Sábado às 14h"><b>12 pessoas</b><div className="meta">2 convites aguardando aceite</div><div className="hint">Convite do Meet enviado sozinho ao liberar o acesso.</div></Card>
        <Card t="Domingo às 18h"><b>9 pessoas</b><div className="meta">todos os convites aceitos</div></Card>
      </>
    );
  }
  return (
    <>
      <Card t="Sua turma">
        <b>Sábado às 14h</b>
        <div className="meta">Próxima aula: sáb 31/10 · 14h</div>
        <button className="btn primary wide" type="button" disabled title="Demonstração: a chamada real abre no Google Meet">Entrar na chamada</button>
      </Card>
      <div className="hint">O link da chamada fica aqui no app.</div>
    </>
  );
}

function Duvidas({ level }: P) {
  if (level === 'E') {
    return (
      <>
        <Card t="Ana"><b>Como funciona a confissão?</b><div className="meta">Respondida por mensagem no WhatsApp · leituras enviadas</div></Card>
        <Card t="Pedro"><b>Por que o jejum antes da comunhão?</b><div className="meta">Aberta · leituras em revisão</div><div className="hint">Um propõe, o outro revisa, e só um finaliza o envio.</div></Card>
        <Card t="Lucas"><b>O que significa Theotokos?</b><div className="meta">Aberta · chamada agendada para sex 30/10</div></Card>
      </>
    );
  }
  return (
    <>
      <Card t="Minha dúvida"><b>Como funciona a confissão?</b><div className="meta">Respondida por mensagem no WhatsApp</div><div className="sec">Leituras recomendadas</div><Bar w={70} /><Bar w={55} /></Card>
      <Card t="Minha dúvida"><b>Por que o jejum antes da comunhão?</b><div className="meta">Aberta · leituras em preparação</div></Card>
    </>
  );
}

function Presenca({ level, s, d }: P) {
  if (level === 'E') {
    const ppl: [string, boolean][] = [['Ana', true], ['Pedro', true], ['Lucas', true], ['Irene', false], ['Marcos', true], ['Clara', false]];
    return (
      <>
        <Card t="Aula de hoje · turma sábado 14h"><b>A Divina Liturgia</b><div className="meta">Link válido até 16h00</div></Card>
        <div className="sec">Presenças · {ppl.filter((p) => p[1]).length} de {ppl.length}</div>
        <div className="rows">
          {ppl.map(([n, ok]) => (
            <div className="row" key={n}><span>{n}</span><span className={`pill${ok ? ' on' : ''}`}>{ok ? 'presente' : 'sem registro'}</span></div>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <Card t="Aula de hoje · turma sábado 14h">
        <b>A Divina Liturgia</b>
        <div className="meta">Link aberto pela chamada · válido até 16h00</div>
        {s.present ? <Ok big>Presença registrada às 14h12</Ok> : (
          <button className="btn primary wide" type="button" onClick={() => d({ type: 'present' })}>Estou presente</button>
        )}
      </Card>
      <div className="hint">Você chegou aqui pelo link do chat da chamada. O login já identifica você.</div>
    </>
  );
}

function DemandCard({ adm, role, s, d }: { adm: boolean; role: RoleId; s: DemoState; d: (a: Action) => void }) {
  return (
    <Card>
      <b>Turíbulo novo</b>
      <div className="meta">{adm ? 'de Ana (membro) · ' : ''}pedido em 20/10</div>
      <ol className="tl">
        {DEMAND_STEPS.map((st, i) => (
          <li key={st} className={stepState(s, i)}><span aria-hidden="true" />{st}</li>
        ))}
      </ol>
      {s.denied ? (
        <>
          <div className="hint">Bênção negada. Demanda encerrada, com justificativa.</div>
          {!adm ? (s.appeal ? <Ok>Apelação enviada ao Administrador</Ok> : <button className="btn sm" type="button" onClick={() => d({ type: 'appeal' })}>Apelar</button>) : null}
        </>
      ) : s.dem === 5 ? (
        role === 'admin' ? (
          <>
            <div className="hint">O Administrador consulta o Padre pessoalmente e registra:</div>
            <div className="btn-row">
              <button className="btn sm primary" type="button" onClick={() => d({ type: 'bless' })}>Bênção concedida</button>
              <button className="btn sm" type="button" onClick={() => d({ type: 'deny' })}>Bênção negada</button>
            </div>
          </>
        ) : <div className="hint">Aguardando o Administrador registrar a bênção do Padre.</div>
      ) : s.dem === 6 ? (
        role === 'admin' ? (
          <>
            <button className="btn sm primary" type="button" onClick={() => d({ type: 'pay' })}>Registrar pagamento</button>
            <div className="hint">Cria uma tarefa para lançar na planilha de fluxo de caixa.</div>
          </>
        ) : <div className="hint">Aguardando pagamento.</div>
      ) : s.dem === 7 ? (
        adm ? <div className="hint">A caminho. Quem pediu confirma a chegada.</div> : (
          <>
            <button className="btn sm primary" type="button" onClick={() => d({ type: 'receive' })}>Confirmar recebimento</button>
            <div className="hint">Quem pediu garante que o recurso chegue à missão.</div>
          </>
        )
      ) : <Ok>Recebida na missão</Ok>}
      <button className="link" type="button" onClick={() => d({ type: 'resetDemand' })}>Reiniciar exemplo</button>
    </Card>
  );
}

function Demandas({ level, role, s, d }: P) {
  if (level === 'E') {
    return (
      <>
        <div className="sec">Para analisar</div>
        <Card>
          <b>Livros para a biblioteca da catequese</b>
          <div className="meta">de João · 23/10</div>
          {s.books ? <Ok>{s.books === 'ok' ? 'Aprovada para orçamento' : 'Negada, com a bênção do Padre e justificativa'}</Ok> : role === 'admin' ? (
            <>
              <div className="btn-row">
                <button className="btn sm primary" type="button" onClick={() => d({ type: 'books', value: 'ok' })}>Aprovar para orçamento</button>
                <button className="btn sm" type="button" onClick={() => d({ type: 'books', value: 'no' })}>Negar</button>
              </div>
              <div className="hint">Para negar, o Administrador leva o caso ao Padre antes e depois justifica.</div>
            </>
          ) : <div className="hint">Decisão do Administrador.</div>}
        </Card>
        <div className="sec">Em andamento</div>
        <DemandCard adm role={role} s={s} d={d} />
      </>
    );
  }
  return (
    <>
      <button className="btn sm primary" type="button" aria-expanded={s.newDem} onClick={() => d({ type: 'toggleNewDem' })}>{s.newDem ? 'Fechar' : '+ Nova demanda'}</button>
      {s.newDem ? (
        <form className="card form" onSubmit={(e) => { e.preventDefault(); d({ type: 'toggleNewDem' }); }}>
          {['Recurso', 'Motivo do pedido', 'Contexto'].map((f, i) => (
            <label key={f} className="fl">{f}<input className="in" name={`nd-${i}`} type="text" placeholder={f.toLowerCase()} autoComplete="off" /></label>
          ))}
          <button className="btn sm primary" type="submit">Enviar</button>
          <div className="hint">Demonstração: nada é enviado nem guardado.</div>
        </form>
      ) : null}
      {role === 'membro' ? (<><div className="sec">Minhas demandas</div><DemandCard adm={false} role={role} s={s} d={d} /></>) : <div className="card empty">Você ainda não fez demandas.</div>}
    </>
  );
}

function Cotacoes({ level, role, s, d }: P) {
  const orc = role === 'orcamentista';
  const quotes: [string, string][] = [['Empresa A', 'menor preço'], ['Empresa B', 'menor prazo'], ['Empresa C', '']];
  const head = orc ? (
    s.accepted ? <Ok>Você aceitou: turíbulo novo</Ok> : s.declined ? <div className="hint">Recusada. A demanda passou para o próximo orçamentista.</div> : (
      <Card t="Demanda para você">
        <b>Turíbulo novo</b>
        <div className="meta">Aprovada pelo Administrador em 21/10</div>
        <div className="btn-row">
          <button className="btn sm primary" type="button" onClick={() => d({ type: 'accept' })}>Aceitar</button>
          <button className="btn sm" type="button" onClick={() => d({ type: 'decline' })}>Recusar</button>
        </div>
      </Card>
    )
  ) : null;
  if (role === 'catecumeno' || role === 'coro') return <div className="card empty">Nenhuma demanda sua com cotações.</div>;
  if (orc && !s.accepted) return head;
  return (
    <>
      {head}
      <div className="sec">{level === 'E' ? 'Comparativo · turíbulo novo' : orc ? 'Minhas cotações' : 'Cotações da sua demanda'}</div>
      {quotes.map(([n, tag]) => (
        <Card key={n}>
          <div className="row-h"><b>{n}</b>{level === 'E' && tag ? <span className="tag">{tag}</span> : null}</div>
          <div className="frow"><span>Valor total</span><Bar w={40} /></div>
          <div className="frow"><span>Prazo de entrega</span><Bar w={30} /></div>
        </Card>
      ))}
    </>
  );
}

function Calendario({ level, s, d }: P) {
  const ev: { id: string; t: string; d: string; c?: [number, number, number] }[] = [
    { id: 'lit', t: 'Divina Liturgia', d: 'dom 01/11 · 9h · [local]', c: [18, 5, 3] },
    { id: 'agape', t: 'Ágape', d: 'dom 01/11 · depois da Liturgia' },
    { id: 'bat', t: 'Batismo', d: 'sáb 07/11 · 10h · [local]', c: [12, 4, 2] },
  ];
  return (
    <>
      {ev.map((e) => {
        const mine = s.rsvp[e.id];
        const counts = e.c ? rsvpCounts(e.c, mine) : null;
        return (
          <Card key={e.id}>
            <b>{e.t}</b>
            <div className="meta">{e.d}</div>
            {counts ? (
              <>
                <div className="rsvp" role="group" aria-label={`Sua presença em ${e.t}`}>
                  {(['p', 'i', 'n'] as Rsvp[]).map((k) => (
                    <button key={k} type="button" className={mine === k ? 'on' : ''} aria-pressed={mine === k} onClick={() => d({ type: 'rsvp', event: e.id, value: k })}>{RSVP_LABEL[k]}</button>
                  ))}
                </div>
                {level === 'E' ? <div className="count">Provável {counts[0]} · Improvável {counts[1]} · Não vai {counts[2]}</div> : null}
              </>
            ) : <div className="hint">Pessoas estimadas pelas confirmações da Liturgia: {agapeCount(s)} prováveis</div>}
          </Card>
        );
      })}
      <div className="hint">Lembretes no app pedem a confirmação nos dias anteriores.</div>
    </>
  );
}

function Aulas({ level }: P) {
  const x: [string, string][] = [['A Santíssima Trindade', 'sáb 17/10'], ['A Divina Liturgia', 'sáb 24/10']];
  return (
    <>
      <div className="hint">{level === 'E' ? 'A gestão vê todas as aulas. Cada pessoa vê só as que participou.' : 'Só as aulas em que sua presença foi registrada.'}</div>
      {x.map(([t, when]) => (
        <Card key={t} t={`Turma sábado 14h · ${when}`}>
          <b>{t}</b>
          <Bar w={85} />
          <div className="chips"><span>Slides</span><span>Fontes</span></div>
        </Card>
      ))}
    </>
  );
}

function Itens({ level, s, d }: P) {
  const rows: [string, string, string, '' | 'suco' | 'pao'][] = [
    ['Prósfora', 'Marta', 'fixo, sempre o primeiro', ''],
    ['Suco (3 L)', s.itens.suco, '', 'suco'],
    ['Pão', s.itens.pao, '', 'pao'],
    ['Frutas', 'João', 'pago pelo caixa', ''],
  ];
  return (
    <>
      <div className="meta">Ágape de dom 01/11 · {agapeCount(s)} pessoas prováveis</div>
      <div className="rows">
        {rows.map(([n, who, extra, key]) => (
          <div className="row" key={n}>
            <div><b>{n}</b><div className="meta">{extra ? `${extra} · ` : ''}{who ? `responsável: ${who}` : 'sem responsável'}</div></div>
            {key && !who && level === 'P' ? <button className="btn sm" type="button" onClick={() => d({ type: 'take', item: key })}>Assumir</button> : null}
          </div>
        ))}
      </div>
      {level === 'E' ? <div className="hint">Item pago pelo caixa gera uma tarefa para o Administrador lançar na planilha.</div> : null}
      {level === 'V' ? <div className="hint">Este perfil só consulta a lista.</div> : null}
    </>
  );
}

function Leitura({ s, d }: P) {
  const song = SONGS[s.song];
  const text = SONG_TEXT[song];
  return (
    <div className="reader">
      <div className="reader-top">
        <button className="btn sm" type="button" onClick={() => d({ type: 'song', delta: -1 })} aria-label="Canto anterior">←</button>
        <div className="reader-t"><b>{song}</b><span>{s.song + 1} de {SONGS.length} na Liturgia</span></div>
        <button className="btn sm" type="button" onClick={() => d({ type: 'song', delta: 1 })} aria-label="Próximo canto">→</button>
      </div>
      <div className="reader-text" style={{ fontSize: s.size }}>
        {text ?? (<><Bar w={92} strong /><Bar w={80} strong /><Bar w={86} strong /><Bar w={48} strong /><span className="meta">Texto do canto: virá do repertório do Coro.</span></>)}
      </div>
      <div className="btn-row">
        <button className="btn sm" type="button" disabled={s.size <= MIN_SIZE} onClick={() => d({ type: 'size', delta: -2 })} aria-label="Diminuir fonte">A−</button>
        <button className="btn sm" type="button" disabled={s.size >= MAX_SIZE} onClick={() => d({ type: 'size', delta: 2 })} aria-label="Aumentar fonte">A+</button>
        <span className="meta">fonte {s.size}px</span>
      </div>
    </div>
  );
}

function Tarefas({ level, role, s, d }: P) {
  const t = tasksFor(role, s);
  const team: [string, string][] = [['Ana', 'Ajudar a montar o ágape de domingo'], ['Marta', 'Ensaiar o Hino Querubínico'], ['João', 'Cotar o turíbulo em 3 empresas']];
  return (
    <>
      {level === 'E' ? <div className="sec">Minhas tarefas</div> : null}
      {t.length ? (
        <div className="rows">
          {t.map((x) => {
            const done = s.done.includes(x);
            return (
              <label className={`row check${done ? ' done' : ''}`} key={x}>
                <input type="checkbox" checked={done} onChange={() => d({ type: 'toggleTask', task: x })} />
                <div><b>{x}</b><div className="meta">prazo: [data] · prioridade: [alta]</div></div>
              </label>
            );
          })}
        </div>
      ) : <div className="card empty">Nenhuma tarefa para você.</div>}
      {level === 'E' && isManager(role) ? (
        <>
          <div className="sec">Tarefas da equipe</div>
          <div className="rows">{team.map(([who, x]) => <div className="row" key={x}><div><b>{x}</b><div className="meta">{who}</div></div></div>)}</div>
        </>
      ) : null}
    </>
  );
}

function Generic({ aba, level }: P) {
  return (
    <>
      {aba.fields ? (
        [0, 1, 2].map((i) => (
          <div className="card ghost" key={i}>
            <Bar w={50 + i * 12} strong />
            {aba.fields!.slice(1, 5).map((f, j) => (
              <div className="frow" key={f}><span>{f}</span><Bar w={30 + ((f.length * 7 + i * 13 + j * 11) % 55)} /></div>
            ))}
          </div>
        ))
      ) : null}
      <div className="sec">O que esta tela faz</div>
      <ul className="funcs">
        {aba.funcs.map((f) => (
          <li key={f}>{cleanFunc(f)}{isSuggestion(f) ? <span className="tag">sugestão</span> : null}</li>
        ))}
      </ul>
      {aba.fields ? (<><div className="sec">Campos</div><div className="chips">{aba.fields.map((f) => <span key={f}>{f}</span>)}</div></>) : null}
      {level === 'E' ? <div className="hint">Este perfil cria e altera os registros desta tela.</div> : null}
    </>
  );
}

const CUSTOM = {
  painel: Painel, turmas: Turmas, duvidas: Duvidas, presenca: Presenca, demandas: Demandas, cotacoes: Cotacoes,
  calendario: Calendario, aulas: Aulas, itens: Itens, leitura: Leitura, tarefas: Tarefas,
} as const;

export function Screen(p: P) {
  const C = p.aba.screen ? CUSTOM[p.aba.screen] : Generic;
  return (
    <div className="screen" data-screen={p.aba.screen ?? 'generic'}>
      <div className="screen-head">
        <p className="screen-desc">{p.aba.desc}</p>
        <span className={`lvl lvl-${p.level}`}>{LEVEL_LABEL[p.level]}</span>
      </div>
      <C {...p} />
      {p.aba.screen ? (
        <details className="more">
          <summary>O que esta tela faz</summary>
          <ul className="funcs">
            {p.aba.funcs.map((f) => <li key={f}>{cleanFunc(f)}{isSuggestion(f) ? <span className="tag">sugestão</span> : null}</li>)}
          </ul>
        </details>
      ) : null}
      {p.aba.note ? <p className="note">{p.aba.note}</p> : null}
    </div>
  );
}
