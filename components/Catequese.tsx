'use client';
import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import {
  ASSUNTOS, asset, BASE, DV_ST, fonteUrl, isCatequista, isGestao, nameOf, outroCatequista, resumoOf, SITE_URL, slidesOf, temaOf, TEMAS,
  type Duvida, type Fonte, type Msg, type RoleId, type Versao,
} from '@/lib/model';
import { dlab, dlong, gcalAssinar, gcalUrl, icsNome, meetAberto, passou, sessoes, temasPassados, turmaNome, type Sessao, type Turma } from '@/lib/agenda';
import { duvidasDe, podeVerMaterial, publicas, type State } from '@/lib/store';
import { compartilhar, copiar, dispatch, nav, toast, useApp } from './ctx';
import { Back, Btn, Card, Chip, Empty, Field, Hero, Hint, Ic, Lbl, Sec, Seg } from './ui';

const hhmm = (ms: number) => { const d = new Date(ms - 3 * 3600_000); return `${String(d.getUTCHours()).padStart(2, '0')}h${String(d.getUTCMinutes()).padStart(2, '0')}`; };

/* ═════════ Agenda ═════════ */
function LinhaSessao({ x, s, role, now }: { x: Sessao; s: State; role: RoleId; now: number }) {
  const aberto = meetAberto(x, now);
  const acabou = passou(x, now);
  const meu = role === x.cat;
  const marcada = s.pres[role]?.[x.tema];
  const linkOn = s.link[x.id] === 'on';
  return (
    <div className={'sess' + (aberto ? ' live' : '')} data-sessao={x.id}>
      <div className="sess-h">
        <div>
          <Lbl>{turmaNome(x.turma)} · com {x.catNome}</Lbl>
          <b>{dlong(x.date)}</b>
        </div>
        {aberto ? <Chip k="hi">agora</Chip> : acabou ? <Chip>encerrado</Chip> : null}
      </div>
      {!acabou && (
        <div className="acts">
          {aberto
            ? <Btn k="pri" href={x.link} ext>Entrar na reunião</Btn>
            : <span className="muted">O botão de entrar aparece 30 min antes.</span>}
          <Btn k="sm" href={gcalUrl(x)} ext label={`Adicionar ao Google Calendar: ${x.n}, ${turmaNome(x.turma)}`}><Ic n="cal" s={15} />Google Calendar</Btn>
          {isCatequista(role) && <Btn k="sm" onClick={() => copiar(x.link, 'Link da reunião copiado')}><Ic n="copy" s={15} />Copiar link</Btn>}
        </div>
      )}
      {isCatequista(role) && !acabou && <div className="meet"><Lbl>Link da reunião · gerado automaticamente</Lbl><code>{x.link}</code></div>}
      {aberto && meu && (
        linkOn
          ? <div className="acts"><Chip k="ok">Presença aberta</Chip><Btn k="sm" onClick={() => dispatch({ type: 'linkOff', s: x.id })}>Encerrar presença</Btn></div>
          : <div className="acts"><Btn k="sm" onClick={() => dispatch({ type: 'linkOn', s: x.id })}>Gerar link de presença</Btn></div>
      )}
      {!isGestao(role) && marcada && (aberto || acabou) && <div className="ok">Presença registrada às {marcada}. Ela não pode ser alterada.</div>}
      {!isGestao(role) && !marcada && aberto && (
        linkOn
          ? <div className="acts"><Btn k="pri" onClick={() => { dispatch({ type: 'presenca', s: x.id, tema: x.tema, hora: hhmm(now) }); toast('Presença registrada'); }}>Marcar presença</Btn></div>
          : <span className="muted">A presença abre quando o catequista gerar o link.</span>
      )}
    </div>
  );
}

