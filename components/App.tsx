'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { AppProvider } from './context';
import Simple from './Simple';

const Cinema = dynamic(() => import('./Cinema'), { ssr: false });

type Mode = 'pending' | 'cinema' | 'simple';

function pickMode(): { mode: Mode; fast: boolean } {
  const q = new URLSearchParams(location.search);
  const fast = q.get('rapido') === '1';
  const forced = q.get('modo');
  if (forced === 'simples') return { mode: 'simple', fast };
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }
  if (!webgl) return { mode: 'simple', fast };
  if (forced === 'cinema') return { mode: 'cinema', fast };
  const wide = window.matchMedia('(min-width: 960px) and (min-height: 560px)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  return { mode: wide && fine ? 'cinema' : 'simple', fast };
}

export default function App() {
  const [mode, setMode] = useState<Mode>('pending');
  const [fast, setFast] = useState(false);

  useEffect(() => {
    const apply = () => {
      const m = pickMode();
      setFast(m.fast);
      setMode((cur) => (cur === 'simple' && m.mode === 'cinema' && failed.current ? 'simple' : m.mode));
    };
    apply();
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(apply, 250);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(t);
    };
  }, []);

  const onFail = useCallback(() => {
    failed.current = true;
    setMode('simple');
  }, []);

  return (
    <AppProvider>
      <div className="app" data-mode={mode}>
        {mode === 'cinema' ? <Cinema fast={fast} onFail={onFail} /> : null}
        {mode === 'simple' ? <Simple /> : null}
        {mode === 'pending' ? <div className="boot" aria-hidden="true"><img src="/img/selo-192.png" alt="" width={96} height={96} /></div> : null}
      </div>
    </AppProvider>
  );
}

const failed = { current: false };
