'use client';
import { useState } from 'react';
import { ANTES_BENCAO, DM_ST, etapa, POS_BENCAO, vePagamento, type Demanda, type Orcamento, type RoleId } from '@/lib/model';
import { dateOf } from '@/lib/agenda';
import { demandasDe } from '@/lib/store';
import { dispatch, nav, toast, useApp } from './ctx';
import { Back, Btn, Card, Chip, Empty, Field, Hero, Hint, Lbl, Sec, Steps } from './ui';

const ddmm = (now: number) => { const d = dateOf(now); return `${d.slice(8, 10)}/${d.slice(5, 7)}`; };

/** A demanda espera uma ação deste perfil? */
export function minhaVez(d: Demanda, r: RoleId) {
  const g = r === 'gabriel';
  const io = r === 'orc' || g;
  return (g && (d.s === 'analise' || d.s === 'aval' || d.s === 'bencao' || d.s === 'pagar' || d.s === 'caminho'))
    || (io && ((d.s === 'orc' && !d.rec) || d.s === 'cot'))
    || (d.by === r && (d.s === 'pix' || (d.s === 'caminho' && !d.nota)));
}
const StChip = ({ d }: { d: Demanda }) => <Chip k={d.s === 'fim' ? 'ok' : d.s === 'neg' || d.s === 'bneg' ? 'warn' : 'hi'}>{DM_ST[d.s]}</Chip>;

function Linha({ d, role, to }: { d: Demanda; role: RoleId; to: string }) {
  return (
    <Card onClick={() => nav(to + '/' + d.id)} cls={minhaVez(d, role) ? 'turn' : ''}>
      <Lbl>{d.by === role ? 'Sua demanda' : `de ${d.who}`} · {d.d}</Lbl>
      <b>{d.n}</b>
      <span className="chips"><StChip d={d} />{minhaVez(d, role) && <Chip k="hi">Sua vez</Chip>}</span>
    </Card>
  );
}
function QCard({ q, children }: { q: Orcamento; children?: React.ReactNode }) {
  return (
    <div className={'card' + (q.r ? ' q-' + q.r : '')}>
      <Lbl>{q.pz ? `Prazo ${q.pz}` : 'Orçamento'}{q.tel ? ` · ${q.tel}` : ''}</Lbl>
      <b>{q.emp}</b>
      <span className="price">{q.pr}</span>
      {q.ds && <span className="muted">{q.ds}</span>}
      {q.r && <Chip k={q.r === 'ok' ? 'ok' : ''}>{q.r === 'ok' ? 'Aprovado' : 'Não aprovado'}</Chip>}
      {children}
    </div>
  );
}