export function Agenda() {
  const { s, role, now } = useApp();
  const [turma, setTurma] = useState<Turma | 'todas'>('todas');
  const ss = sessoes();
  const futuros = TEMAS.filter((t) => !passou(ss.find((x) => x.id === t.id + '-d')!, now));
  const ics = `${SITE_URL}${BASE}/${icsNome(turma)}`;
  return (
    <>
      <div className="card gcal">
        <Lbl>Agenda no seu calendário</Lbl>
        <b>Leve a catequese para o Google Calendar</b>
        <p className="muted">Cada encontro vai com o tema, o horário de Salvador e o link da reunião.</p>
        <Seg label="Turma" v={turma} on={setTurma} opts={[['todas', 'As duas turmas'], ['s', 'Sábado 14h'], ['d', 'Domingo 18h']]} />
        <div className="acts">
          <Btn k="pri" href={gcalAssinar(ics)} ext><Ic n="cal" s={16} />Assinar no Google Calendar</Btn>
          <Btn href={asset('/' + icsNome(turma))} download={icsNome(turma)}><Ic n="down" s={16} />Baixar arquivo .ics</Btn>
        </div>
        <Hint>Assinando, a agenda se atualiza sozinha. Com o arquivo, importe em Google Calendar › Configurações › Importar e exportar.</Hint>
      </div>
      {futuros.length === 0 && <Empty>O ciclo de catequese terminou. O histórico continua disponível.</Empty>}
      {futuros.map((t, i) => (
        <section key={t.id} className={'tema' + (i === 0 ? ' prox' : '')}>
          <header>
            <span className="num">{String(TEMAS.indexOf(t) + 1).padStart(2, '0')}</span>
            <div><Lbl>{i === 0 ? 'Próximo tema' : 'Tema'}</Lbl><h3>{t.n}</h3></div>
          </header>
          {ss.filter((x) => x.tema === t.id && (turma === 'todas' || x.turma === turma)).map((x) => <LinhaSessao key={x.id} x={x} s={s} role={role} now={now} />)}
        </section>
      ))}
      <Hint>O mesmo tema acontece duas vezes na semana: escolha o dia que couber. O link de cada reunião é criado pelo sistema.</Hint>
    </>
  );
}

/* ═════════ Conteúdo protegido: só leitura, dentro do app ═════════ */
const block = (e: SyntheticEvent) => e.preventDefault();
export function Protegido({ children, quem }: { children: ReactNode; quem: string }) {
  return (
    <div className="prot" onCopy={block} onCut={block} onContextMenu={block} onDragStart={block} data-protegido="1">
      <div className="prot-mark" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i}>{quem} · uso interno</span>)}</div>
      {children}
    </div>
  );
}

export function Gravacao({ titulo }: { titulo: string }) {
  const [src, setSrc] = useState('');
  const [st, setSt] = useState<'idle' | 'load' | 'err'>('idle');
  const url = useRef('');
  useEffect(() => () => { if (url.current) URL.revokeObjectURL(url.current); }, []);
  async function abrir() {
    setSt('load');
    try {
      const r = await fetch(asset('/media/catequese-exemplo.mp4'));
      if (!r.ok) throw new Error('falha');
      url.current = URL.createObjectURL(await r.blob());
      setSrc(url.current);
      setSt('idle');
    } catch { setSt('err'); }
  }
  return (
    <div className="player" onContextMenu={block}>
      {src ? (
        <video src={src} controls autoPlay playsInline controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture disableRemotePlayback onContextMenu={block} aria-label={`Gravação: ${titulo}`} />
      ) : (
        <button type="button" className="poster" onClick={abrir} disabled={st === 'load'}>
          <span className="pl"><Ic n="play" s={26} /></span>
          <b>{st === 'load' ? 'Carregando…' : st === 'err' ? 'Não foi possível carregar. Tocar de novo' : 'Assistir à gravação'}</b>
          <small>{titulo}</small>
        </button>
      )}
    </div>
  );
}

function Slides({ tema, quem }: { tema: string; quem: string }) {
  const sl = slidesOf(temaOf(tema)!);
  const [i, setI] = useState(0);
  return (
    <Protegido quem={quem}>
      <div className="slide" aria-live="polite">
        <span className="slide-n">{i + 1} / {sl.length}</span>
        <h4>{sl[i].t}</h4>
        <ul>{sl[i].b.map((b) => <li key={b}>{b}</li>)}</ul>
      </div>
      <div className="acts center">
        <Btn k="sm" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>‹ Anterior</Btn>
        <Btn k="sm" onClick={() => setI(Math.min(sl.length - 1, i + 1))} disabled={i === sl.length - 1}>Próximo ›</Btn>
      </div>
    </Protegido>
  );
}

