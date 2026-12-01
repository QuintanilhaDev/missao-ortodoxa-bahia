'use client';

import { useEffect, useRef, useState } from 'react';
import { ROLES, accessSummary } from '@/lib/data';
import { useApp } from './context';

export function RolePicker({ compact = false }: { compact?: boolean }) {
  const { role, setRole } = useApp();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const cur = ROLES.find((r) => r.id === role)!;
  const sum = accessSummary(role);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        root.current?.querySelector<HTMLButtonElement>('.role-btn')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  return (
    <div className={`role${open ? ' open' : ''}${compact ? ' compact' : ''}`} ref={root}>
      <button type="button" className="role-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="role-lbl">Ver como</span>
        <b>{cur.name}</b>
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {open ? (
        <div className="role-pop" role="menu" aria-label="Ver o sistema como">
          {ROLES.map((r) => (
            <button key={r.id} type="button" role="menuitemradio" aria-checked={r.id === role} className={r.id === role ? 'on' : ''} onClick={() => { setRole(r.id); setOpen(false); }}>
              <b>{r.name}</b>
              <span>{r.sub}</span>
            </button>
          ))}
          <p className="role-sum">{cur.name} acessa {sum.mods} de {sum.totalMods} módulos e {sum.abas} de {sum.totalAbas} abas.</p>
        </div>
      ) : null}
    </div>
  );
}
