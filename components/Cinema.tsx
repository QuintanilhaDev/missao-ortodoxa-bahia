'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AREAS, DEST_IDS, areaLocked, type AreaId, type DestId } from '@/lib/data';
import { createChurch, type ChurchHandle } from '@/lib/scene/church';
import { SITE_NAME, IS_DEMO } from '@/lib/site';
import { AreaContent } from './AreaContent';
import { useApp } from './context';
import { RolePicker } from './RolePicker';

type Phase = 'loading' | 'intro' | 'hero' | 'travel' | 'area';

const DEST_META = Object.fromEntries(AREAS.map((a) => [a.id, { title: a.title, place: a.place, saint: a.saint, side: a.id === 'coro' || a.id === 'mesa' ? 'left' : 'right' }])) as Record<DestId, { title: string; place: string; saint: string; side: 'left' | 'right' }>;

// altura extra de cada botão, para que vizinhos nunca se encostem
const LIFT = [40, 0, 30, 0, 36];

const isDest = (h: string): h is DestId => (DEST_IDS as string[]).includes(h);

declare global {
  interface Window { __missao?: { phase: Phase; dest: DestId | null; debug: () => Record<string, unknown> } }
}

export default function Cinema({ fast, onFail }: { fast: boolean; onFail: () => void }) {
  const { role } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ChurchHandle | null>(null);
  const hotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sealRef = useRef<HTMLButtonElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const phaseRef = useRef<Phase>('loading');
  const destRef = useRef<DestId | null>(null);
  const queued = useRef<DestId | 'hero' | null>(null);
  const spin = useRef({ a: 0, tx: 0, ty: 0 });

  const [phase, setPhaseState] = useState<Phase>('loading');
  const [dest, setDestState] = useState<DestId | null>(null);
  const [progress, setProgress] = useState(0);
  const [hover, setHover] = useState<AreaId | null>(null);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    if (window.__missao) window.__missao.phase = p;
    setPhaseState(p);
  }, []);
  const setDest = useCallback((d: DestId | null) => {
    destRef.current = d;
    if (window.__missao) window.__missao.dest = d;
    setDestState(d);
  }, []);

  const go = useCallback((target: DestId | 'hero') => {
    const run = async (to: DestId | 'hero'): Promise<void> => {
      const sc = sceneRef.current;
      if (!sc) return;
      const p = phaseRef.current;
      if (p === 'loading' || p === 'intro' || p === 'travel') {
        queued.current = to;
        if (p === 'intro') sc.skipIntro();
        return;
      }
      if ((to === 'hero' && p === 'hero') || (to !== 'hero' && p === 'area' && destRef.current === to)) return;
      setHover(null);
      sc.setHover(null);
      setPhase('travel');
      setDest(to === 'hero' ? null : to);
      await sc.travelTo(to);
      if (sceneRef.current !== sc) return;
      const next = queued.current;
      queued.current = null;
      if (to === 'hero') {
        setPhase('hero');
        history.replaceState(null, '', location.pathname + location.search);
      } else {
        setPhase('area');
        history.replaceState(null, '', `#${to}`);
      }
      if (next && next !== to) await run(next);
    };
    return run(target);
  }, [setDest, setPhase]);

  // monta a cena
  useEffect(() => {
    const canvas = canvasRef.current!;
    let sc: ChurchHandle;
    let dead = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      sc = createChurch({
        canvas,
        fast,
        reducedMotion: reduced,
        onProgress: (p) => setProgress(p),
        onFrame: (anchors, speed) => {
          for (let i = 0; i < anchors.length; i++) {
            const el = hotRefs.current[i];
            if (el) el.style.transform = `translate3d(${anchors[i].x.toFixed(1)}px, ${anchors[i].y.toFixed(1)}px, 0)`;
          }
          const s = spin.current;
          s.a += Math.min(speed, 12) * 1.6;
          if (speed < 0.05) s.a += (Math.round(s.a / 360) * 360 - s.a) * 0.08;
          if (sealRef.current) sealRef.current.style.setProperty('--spin', `${s.a.toFixed(1)}deg`);
        },
      });
    } catch {
      onFail();
      return;
    }
    sceneRef.current = sc;
    window.__missao = { phase: 'loading', dest: null, debug: sc.debug };
    const initial = location.hash.slice(1);
    sc.ready
      .then(async () => {
        if (dead) return;
        setProgress(1);
        setPhase('intro');
        await sc.playIntro(fast || isDest(initial) || sessionStorage.getItem('missao-intro') === '1');
        if (dead) return;
        try {
          sessionStorage.setItem('missao-intro', '1');
        } catch {
          /* sem armazenamento */
        }
        setPhase('hero');
        const next = queued.current ?? (isDest(initial) ? initial : null);
        queued.current = null;
        if (next && next !== 'hero') void go(next);
      })
      .catch(() => !dead && onFail());
    return () => {
      dead = true;
      sc.dispose();
      sceneRef.current = null;
      delete window.__missao;
    };
  }, [fast, onFail, setPhase, go]);

  useEffect(() => {
    if (window.__missao) {
      window.__missao.phase = phase;
      window.__missao.dest = dest;
    }
  }, [phase, dest]);

  // ponteiro: paralaxe, luz do cursor e inclinação do selo
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      sceneRef.current?.setPointer(nx, ny);
      if (lightRef.current) lightRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const seal = sealRef.current;
      if (seal) {
        const r = seal.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        seal.style.setProperty('--tx', `${(dx * 46).toFixed(2)}deg`);
        seal.style.setProperty('--ty', `${(-dy * 46).toFixed(2)}deg`);
        seal.style.setProperty('--sx', `${(50 + dx * 160).toFixed(1)}%`);
        seal.style.setProperty('--sy', `${(50 + dy * 160).toFixed(1)}%`);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // teclado e histórico
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      if (e.key === 'Escape') void go('hero');
      else if (/^[1-5]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) void go(AREAS[+e.key - 1].id);
    };
    const onHash = () => {
      const h = location.hash.slice(1);
      void go(isDest(h) ? h : 'hero');
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
    };
  }, [go]);

  // foco vai para o painel ao chegar
  useEffect(() => {
    if (phase === 'area') panelRef.current?.focus({ preventScroll: true });
  }, [phase, dest]);

  const onHot = (id: AreaId | null) => {
    setHover(id);
    sceneRef.current?.setHover(id);
  };

  const meta = dest ? DEST_META[dest] : null;
  const showPanel = phase === 'area' && dest;

  return (
    <div className="cinema" data-phase={phase} data-dest={dest ?? ''} data-side={meta?.side ?? ''} onClick={() => phase === 'intro' && sceneRef.current?.skipIntro()}>
      <canvas ref={canvasRef} className="stage" aria-hidden="true" />
      <div className="scrim" aria-hidden="true" />
      <div className="cursor-light" ref={lightRef} aria-hidden="true" />
      <div className="bars" aria-hidden="true"><i /><i /></div>

      <header className="top">
        <button
          ref={sealRef}
          type="button"
          className="seal"
          aria-label="Voltar à pintura dos santos"
          onClick={(e) => { e.stopPropagation(); void go('hero'); }}
          onPointerEnter={() => sceneRef.current?.setLogoHover(true)}
          onPointerLeave={() => sceneRef.current?.setLogoHover(false)}
          onFocus={() => sceneRef.current?.setLogoHover(true)}
          onBlur={() => sceneRef.current?.setLogoHover(false)}
        >
          <span className="coin"><img src="/img/selo-192.png" alt="" width={192} height={192} draggable={false} /><i /></span>
        </button>
        <div className="brand">
          <b>{SITE_NAME}</b>
          <span>Sistema da Missão</span>
        </div>
        <div className="top-right">
          {IS_DEMO ? <span className="demo-tag" title="Nomes, datas e números são exemplos">Demonstração · dados fictícios</span> : null}
          <RolePicker />
        </div>
      </header>

      <div className="loader" aria-live="polite">
        <div className="loader-line"><i style={{ transform: `scaleX(${progress})` }} /></div>
        <span>{phase === 'loading' ? 'Abrindo as portas' : ''}</span>
      </div>
      <div className="skip" aria-hidden="true">Clique para pular</div>

      <section className="hero-copy" aria-hidden={phase !== 'hero'}>
        <p className="eyebrow">Igreja Ortodoxa Grega · Salvador</p>
        <h1><span>Sistema</span> <span>da</span> <span>Missão</span></h1>
        <p className="lede">Catequese, cronograma, ágapes, recursos, finanças e coro em um só lugar. Escolha um santo para entrar.</p>
      </section>
      <p className="hint-keys" aria-hidden="true"><kbd>1</kbd>–<kbd>5</kbd> entram · <kbd>Esc</kbd> volta</p>

      <nav className="hotspots" aria-label="Áreas do sistema" aria-hidden={phase !== 'hero'}>
        {AREAS.map((a, i) => {
          const locked = areaLocked(a, role);
          return (
            <div key={a.id} className="hot" ref={(el) => { hotRefs.current[i] = el; }} style={{ ['--i' as string]: i, ['--hue' as string]: a.hue, ['--lift' as string]: `${LIFT[i]}px` }}>
              <button
                type="button"
                className={`hot-btn${hover === a.id ? ' on' : ''}${locked ? ' locked' : ''}`}
                tabIndex={phase === 'hero' ? 0 : -1}
                data-area={a.id}
                onClick={(e) => { e.stopPropagation(); void go(a.id); }}
                onPointerEnter={() => onHot(a.id)}
                onPointerLeave={() => onHot(null)}
                onFocus={() => onHot(a.id)}
                onBlur={() => onHot(null)}
              >
                <span className="hot-n">{i + 1}</span>
                <span className="hot-txt"><b>{a.title}</b><small>{a.saint}</small></span>
                {locked ? <span className="hot-lock" aria-label="fechada para este perfil" /> : null}
                <span className="hot-more">{a.kicker}</span>
              </button>
              <i className="hot-line" aria-hidden="true" />
            </div>
          );
        })}
      </nav>

      <div className="title-card" aria-hidden="true">
        {phase === 'travel' ? (
          <div key={dest ?? 'hero'}>
            <span>{meta ? meta.place : 'A pintura'}</span>
            <strong>{meta ? meta.title : 'Os Santos Padres'}</strong>
          </div>
        ) : null}
      </div>

      {showPanel && meta ? (
        <aside className="panel" ref={panelRef} tabIndex={-1} aria-label={meta.title} key={dest} onClick={(e) => e.stopPropagation()}>
          <header className="panel-head">
            <div>
              <p className="eyebrow">{meta.place}</p>
              <h2>{meta.title}</h2>
              <p className="saint">{meta.saint}</p>
            </div>
            <button type="button" className="close" onClick={() => void go('hero')} aria-label="Voltar à pintura"><span aria-hidden="true">×</span></button>
          </header>
          <div className="panel-body">
            <AreaContent key={dest} area={dest} onGoto={(d) => void go(d)} />
          </div>
        </aside>
      ) : null}

      <nav className="dock" aria-label="Ir para outra área" aria-hidden={phase !== 'area'}>
        <button type="button" className="dock-home" tabIndex={phase === 'area' ? 0 : -1} onClick={() => void go('hero')}>← Santos</button>
        {AREAS.map((a) => (
          <button key={a.id} type="button" tabIndex={phase === 'area' ? 0 : -1} className={dest === a.id ? 'on' : ''} aria-current={dest === a.id ? 'page' : undefined} onClick={() => void go(a.id)} title={a.saint}>
            <img src={`/img/rosto-${a.saintKey}.webp`} alt="" width={28} height={28} />
            <span>{a.title}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