function Aula({ id }: { id: string }) {
  const { s, role } = useApp();
  const t = temaOf(id);
  const [aba, setAba] = useState<'gravacao' | 'slides' | 'resumo'>('gravacao');
  if (!t) return <><Back to="catequese/historico" /><Empty>Aula não encontrada.</Empty></>;
  const pode = podeVerMaterial(s, role, id);
  const ss = sessoes().filter((x) => x.tema === id);
  return (
    <>
      <Back to="catequese/historico" />
      <div className="card">
        <Lbl>Tema {TEMAS.indexOf(t) + 1} · {dlab(ss[0].date)} e {dlab(ss[1].date)}</Lbl>
        <h2 className="h2">{t.n}</h2>
        {!isGestao(role) && (pode ? <Chip k="ok">Você esteve presente · {s.pres[role]?.[id]}</Chip> : <Chip>Você não esteve neste encontro</Chip>)}
      </div>
      {!pode ? (
        <div className="card lockd"><Ic n="lock" s={22} /><b>Material indisponível</b><p className="muted">Você vê a gravação e os materiais só das aulas em que esteve presente. Fale com seu catequista se precisar repor.</p></div>
      ) : (
        <>
          <Seg label="Material" v={aba} on={setAba} opts={[['gravacao', 'Gravação'], ['slides', 'Slides'], ['resumo', 'Resumo']]} />
          {aba === 'gravacao' && <Gravacao titulo={t.n} />}
          {aba === 'slides' && <Slides tema={id} quem={nameOf(role)} />}
          {aba === 'resumo' && (
            <Protegido quem={nameOf(role)}>
              <article className="resumo">
                <h4>Resumo · {t.n}</h4>
                {resumoOf(t).map((p) => <p key={p}>{p}</p>)}
              </article>
            </Protegido>
          )}
          <div className="notice"><Ic n="lock" s={16} />{aba === 'gravacao' ? 'A gravação é assistida aqui, dentro do app. Não há opção de baixar.' : 'Este material é só para leitura dentro do app. Não pode ser baixado nem compartilhado.'}</div>
        </>
      )}
      <Sec>Fontes para aprofundar</Sec>
      {s.fontes.slice(0, 3).map((f) => <FonteCard key={f.id} f={f} />)}
      <Hint>As fontes são livres: você pode abrir, baixar e compartilhar.</Hint>
    </>
  );
}

export function Historico({ id }: { id: string }) {
  const { s, role, now } = useApp();
  if (id) return <Aula id={id} />;
  const past = temasPassados(now).reverse();
  const ss = sessoes();
  return (
    <>
      {past.length === 0 && <Empty>Nenhuma aula no histórico ainda.</Empty>}
      {past.map((t) => {
        const pode = podeVerMaterial(s, role, t.id);
        return (
          <Card key={t.id} onClick={() => nav('catequese/historico/' + t.id)} cls="aula">
            <span className="num">{String(TEMAS.indexOf(t) + 1).padStart(2, '0')}</span>
            <span className="grow">
              <Lbl>{dlab(ss.find((x) => x.id === t.id + '-s')!.date)}</Lbl>
              <b>{t.n}</b>
              <span className="muted">{pode ? 'Gravação · slides · resumo' : 'Você não esteve presente'}</span>
            </span>
            <Ic n={pode ? 'play' : 'lock'} s={18} />
          </Card>
        );
      })}
      <Hint>{isGestao(role) ? 'A gestão vê o material de todas as aulas.' : 'Você vê o material só das aulas em que esteve presente.'}</Hint>
    </>
  );
}

