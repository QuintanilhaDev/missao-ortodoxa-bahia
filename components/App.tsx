'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { asset, nameOf, roleOf, ROLES, SITE_NAME, visibleMods, visibleTabs, type Mod } from '@/lib/model';
import { dlab, hojeHora, sessoes } from '@/lib/agenda';
import { todos } from '@/lib/store';
import { copiar, dispatch, fecharShare, nav, Provider, setAgora, simulando, useApp } from './ctx';
import { Btn, Ic, Lbl } from './ui';
import { Agenda, Biblioteca, Catecumenos, Duvidas, Historico } from './Catequese';
import { Cotacoes, Demandas } from './Recursos';
import { Agapes, Cadastros, Eventos, Financas, Inicio, Leitura, Liturgico, Pessoas, Repertorio, Tarefas } from './Outros';

function Tela({ mod, tab, id }: { mod: string; tab: string; id: string }): ReactNode {
  switch (`${mod}/${tab}`) {
    case 'inicio/painel': return <Inicio />;
    case 'catequese/agenda': return <Agenda />;
    case 'catequese/historico': return <Historico id={id} />;
    case 'catequese/duvidas': return <Duvidas id={id} />;
    case 'catequese/biblioteca': return <Biblioteca />;
    case 'catequese/catecumenos': return <Catecumenos />;
    case 'cronograma/eventos': return <Eventos />;
    case 'cronograma/liturgico': return <Liturgico />;
    case 'tarefas/lista': return <Tarefas />;
    case 'recursos/demandas': return <Demandas id={id} />;
    case 'recursos/cotacoes': return <Cotacoes id={id} />;
    case 'agapes/agenda': return <Agapes id={id} />;
    case 'coro/repertorio': return <Repertorio />;
    case 'coro/leitura': return <Leitura />;
    case 'pessoas/lista': return <Pessoas />;
    case 'pessoas/cadastro': return <Cadastros />;
    case 'financas/custos': return <Financas k="cf" />;
    case 'financas/prioridades': return <Financas k="pc" />;
    default: return <Inicio />;
  }
}

function Perfil({ onClose }: { onClose: () => void }) {
  const { s, role, now } = useApp();
  const prox = sessoes().find((x) => x.ini - 30 * 60_000 > now);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Perfil e demonstração" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet">
        <div className="sheet-h"><div><Lbl>Você está vendo como</Lbl><b>{nameOf(role)} · {roleOf(role).n}</b></div><Btn k="sm" onClick={onClose}>Fechar</Btn></div>
        <Lbl>Ver como</Lbl>
        <div className="roles" role="group" aria-label="Ver como">
          {ROLES.map((r) => (
            <button key={r.id} type="button" className={r.id === role ? 'on' : ''} aria-pressed={r.id === role} data-role={r.id} onClick={() => { dispatch({ type: 'role', role: r.id }); onClose(); }}>
              <b>{r.n}</b><span>{r.who !== r.n ? r.who + ' · ' : ''}{r.d}</span>
            </button>
          ))}
        </div>
        <Lbl>Aparência</Lbl>
        <div className="seg" role="group" aria-label="Tema">
          {(['escuro', 'claro'] as const).map((t) => <button key={t} type="button" className={s.tema === t ? 'on' : ''} aria-pressed={s.tema === t} onClick={() => dispatch({ type: 'tema', tema: t })}>{t === 'escuro' ? 'Escuro' : 'Claro'}</button>)}
        </div>
        <Lbl>Relógio da demonstração · agora {hojeHora(now)}</Lbl>
        <div className="acts">
          <Btn k={'sm' + (simulando() ? '' : ' on')} onClick={() => setAgora(null)}>Hora real</Btn>
          {prox && <Btn k="sm" onClick={() => { setAgora(prox.ini - 20 * 60_000); nav('catequese/agenda'); onClose(); }}>20 min antes da catequese de {dlab(prox.date)}</Btn>}
        </div>
        <p className="hint">Esta é uma demonstração com dados fictícios, salvos só neste aparelho. Troque o perfil para ver cada etapa pelos olhos de cada pessoa.</p>
        <div className="acts"><Btn k="sm ghost" onClick={() => { dispatch({ type: 'reset' }); onClose(); }}>Reiniciar os dados de exemplo</Btn></div>
      </div>
    </div>
  );
}

function Compartilhar() {
  const { ui } = useApp();
  if (!ui.share) return null;
  const { t, url } = ui.share;
  const txt = encodeURIComponent(`${t}\n${url}`);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Compartilhar" onClick={(e) => { if (e.target === e.currentTarget) fecharShare(); }}>
      <div className="sheet">
        <div className="sheet-h"><div><Lbl>Compartilhar</Lbl><b>{t}</b></div><Btn k="sm" onClick={fecharShare}>Fechar</Btn></div>
        <div className="acts col">
          <Btn onClick={() => { void copiar(url); fecharShare(); }}><Ic n="copy" s={16} />Copiar link</Btn>
          <Btn href={`https://api.whatsapp.com/send?text=${txt}`} ext><Ic n="share" s={16} />WhatsApp</Btn>
          <Btn href={`mailto:?subject=${encodeURIComponent(t)}&body=${txt}`}><Ic n="share" s={16} />E-mail</Btn>
        </div>
      </div>
    </div>
  );
}