function Detalhe({ d }: { d: Demanda }) {
  const { role } = useApp();
  const [pix, setPix] = useState('');
  const [nota, setNota] = useState('');
  const g = role === 'gabriel';
  const mine = d.by === role;
  const id = d.id;
  const t = d.s;
  const pos = ['bencao', 'bneg', 'pix', 'pagar', 'caminho', 'fim'].includes(t);
  return (
    <>
      <Back to="recursos/demandas" />
      <div className="card">
        <Lbl>{mine ? 'Sua demanda' : `de ${d.who}`} · pedido em {d.d}</Lbl>
        <h2 className="h2">{d.n}</h2>
        <StChip d={d} />
        {d.why && <span className="muted">Motivo: {d.why}</span>}
        {d.ctx && <span className="muted">Contexto: {d.ctx}</span>}
      </div>

      {t === 'analise' && (g
        ? <Hero tag="Sua vez" t="Analisar a demanda"><span className="hero-l">Para negar, leve o caso ao padre antes e depois justifique.</span><div className="acts"><Btn k="pri" onClick={() => dispatch({ type: 'rdOk', id })}>Aprovar para orçamento</Btn><Btn onClick={() => dispatch({ type: 'rdNo', id })}>Negar</Btn></div></Hero>
        : <Hint>Aguardando a análise de Gabriel.</Hint>)}
      {t === 'neg' && <Hint>Demanda negada por Gabriel, com a bênção do padre e justificativa.</Hint>}
      {(t === 'orc' || t === 'cot' || t === 'aval') && (
        minhaVez(d, role)
          ? <Hero tag="Sua vez" t={t === 'orc' ? 'Aceitar ou recusar a demanda' : t === 'cot' ? 'Registrar os orçamentos' : 'Avaliar os orçamentos'} onClick={() => nav('recursos/cotacoes/' + id)}><span className="hero-l">Abrir em Cotações</span></Hero>
          : <Hint>{t === 'orc' ? (d.rec ? 'O orçamentista recusou. A demanda aguarda outro orçamentista.' : 'Aprovada para orçamento. Aguardando o orçamentista aceitar.') : t === 'cot' ? 'O orçamentista está registrando os orçamentos.' : 'Aguardando Gabriel avaliar os orçamentos.'}</Hint>
      )}
      {t === 'bencao' && (g
        ? <Hero tag="Sua vez" t="Registrar a bênção"><span className="hero-l">Consulte o padre pessoalmente e registre.</span><div className="acts"><Btn k="pri" onClick={() => dispatch({ type: 'bless', id })}>Bênção concedida</Btn><Btn onClick={() => dispatch({ type: 'deny', id })}>Bênção negada</Btn></div></Hero>
        : <Hint>Aguardando Gabriel registrar a bênção do padre.</Hint>)}
      {t === 'bneg' && (
        <>
          <Hint>Bênção negada. Demanda encerrada, com justificativa.</Hint>
          {mine && (d.ap ? <div className="ok">Apelação enviada para Gabriel</div> : <Btn onClick={() => dispatch({ type: 'appeal', id })}>Apelar</Btn>)}
        </>
      )}
      {t === 'pix' && (mine
        ? (
          <Hero tag="Sua vez" t="Enviar os dados de pagamento">
            <span className="hero-l">A bênção foi concedida. Você cuida de tudo, menos do pagamento. Informe a chave Pix ou os dados do fornecedor, e Gabriel paga.</span>
            <input value={pix} onChange={(e) => setPix(e.target.value)} placeholder="Chave Pix ou dados do fornecedor" aria-label="Chave Pix ou dados de pagamento" />
            <div className="acts"><Btn k="pri" disabled={!pix.trim()} onClick={() => { dispatch({ type: 'pixSend', id, pix }); toast('Dados enviados para Gabriel'); }}>Enviar para Gabriel</Btn></div>
          </Hero>
        )
        : <Hint>Bênção concedida. Aguardando {d.who} enviar os dados de pagamento.</Hint>)}
      {t === 'pagar' && (g
        ? <Hero tag="Sua vez" t="Registrar o pagamento"><span className="hero-l">Pague com os dados enviados por {d.who}. O registro cria a tarefa de lançar na planilha de fluxo de caixa.</span><div className="acts"><Btn k="pri" onClick={() => { dispatch({ type: 'pay', id }); toast('Pagamento registrado'); }}>Registrar pagamento</Btn></div></Hero>
        : <Hint>{mine ? 'Gabriel vai fazer o pagamento. Depois você acompanha a entrega e envia a nota.' : 'Aguardando o pagamento.'}</Hint>)}
      {t === 'caminho' && (
        <>
          {mine && !d.nota && (
            <Hero tag="Sua vez" t="Acompanhar a entrega e enviar a nota">
              <span className="hero-l">O pagamento foi feito. Acompanhe a entrega com o fornecedor e envie a nota por aqui.</span>
              <input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Número ou link da nota" aria-label="Nota" />
              <div className="acts"><Btn k="pri" disabled={!nota.trim()} onClick={() => { dispatch({ type: 'notaSend', id, nota }); toast('Nota enviada'); }}>Enviar a nota</Btn></div>
            </Hero>
          )}
          {mine && d.nota && !g && <div className="ok">Nota enviada. Gabriel registra quando o recurso chegar à missão.</div>}
          {g && (
            <Hero tag="Sua vez" t="Registrar o recebimento">
              <span className="hero-l">{d.nota ? `Nota enviada por ${d.who}. ` : `A nota ainda não foi enviada por ${d.who}. `}Confirme quando o recurso chegar à missão. Só você faz este registro.</span>
              <div className="acts"><Btn k="pri" onClick={() => { dispatch({ type: 'recv', id }); toast('Recebimento registrado'); }}>Recebido na missão</Btn></div>
            </Hero>
          )}
          {!g && !mine && <Hint>A caminho. Gabriel registra quando o recurso chegar à missão.</Hint>}
        </>
      )}
      {t === 'fim' && <div className="ok">Recebida na missão</div>}

      {(d.pix || d.nota) && vePagamento(d, role) && t !== 'pix' && (
        <div className="card priv" data-pagamento="1">
          <Lbl>Dados de pagamento · enviados por {d.who}</Lbl>
          <b>{d.pix}</b>
          {d.nota && <span className="muted">Nota: {d.nota}</span>}
          <span className="muted small">Só {mine && !g ? 'você e Gabriel veem' : `${d.who} e você veem`} estes dados.</span>
        </div>
      )}

      <Sec>Etapas</Sec>
      {!pos && <Steps items={ANTES_BENCAO.map((x) => ({ n: x.n, st: etapa(d, x.k) }))} />}
      <Steps items={POS_BENCAO.map((x) => ({ n: x.n, st: pos ? etapa(d, x.k) : 'todo' }))} />
      {d.q.length > 0 && <><Sec n={d.q.length}>Orçamentos</Sec>{d.q.map((q) => <QCard key={q.id} q={q} />)}</>}
    </>
  );
}