/* ═════════ Fontes ═════════ */
export function FonteCard({ f, del }: { f: Fonte; del?: boolean }) {
  const url = fonteUrl(f);
  const abs = url.startsWith('http') ? url : SITE_URL + url;
  return (
    <div className="card fonte" data-fonte={f.id}>
      <Lbl>{f.ty === 'arq' ? 'Arquivo' : 'Link'} · por {f.by}</Lbl>
      <b>{f.t}</b>
      <div className="acts">
        <Btn k="sm" href={url} ext><Ic n="open" s={15} />Abrir</Btn>
        {f.ty === 'arq' && <Btn k="sm" href={url} download><Ic n="down" s={15} />Baixar</Btn>}
        <Btn k="sm" onClick={() => compartilhar(f.t, abs)}><Ic n="share" s={15} />Compartilhar</Btn>
        {del && <Btn k="sm ghost" onClick={() => dispatch({ type: 'fonteDel', id: f.id })}>Remover</Btn>}
      </div>
    </div>
  );
}
export function Biblioteca() {
  const { s, role } = useApp();
  const [form, setForm] = useState(false);
  const [t, setT] = useState('');
  const [url, setUrl] = useState('');
  const cat = isCatequista(role);
  const ok = t.trim() && /^https?:\/\/\S+\.\S+/.test(url.trim());
  return (
    <>
      {cat && !form && <Btn k="pri" onClick={() => setForm(true)}>+ Nova fonte</Btn>}
      {cat && form && (
        <div className="card form">
          <b>Nova fonte</b>
          <Field l="Título"><input value={t} onChange={(e) => setT(e.target.value)} placeholder="Ex.: A vida em Cristo" /></Field>
          <Field l="Link (livro, artigo ou arquivo)"><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" inputMode="url" /></Field>
          <div className="acts">
            <Btn k="pri" disabled={!ok} onClick={() => { dispatch({ type: 'fonteAdd', t, url }); setT(''); setUrl(''); setForm(false); toast('Fonte publicada'); }}>Publicar</Btn>
            <Btn onClick={() => setForm(false)}>Cancelar</Btn>
          </div>
        </div>
      )}
      {s.fontes.map((f) => <FonteCard key={f.id} f={f} del={cat} />)}
      {s.fontes.length === 0 && <Empty>Nenhuma fonte publicada.</Empty>}
      <Hint>Fontes são links e arquivos disponibilizados pelos catequistas, como livros. Elas podem ser abertas, baixadas e compartilhadas. Já as gravações, os slides e os resumos ficam no Histórico e só podem ser vistos no app.</Hint>
    </>
  );
}

/* ═════════ Dúvidas ═════════ */
/** Anexos de uma resposta: fontes (livres) e materiais da catequese (só no app). */
function Anexos({ att, refs }: { att?: string[]; refs?: string[] }) {
  const { s } = useApp();
  if (!att?.length && !refs?.length) return null;
  return (
    <div className="anexos">
      {att?.map((a) => {
        if (a.startsWith('m:')) {
          const [, tid, k] = a.split(':');
          return <button key={a} type="button" className="anx" onClick={() => nav('catequese/historico/' + tid)}><Ic n="lock" s={14} />{k === 'slides' ? 'Slides' : 'Resumo'} · {temaOf(tid)?.n}</button>;
        }
        const f = s.fontes.find((x) => x.id === a);
        return f ? <a key={a} className="anx" href={fonteUrl(f)} target="_blank" rel="noopener noreferrer"><Ic n="open" s={14} />{f.t}</a> : null;
      })}
      {refs?.map((r) => <button key={r} type="button" className="anx ref" onClick={() => nav('catequese/historico/' + r)}><Ic n="play" s={14} />Catequese: {temaOf(r)?.n}</button>)}
    </div>
  );
}
function Balao({ m, who }: { m: Msg; who: string }) {
  return (
    <div className={'msg ' + (m.f === 'a' ? 'q' : 'r')}>
      <Lbl>{m.f === 'a' ? who : `${m.by} · validada por ${m.rv}`}</Lbl>
      <p>{m.t}</p>
      <Anexos att={m.att} refs={m.ref} />
    </div>
  );
}

