'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { ROLES, type RoleId } from '@/lib/data';
import { initialState, loadState, reducer, saveState, type Action, type DemoState } from '@/lib/store';

interface Ctx {
  role: RoleId;
  setRole: (r: RoleId) => void;
  demo: DemoState;
  dispatch: (a: Action) => void;
}

const AppCtx = createContext<Ctx | null>(null);
const ROLE_KEY = 'missao-perfil';

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleId>('admin');
  const [demo, rawDispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Lê o que ficou guardado neste navegador, logo depois da hidratação
    const id = window.requestAnimationFrame(() => {
      restore(loadState(), rawDispatch);
      try {
        const r = window.localStorage.getItem(ROLE_KEY) as RoleId | null;
        if (r && ROLES.some((x) => x.id === r)) setRoleState(r);
      } catch {
        /* sem armazenamento */
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(demo);
  }, [demo, hydrated]);

  const setRole = useCallback((r: RoleId) => {
    setRoleState(r);
    try {
      window.localStorage.setItem(ROLE_KEY, r);
    } catch {
      /* sem armazenamento */
    }
  }, []);

  const value = useMemo(() => ({ role, setRole, demo, dispatch: rawDispatch }), [role, setRole, demo]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

// Reaplica o estado salvo por meio das próprias ações, para nunca aceitar um estado impossível.
function restore(s: DemoState, d: (a: Action) => void) {
  if (s.present) d({ type: 'present' });
  Object.entries(s.rsvp ?? {}).forEach(([event, value]) => {
    if (value === 'p' || value === 'i' || value === 'n') d({ type: 'rsvp', event, value });
  });
  if (s.denied) d({ type: 'deny' });
  if (s.appeal) d({ type: 'appeal' });
  if (!s.denied && s.dem >= 6) d({ type: 'bless' });
  if (!s.denied && s.dem >= 7) d({ type: 'pay' });
  if (!s.denied && s.dem >= 8) d({ type: 'receive' });
  if (s.accepted) d({ type: 'accept' });
  if (s.declined) d({ type: 'decline' });
  if (s.books === 'ok' || s.books === 'no') d({ type: 'books', value: s.books });
  if (s.itens?.suco) d({ type: 'take', item: 'suco' });
  if (s.itens?.pao) d({ type: 'take', item: 'pao' });
  if (Number.isInteger(s.song)) d({ type: 'song', delta: s.song - initialState.song });
  if (Number.isFinite(s.size)) d({ type: 'size', delta: s.size - initialState.size });
  (Array.isArray(s.done) ? s.done : []).forEach((task) => typeof task === 'string' && d({ type: 'toggleTask', task }));
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp fora do AppProvider');
  return c;
}