export function Demandas({ id }: { id: string }) {
  const { s, role, now } = useApp();
  const [form, setForm] = useState(false);
  const [n, setN] = useState('');
  const [why, setWhy] = useState('');
  const [ctx, setCtx] = useState('');
  const all = demandasDe(s, role);
  if (id) {
    const d = all.find((x) => x.id === id);
    return d ? <Detalhe d={d} /> : <><Back to="recursos/demandas" /><Empty>Demanda não encontrada.</Empty></>;
  }
  const vez = all.filter((d) => minhaVez(d, role));
  const rest = all.filter((d) => !minhaVez(d, role));
  return (
    <>
      {!form && <Btn k="pri" onClick={() => setForm(true)}>+ Nova demanda</Btn>}
      {form && (
        <div className="card form">
          <b>Nova demanda</b>
          <Field l="Recurso"><input value={n} onChange={(e) => setN(e.target.value)} placeholder="O que a missão precisa" /></Field>
          <Field l="Motivo do pedido"><textarea value={why} onChange={(e) => setWhy(e.target.value)} rows={2} /></Field>
          <Field l="Contexto"><textarea value={ctx} onChange={(e) => setCtx(e.target.value)} rows={2} placeholder="Medidas, material, onde comprar…" /></Field>
          <div className="acts">
            <Btn k="pri" disabled={!n.trim()} onClick={() => { dispatch({ type: 'rdNew', n, why, ctx, d: ddmm(now) }); setN(''); setWhy(''); setCtx(''); setForm(false); toast('Demanda enviada para análise'); }}>Enviar para análise</Btn>
            <Btn onClick={() => setForm(false)}>Cancelar</Btn>
          </div>
        </div>
      )}
      {vez.length > 0 && <Sec n={vez.length}>Sua vez</Sec>}
      {vez.map((d) => <Linha key={d.id} d={d} role={role} to="recursos/demandas" />)}
      {rest.length > 0 && <Sec>{role === 'gabriel' || role === 'padre' || role === 'dionisio' ? 'Em andamento' : 'Minhas demandas'}</Sec>}
      {rest.map((d) => <Linha key={d.id} d={d} role={role} to="recursos/demandas" />)}
      {all.length === 0 && <Empty>Você ainda não fez demandas.</Empty>}
      <Hint>Depois da bênção do padre, quem fez a demanda cuida de tudo, menos do pagamento: envia os dados de pagamento, acompanha a entrega e envia a nota. Gabriel paga e registra o recebimento.</Hint>
    </>
  );
}