function Shell() {
  const { s, role, route, ui } = useApp();
  const [perfil, setPerfil] = useState(false);
  const [mais, setMais] = useState(false);
  const mods = visibleMods(role);
  const m: Mod = mods.find((x) => x.id === route.mod) ?? mods[0];
  const tabs = visibleTabs(m, role);
  const tab = tabs.find((t) => t.id === route.tab) ?? tabs[0];
  const pend = todos(s, role).length;
  const main = mods.slice(0, 4);
  const rest = mods.slice(4);
  const go = (id: string) => { setMais(false); nav(id); };
  useEffect(() => { document.documentElement.dataset.tema = s.tema; }, [s.tema]);
  const badge = (id: string) => (id === 'tarefas' && pend ? <i className="badge" aria-label={`${pend} pendências`}>{pend}</i> : null);
  return (
    <div className="shell" data-role={role} data-mod={m.id} data-tab={tab.id}>
      <aside className="side">
        <button type="button" className="brand" onClick={() => nav('inicio')}>
          <img src={asset('/img/selo-192.png')} alt="" width={44} height={44} />
          <span><b>Missão Ortodoxa</b>da Bahia</span>
        </button>
        <nav aria-label="Módulos">
          {mods.map((x) => <button key={x.id} type="button" className={x.id === m.id ? 'on' : ''} aria-current={x.id === m.id ? 'page' : undefined} onClick={() => go(x.id)}><Ic n={x.ic} />{x.n}{badge(x.id)}</button>)}
        </nav>
        <button type="button" className="me" onClick={() => setPerfil(true)}>
          <span className="avatar" aria-hidden="true">{nameOf(role)[0]}</span>
          <span><b>{nameOf(role)}</b>{roleOf(role).n === nameOf(role) ? "Trocar perfil" : `${roleOf(role).n} · trocar`}</span>
        </button>
      </aside>
      <div className="main">
        <header className="top">
          <img className="top-logo" src={asset('/img/selo-64.png')} alt="" width={30} height={30} />
          <h1>{m.id === 'inicio' ? SITE_NAME : m.n}</h1>
          <button type="button" className="me-btn" onClick={() => setPerfil(true)} aria-label={`Perfil: ${nameOf(role)}, ${roleOf(role).n}. Trocar`}>
            <span className="avatar" aria-hidden="true">{nameOf(role)[0]}</span>
          </button>
        </header>
        {tabs.length > 1 && (
          <div className="tabs" role="tablist" aria-label={m.n}>
            {tabs.map((t) => <button key={t.id} type="button" role="tab" aria-selected={t.id === tab.id} className={t.id === tab.id ? 'on' : ''} onClick={() => nav(`${m.id}/${t.id}`)}>{t.n}</button>)}
          </div>
        )}
        <main className="content" key={`${role}/${m.id}/${tab.id}/${route.id}`}>
          <Tela mod={m.id} tab={tab.id} id={route.id} />
        </main>
      </div>
      <nav className="bnav" aria-label="Navegação">
        {main.map((x) => <button key={x.id} type="button" className={x.id === m.id ? 'on' : ''} aria-current={x.id === m.id ? 'page' : undefined} onClick={() => go(x.id)}><Ic n={x.ic} /><span>{x.short}</span>{badge(x.id)}</button>)}
        {rest.length > 0 && <button type="button" className={rest.some((x) => x.id === m.id) ? 'on' : ''} aria-expanded={mais} onClick={() => setMais(!mais)}><Ic n="more" /><span>Mais</span></button>}
      </nav>
      {mais && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Mais módulos" onClick={(e) => { if (e.target === e.currentTarget) setMais(false); }}>
          <div className="sheet">
            <div className="sheet-h"><b>Mais módulos</b><Btn k="sm" onClick={() => setMais(false)}>Fechar</Btn></div>
            <div className="more">{rest.map((x) => <button key={x.id} type="button" className={x.id === m.id ? 'on' : ''} onClick={() => go(x.id)}><Ic n={x.ic} />{x.n}</button>)}</div>
          </div>
        </div>
      )}
      {perfil && <Perfil onClose={() => setPerfil(false)} />}
      <Compartilhar />
      <div className={'toast' + (ui.toast ? ' on' : '')} role="status" aria-live="polite">{ui.toast}</div>
    </div>
  );
}

export default function App() {
  return <Provider><Shell /></Provider>;
}
