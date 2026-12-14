'use client';
import type { ReactNode } from 'react';
import { nav, voltar } from './ctx';

const ICONS: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10',
  book: 'M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11',
  cal: 'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',
  check: 'M4.5 12.5 9.5 17.5 19.5 6.5',
  box: 'M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  cup: 'M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9.5h2a2 2 0 0 1 0 4h-2M4 20.5h13',
  note: 'M9 18V5.5l10-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 3.5 6',
  coin: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7v10M14.5 9.3c-.5-.8-1.4-1.3-2.5-1.3-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.5-2.5-1.3',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  back: 'M14.5 5.5 8 12l6.5 6.5',
  lock: 'M6 10.5h12V20H6zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  play: 'M8 5.5v13l11-6.5z',
  share: 'M12 15V4M8 7.5 12 4l4 3.5M5 12.5V20h14v-7.5',
  down: 'M12 4v11M8 11.5 12 15l4-3.5M5 19.5h14',
  open: 'M10 5H5v14h14v-5M13 4.5h6.5V11M19 5l-8.5 8.5',
  copy: 'M9 9h10.5v10.5H9zM5 15V4.5h10',
  sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8',
  cross: 'M12 3v18M7 8h10M9 15.5l6 2',
};
export function Ic({ n, s = 20 }: { n: string; s?: number }) {
  return (
    <svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
      <path d={ICONS[n] || ICONS.more} />
    </svg>
  );
}

export const Chip = ({ children, k = '' }: { children: ReactNode; k?: '' | 'hi' | 'ok' | 'warn' }) => <span className={'chip ' + k}>{children}</span>;
export const Hint = ({ children }: { children: ReactNode }) => <p className="hint">{children}</p>;
export const Sec = ({ children, n }: { children: ReactNode; n?: number }) => <h3 className="sec">{children}{n ? <span>{n}</span> : null}</h3>;
export const Empty = ({ children }: { children: ReactNode }) => <div className="card empty">{children}</div>;
export const Lbl = ({ children }: { children: ReactNode }) => <span className="lbl">{children}</span>;

/** Cartão de destaque: o que pede a atenção de quem está usando agora. */
export function Hero({ tag, t, children, onClick }: { tag: string; t: string; children?: ReactNode; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={'hero' + (onClick ? ' tap' : '')} {...(onClick ? { type: 'button' as const, onClick } : {})}>
      <span className="hero-tag">{tag}</span>
      <strong className="hero-t">{t}</strong>
      {children}
    </Tag>
  );
}
export function Card({ children, onClick, cls = '', label }: { children: ReactNode; onClick?: () => void; cls?: string; label?: string }) {
  if (onClick) return <button type="button" className={'card tap ' + cls} onClick={onClick} aria-label={label}>{children}</button>;
  return <div className={'card ' + cls}>{children}</div>;
}
export function Btn({ children, onClick, k = '', disabled, href, download, ext, label }: {
  children: ReactNode; onClick?: () => void; k?: string; disabled?: boolean; href?: string; download?: boolean | string; ext?: boolean; label?: string;
}) {
  if (href) return <a className={'btn ' + k} href={href} download={download} aria-label={label} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
  return <button type="button" className={'btn ' + k} onClick={onClick} disabled={disabled} aria-label={label}>{children}</button>;
}
export const Back = ({ to, children = 'Voltar' }: { to: string; children?: ReactNode }) => (
  <button type="button" className="back" onClick={() => voltar(to)}><Ic n="back" s={16} />{children}</button>
);
export const Go = ({ to, children, k = '' }: { to: string; children: ReactNode; k?: string }) => (
  <button type="button" className={'btn ' + k} onClick={() => nav(to)}>{children}</button>
);
export function Seg<T extends string>({ v, opts, on, label }: { v: T; opts: [T, string][]; on: (x: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {opts.map(([k, n]) => <button key={k} type="button" className={v === k ? 'on' : ''} aria-pressed={v === k} onClick={() => on(k)}>{n}</button>)}
    </div>
  );
}
export function Field({ l, children }: { l: string; children: ReactNode }) {
  return <label className="field"><span className="lbl">{l}</span>{children}</label>;
}
/** Linha do tempo em etapas. */
export function Steps({ items }: { items: { n: string; st: 'done' | 'now' | 'todo' }[] }) {
  return (
    <ol className="steps">
      {items.map((x) => <li key={x.n} className={x.st} aria-current={x.st === 'now' ? 'step' : undefined}><i />{x.n}</li>)}
    </ol>
  );
}