/** Editor de resposta: texto, fontes e materiais, e catequeses do histórico. */
function Editor({ ini, now, onSend, sendLabel, onCancel, nota }: {
  ini?: Versao; now: number; onSend: (v: { t: string; att: string[]; ref: string[]; note: string }) => void; sendLabel: string; onCancel?: () => void; nota?: boolean;
}) {
  const { s } = useApp();
  const [t, setT] = useState(ini?.t ?? '');
  const [att, setAtt] = useState<string[]>(ini?.att ?? []);
  const [ref, setRef] = useState<string[]>(ini?.ref ?? []);
  const [note, setNote] = useState('');
  const [pick, setPick] = useState<'' | 'att' | 'ref'>('');
  const tg = (arr: string[], set: (x: string[]) => void, id: string) => set(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  const past = temasPassados(now);
  return (
    <div className="card form editor">
      <Field l="Resposta"><textarea value={t} onChange={(e) => setT(e.target.value)} rows={5} placeholder="Escreva a resposta…" /></Field>
      <div className="acts">
        <Btn k={'sm' + (pick === 'att' ? ' on' : '')} onClick={() => setPick(pick === 'att' ? '' : 'att')}>Fontes e materiais{att.length ? ` (${att.length})` : ''}</Btn>
        <Btn k={'sm' + (pick === 'ref' ? ' on' : '')} onClick={() => setPick(pick === 'ref' ? '' : 'ref')}>Indicar catequese{ref.length ? ` (${ref.length})` : ''}</Btn>
      </div>
      {pick === 'att' && (
        <div className="picker" role="group" aria-label="Fontes e materiais">
          <Lbl>Fontes</Lbl>
          {s.fontes.map((f) => <button key={f.id} type="button" className={'fc' + (att.includes(f.id) ? ' on' : '')} aria-pressed={att.includes(f.id)} onClick={() => tg(att, setAtt, f.id)}>{f.t}</button>)}
          <Lbl>Materiais da catequese</Lbl>
          {past.flatMap((p) => (['slides', 'resumo'] as const).map((k) => {
            const id = `m:${p.id}:${k}`;
            return <button key={id} type="button" className={'fc' + (att.includes(id) ? ' on' : '')} aria-pressed={att.includes(id)} onClick={() => tg(att, setAtt, id)}>{k === 'slides' ? 'Slides' : 'Resumo'} · {p.n}</button>;
          }))}
        </div>
      )}
      {pick === 'ref' && (
        <div className="picker" role="group" aria-label="Catequeses do histórico">
          <Lbl>Catequeses que já estão no histórico</Lbl>
          {past.map((p) => <button key={p.id} type="button" className={'fc' + (ref.includes(p.id) ? ' on' : '')} aria-pressed={ref.includes(p.id)} onClick={() => tg(ref, setRef, p.id)}>{p.n}</button>)}
        </div>
      )}
      {nota && <Field l="Recado para o colega (opcional)"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Por que você mudou" /></Field>}
      <div className="acts">
        <Btn k="pri" disabled={!t.trim()} onClick={() => onSend({ t, att, ref, note })}>{sendLabel}</Btn>
        {onCancel && <Btn onClick={onCancel}>Cancelar</Btn>}
      </div>
    </div>
  );
}

function VersaoBox({ v, tag }: { v: Versao; tag: string }) {
  return (
    <div className="versao">
      <Lbl>{tag}</Lbl>
      <p>{v.t}</p>
      <Anexos att={v.att} refs={v.ref} />
    </div>
  );
}

/** Bastidores entre os dois catequistas: rascunho, alterações e conversa. Quem perguntou não vê. */
function Bastidores({ d, role, now }: { d: Duvida; role: RoleId; now: number }) {
  const dr = d.dr!;
  const [rev, setRev] = useState(false);
  const [txt, setTxt] = useState('');
  const autor = role === dr.by;
  const revisor = role === outroCatequista(dr.by);
  return (
    <div className="bast">
      <Sec>Entre os catequistas</Sec>
      <VersaoBox v={dr} tag={`Resposta escrita por ${nameOf(dr.by)}`} />
      {dr.sug && <VersaoBox v={dr.sug} tag={`Versão alterada por ${nameOf(dr.sug.by)}`} />}
      {dr.disc.length > 0 && (
        <div className="disc">
          <Lbl>Conversa</Lbl>
          {dr.disc.map((c, i) => <p key={i}><b>{nameOf(c.by)}:</b> {c.t}</p>)}
        </div>
      )}
      {d.st === 'rev' && revisor && !rev && (
        <Hero tag="Sua vez" t={`Validar a resposta de ${nameOf(dr.by)}`}>
          <span className="hero-l">Aprove como está, ou faça alterações e adições.</span>
          <div className="acts">
            <Btn k="pri" onClick={() => { dispatch({ type: 'dvApprove', id: d.id }); toast('Resposta enviada'); }}>Aprovar e enviar</Btn>
            <Btn onClick={() => setRev(true)}>Fazer alterações</Btn>
          </div>
        </Hero>
      )}
      {d.st === 'rev' && revisor && rev && (
        <Editor ini={dr} now={now} nota sendLabel="Propor alterações" onCancel={() => setRev(false)}
          onSend={(v) => { dispatch({ type: 'dvSuggest', id: d.id, ...v }); setRev(false); toast('Alterações enviadas ao colega'); }} />
      )}
      {d.st === 'rev' && autor && <Hint>Aguardando {nameOf(outroCatequista(dr.by))} validar. A resposta só é enviada quando os dois concordarem.</Hint>}
      {d.st === 'chg' && autor && (
        <Hero tag="Sua vez" t={`${nameOf(dr.sug!.by)} propôs alterações`}>
          <span className="hero-l">Se você aceitar, a versão alterada é enviada.</span>
          <div className="acts">
            <Btn k="pri" onClick={() => { dispatch({ type: 'dvAccept', id: d.id }); toast('Resposta enviada'); }}>Aceitar e enviar</Btn>
            <Btn onClick={() => { dispatch({ type: 'dvReject', id: d.id, note: txt }); setTxt(''); }}>Não aceitar</Btn>
          </div>
        </Hero>
      )}
      {d.st === 'chg' && revisor && <Hint>Aguardando {nameOf(dr.by)} aceitar ou não as suas alterações.</Hint>}
      {isCatequista(role) && (
        <div className="chat">
          <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Escrever para o colega…" aria-label="Mensagem para o outro catequista" />
          <Btn k="sm" disabled={!txt.trim()} onClick={() => { dispatch({ type: 'dvComment', id: d.id, t: txt }); setTxt(''); }}>Enviar</Btn>
        </div>
      )}
    </div>
  );
}

function DuvidaView({ d }: { d: Duvida }) {
  const { role, now } = useApp();
  const [txt, setTxt] = useState('');
  const [assunto, setAssunto] = useState(ASSUNTOS[0]);
  const mine = d.asker === role;
  const cat = isCatequista(role);
  return (
    <>
      <Back to="catequese/duvidas" />
      <div className="card">
        <Lbl>{mine ? 'Sua dúvida' : `Dúvida de ${d.who}`}</Lbl>
        <h2 className="h2">{d.q}</h2>
        <div className="chips">
          <Chip k={d.st === 'ans' || d.st === 'done' ? 'ok' : 'hi'}>{!cat && role !== 'padre' && (d.st === 'rev' || d.st === 'chg') ? DV_ST.wait : DV_ST[d.st]}</Chip>
          <Chip>{d.vis === 'pub' ? 'Pública' : d.vis === 'ask' ? 'Aguardando permissão' : 'Privada'}</Chip>
          {d.assunto && d.vis !== 'priv' && <Chip>{d.assunto}</Chip>}
        </div>
      </div>
      <div className="thread">{d.m.map((m, i) => <Balao key={i} m={m} who={d.who} />)}</div>

      {mine && d.vis === 'ask' && (
        <Hero tag="Pedido dos catequistas" t="Podemos tornar esta resposta pública?">
          <span className="hero-l">Ela ajudaria outras pessoas com a mesma dúvida. Seu nome não aparece. Se você permitir, ela fica pública na hora.</span>
          <div className="acts">
            <Btn k="pri" onClick={() => { dispatch({ type: 'dvAllow', id: d.id }); toast('Resposta pública'); }}>Permitir</Btn>
            <Btn onClick={() => dispatch({ type: 'dvDeny', id: d.id })}>Manter privada</Btn>
          </div>
        </Hero>
      )}

      {cat && d.st === 'wait' && (
        <>
          <Sec>Escrever a resposta</Sec>
          <Editor now={now} sendLabel={`Enviar para ${nameOf(outroCatequista(role))} validar`}
            onSend={(v) => { dispatch({ type: 'dvDraft', id: d.id, t: v.t, att: v.att, ref: v.ref }); toast('Enviada para validação'); }} />
          <Hint>Antes de chegar a {d.who}, a resposta passa pelo outro catequista.</Hint>
        </>
      )}
      {d.dr && (cat || role === 'padre') && <Bastidores d={d} role={role} now={now} />}
      {!cat && role !== 'padre' && (d.st === 'wait' || d.st === 'rev' || d.st === 'chg') && <Hint>Sua pergunta está com os catequistas. Você recebe a resposta aqui quando os dois concordarem.</Hint>}

      {cat && (d.st === 'ans' || d.st === 'done') && d.vis === 'priv' && (
        <div className="card form">
          <b>Tornar pública</b>
          <p className="muted">Se a resposta for suficiente, peça para publicá-la. O pedido vai para {d.who}, que decide.</p>
          <Field l="Assunto"><select value={assunto} onChange={(e) => setAssunto(e.target.value)}>{ASSUNTOS.map((a) => <option key={a}>{a}</option>)}</select></Field>
          <div className="acts"><Btn onClick={() => { dispatch({ type: 'dvPublish', id: d.id, assunto }); toast('Pedido enviado'); }}>Pedir para tornar pública</Btn></div>
        </div>
      )}
      {cat && d.vis === 'ask' && <Hint>Pedido de publicação enviado. Aguardando a permissão de {d.who}.</Hint>}

      {mine && d.st === 'ans' && (
        <div className="card form">
          <Field l="Ficou alguma dúvida?"><textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={3} placeholder="Escreva para continuar a conversa" /></Field>
          <div className="acts">
            <Btn k="pri" disabled={!txt.trim()} onClick={() => { dispatch({ type: 'dvFollow', id: d.id, t: txt }); setTxt(''); }}>Enviar</Btn>
            <Btn onClick={() => dispatch({ type: 'dvResolve', id: d.id })}>A resposta foi suficiente</Btn>
          </div>
        </div>
      )}
    </>
  );
}

export function Duvidas({ id }: { id: string }) {
  const { s, role } = useApp();
  const [aba, setAba] = useState<'minhas' | 'pub'>('minhas');
  const [fil, setFil] = useState('');
  const [nova, setNova] = useState(false);
  const [q, setQ] = useState('');
  if (id) {
    const d = s.dv.find((x) => x.id === id);
    const pode = d && (isGestao(role) || d.asker === role || d.vis === 'pub');
    if (!d || !pode) return <><Back to="catequese/duvidas" /><Empty>Dúvida não encontrada.</Empty></>;
    if (d.vis === 'pub' && !isGestao(role) && d.asker !== role) {
      return (
        <>
          <Back to="catequese/duvidas" />
          <div className="card"><Lbl>Resposta pública · {d.assunto}</Lbl><h2 className="h2">{d.q}</h2></div>
          <div className="thread">{d.m.map((m, i) => <Balao key={i} m={m} who="Pergunta" />)}</div>
        </>
      );
    }
    return <DuvidaView d={d} />;
  }
  const gest = isGestao(role);
  const list = duvidasDe(s, role);
  const pubs = publicas(s).filter((d) => !fil || d.assunto === fil);
  const vez = (d: Duvida) => (isCatequista(role) && (d.st === 'wait' || (d.dr && ((d.st === 'rev' && role !== d.dr.by) || (d.st === 'chg' && role === d.dr.by))))) || (d.asker === role && d.vis === 'ask');
  const row = (d: Duvida, pub = false) => (
    <Card key={d.id} onClick={() => nav('catequese/duvidas/' + d.id)} cls={!pub && vez(d) ? 'turn' : ''}>
      <Lbl>{pub ? d.assunto : gest ? `de ${d.who}` : 'Sua dúvida'}</Lbl>
      <b>{d.q}</b>
      {!pub && <span className="chips"><Chip k={vez(d) ? 'hi' : d.st === 'ans' || d.st === 'done' ? 'ok' : ''}>{vez(d) ? 'Sua vez' : !gest && (d.st === 'rev' || d.st === 'chg') ? DV_ST.wait : DV_ST[d.st]}</Chip>{d.vis === 'pub' && <Chip>Pública</Chip>}</span>}
    </Card>
  );
  return (
    <>
      <Seg label="Dúvidas" v={aba} on={setAba} opts={[['minhas', gest ? 'Recebidas' : 'Minhas dúvidas'], ['pub', 'Respostas públicas']]} />
      {aba === 'minhas' && (
        <>
          {!nova && <Btn k="pri" onClick={() => setNova(true)}>+ Fazer uma pergunta</Btn>}
          {nova && (
            <div className="card form">
              <Field l="Sua pergunta"><textarea value={q} onChange={(e) => setQ(e.target.value)} rows={4} placeholder="Escreva sua dúvida. Ela vai para os catequistas." /></Field>
              <div className="acts">
                <Btn k="pri" disabled={!q.trim()} onClick={() => { dispatch({ type: 'dvAsk', t: q }); setQ(''); setNova(false); toast('Pergunta enviada aos catequistas'); }}>Enviar aos catequistas</Btn>
                <Btn onClick={() => setNova(false)}>Cancelar</Btn>
              </div>
            </div>
          )}
          {list.length === 0 && <Empty>Nenhuma dúvida por aqui.</Empty>}
          {list.filter(vez).map((d) => row(d))}
          {list.filter((d) => !vez(d)).map((d) => row(d))}
          <Hint>{isCatequista(role) ? 'Um catequista escreve a resposta e o outro valida. Ela só é enviada quando os dois concordarem.' : 'A pergunta é privada. Ela só fica pública se os catequistas pedirem e você permitir.'}</Hint>
        </>
      )}
      {aba === 'pub' && (
        <>
          <div className="fchips" role="group" aria-label="Filtrar por assunto">
            <button type="button" className={'fc' + (!fil ? ' on' : '')} aria-pressed={!fil} onClick={() => setFil('')}>Todos</button>
            {ASSUNTOS.map((a) => <button key={a} type="button" className={'fc' + (fil === a ? ' on' : '')} aria-pressed={fil === a} onClick={() => setFil(fil === a ? '' : a)}>{a}</button>)}
          </div>
          {pubs.length === 0 && <Empty>Nenhuma resposta pública neste assunto.</Empty>}
          {pubs.map((d) => row(d, true))}
          <Hint>Respostas que os catequistas pediram para publicar e quem perguntou permitiu. O nome de quem perguntou não aparece.</Hint>
        </>
      )}
    </>
  );
}

/* ═════════ Catecúmenos (gestão) ═════════ */
export function Catecumenos() {
  const { s, now } = useApp();
  const total = temasPassados(now).length;
  return (
    <>
      {s.cats.map((c) => (
        <div key={c.id} className="card">
          <Lbl>{turmaNome(c.dia)}</Lbl>
          <b>{c.nome}</b>
          <span className="chips"><Chip k={c.etapa.startsWith('Triagem') ? 'hi' : ''}>{c.etapa}</Chip>{c.nome === 'Lucas' && <Chip>{Object.keys(s.pres.catec ?? {}).length} de {total} presenças</Chip>}</span>
        </div>
      ))}
      <Hint>Novos catecúmenos entram por aqui quando Gabriel aprova o cadastro em Pessoas.</Hint>
    </>
  );
}