export function Cotacoes({ id }: { id: string }) {
  const { s, role } = useApp();
  const [form, setForm] = useState(false);
  const [f, setF] = useState({ emp: '', site: '', ig: '', tel: '', pr: '', ds: '', pz: '' });
  const g = role === 'gabriel';
  const io = role === 'orc' || g;
  const list = s.rd.filter((d) => (io || demandasDe(s, role).includes(d)) && d.s !== 'analise' && d.s !== 'neg');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  if (id) {
    const d = list.find((x) => x.id === id);
    if (!d) return <><Back to="recursos/cotacoes" /><Empty>Demanda não encontrada.</Empty></>;
    return (
      <>
        <Back to="recursos/cotacoes" />
        <div className="card"><Lbl>Demanda de {d.who} · {d.d}</Lbl><h2 className="h2">{d.n}</h2><StChip d={d} /></div>
        {io && d.s === 'orc' && (d.rec
          ? <Hint>Você recusou. A demanda aguarda outro orçamentista.</Hint>
          : <Hero tag="Demanda para você" t={d.n}><span className="hero-l">Aprovada por Gabriel para orçamento.</span><div className="acts"><Btn k="pri" onClick={() => dispatch({ type: 'qAcc', id })}>Aceitar</Btn>{role === 'orc' && <Btn onClick={() => dispatch({ type: 'qDec', id })}>Recusar</Btn>}</div></Hero>)}
        {d.q.length > 0 && <Sec n={d.q.length}>Orçamentos</Sec>}
        {d.q.map((q) => (
          <QCard key={q.id} q={q}>
            {g && d.s === 'aval' && !q.r && <div className="acts"><Btn k="pri sm" onClick={() => { dispatch({ type: 'qOk', id, q: q.id }); toast('Orçamento aprovado'); }}>Aprovar</Btn><Btn k="sm" onClick={() => dispatch({ type: 'qNo', id, q: q.id })}>Não aprovar</Btn></div>}
          </QCard>
        ))}
        {io && d.s === 'cot' && (form ? (
          <div className="card form">
            <b>Novo orçamento</b>
            <Field l="Empresa"><input value={f.emp} onChange={set('emp')} /></Field>
            <Field l="Preço total"><input value={f.pr} onChange={set('pr')} placeholder="R$ 0,00" /></Field>
            <Field l="Telefone"><input value={f.tel} onChange={set('tel')} placeholder="(00) 00000-0000" inputMode="tel" /></Field>
            <Field l="Site ou Instagram"><input value={f.site} onChange={set('site')} placeholder="https://… ou @perfil" /></Field>
            <Field l="Descrição"><textarea value={f.ds} onChange={set('ds')} rows={2} placeholder="O que está incluso, condições" /></Field>
            <Field l="Prazo de entrega"><input value={f.pz} onChange={set('pz')} placeholder="Ex.: 10 dias" /></Field>
            <div className="acts">
              <Btn k="pri" disabled={!f.emp.trim() || !f.pr.trim()} onClick={() => { dispatch({ type: 'qAdd', id, q: f }); setF({ emp: '', site: '', ig: '', tel: '', pr: '', ds: '', pz: '' }); setForm(false); }}>Salvar orçamento</Btn>
              <Btn onClick={() => setForm(false)}>Cancelar</Btn>
            </div>
          </div>
        ) : (
          <>
            <Btn k="pri" onClick={() => setForm(true)}>+ Adicionar orçamento</Btn>
            {d.q.length > 0 && <Btn onClick={() => { dispatch({ type: 'qDone', id }); toast('Enviado para avaliação'); }}>Concluir e enviar para avaliação</Btn>}
            <Hint>O ideal são pelo menos 3 orçamentos.</Hint>
          </>
        ))}
        {g && d.s === 'aval' && <Hint>Aprove um orçamento para seguir para a bênção do padre. Se não aprovar nenhum, a demanda volta ao orçamentista.</Hint>}
        {!io && d.s === 'cot' && <Hint>O orçamentista ainda está registrando os orçamentos.</Hint>}
      </>
    );
  }
  return (
    <>
      {list.length === 0 && <Empty>Nenhuma demanda em orçamento.</Empty>}
      {list.map((d) => <Linha key={d.id} d={d} role={role} to="recursos/cotacoes" />)}
      <Hint>Toque numa demanda para ver os orçamentos.</Hint>
    </>
  );
}
