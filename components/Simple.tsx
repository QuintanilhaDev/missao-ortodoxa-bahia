'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AREAS, DEST_IDS, areaById, areaLocked, type DestId } from '@/lib/data';
import { IS_DEMO, SITE_NAME } from '@/lib/site';
import { AreaContent } from './AreaContent';
import { useApp } from './context';
import { RolePicker } from './RolePicker';

const isDest = (h: string): h is DestId => (DEST_IDS as string[]).includes(h);

/** Versão simples: sem cena 3D. Pensada para celular e para quem prefere menos movimento. */
export default function Simple() {
  const { role } = useApp();
  const [dest, setDest] = useState<DestId | null>(null);
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const lastBtn = useRef<HTMLElement | null>(null);

  const open = useCallback((d: DestId, from?: HTMLElement | null) => {
    lastBtn.current = from ?? null;
    setClosing(false);
    setDest(d);
    history.replaceState(null, '', `#${d}`);
  }, []);
  const close = useCallback(() => {
    setClosing(true);
    history.replaceState(null, '', location.pathname + location.search);
    window.setTimeout(() => {
      setDest(null);
      setClosing(false);
      lastBtn.current?.focus();
    }, 300);
  }, []);

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (isDest(h)) {
        setClosing(false);
        setDest(h);
      } else setDest(null);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('sheet-open', !!dest);
    if (dest) sheetRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dest && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('sheet-open');
    };
  }, [dest, close]);

  const area = dest ? areaById(dest) : null;

  return (
    <div className="simple" data-open={dest ? 'true' : 'false'}>
      <header className="s-top">
        <img className="s-seal" src="/img/selo-192.png" alt="" width={44} height={44} />
        <div className="brand"><b>{SITE_NAME}</b><span>Sistema da Missão</span></div>
        <RolePicker compact />
      </header>

      <main className="s-main" aria-hidden={!!dest}>
        <div className="s-stage">
          <div className="s-apse" aria-hidden="true"><i /><i /><i /></div>
          <div className="s-ray" aria-hidden="true" />
          <div className="s-paint">
            <img src="/img/saints-1100.webp" alt="Ícone de cinco santos padres da Igreja ao redor de um livro aberto" width={1100} height={592} />
            {AREAS.map((a, i) => (
              <button
                key={a.id}
                type="button"
                className={`s-dot${areaLocked(a, role) ? ' locked' : ''}`}
                style={{ left: `${a.anchor[0] * 100}%`, top: `${a.anchor[1] * 100}%`, ['--i' as string]: i, ['--hue' as string]: a.hue }}
                aria-label={`${a.title} — ${a.saint}`}
                data-area={a.id}
                onClick={(e) => open(a.id, e.currentTarget)}
              >
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
          <div className="s-candles" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        </div>

        <section className="s-copy">
          <p className="eyebrow">Igreja Ortodoxa Grega · Salvador</p>
          <h1>Sistema da Missão</h1>
          <p className="lede">Catequese, cronograma, ágapes, recursos, finanças e coro em um só lugar. Toque em um santo para entrar.</p>
          {IS_DEMO ? <span className="demo-tag">Demonstração · dados fictícios</span> : null}
        </section>

        <nav className="s-list" aria-label="Áreas do sistema">
          {AREAS.map((a, i) => {
            const locked = areaLocked(a, role);
            return (
              <button key={a.id} type="button" className={`s-card${locked ? ' locked' : ''}`} style={{ ['--i' as string]: i, ['--hue' as string]: a.hue }} data-area={a.id} onClick={(e) => open(a.id, e.currentTarget)}>
                <span className="s-face"><img src={`/img/rosto-${a.saintKey}.webp`} alt="" width={64} height={64} loading="lazy" /><em>{i + 1}</em></span>
                <span className="s-card-txt"><b>{a.title}</b><small>{a.kicker}</small><i>{a.saint}</i></span>
                <span className={locked ? 'hot-lock' : 's-arrow'} aria-label={locked ? 'fechada para este perfil' : undefined} aria-hidden={locked ? undefined : true} />
              </button>
            );
          })}
        </nav>
        <footer className="s-foot">Missão Ortodoxa da Bahia · projeto voluntário, de uso interno</footer>
      </main>

      {dest && area ? (
        <section className={`sheet${closing ? ' closing' : ''}`} ref={sheetRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={area.title} style={{ ['--hue' as string]: area.hue }}>
          <header className="sheet-head">
            <button type="button" className="back" onClick={close} aria-label="Voltar"><span aria-hidden="true">←</span></button>
            <div>
              <p className="eyebrow">{area.place}</p>
              <h2>{area.title}</h2>
            </div>
            <img className="sheet-face" src={`/img/rosto-${area.saintKey}.webp`} alt={area.saint} width={48} height={48} />
          </header>
          <div className="sheet-body">
            <AreaContent key={dest} area={dest} onGoto={(d) => open(d)} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
