'use client';
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { load, reducer, seed, STORE_KEY, type Action, type State } from '@/lib/store';
import type { RoleId } from '@/lib/model';

/* Estado: um armazenamento externo simples, salvo no aparelho. */
const SEED = seed();
let state: State = SEED;
let ready = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
function get(): State {
  if (!ready && typeof window !== 'undefined') {
    ready = true;
    try { state = load(window.localStorage.getItem(STORE_KEY)); } catch { state = SEED; }
  }
  return state;
}
export function dispatch(a: Action) {
  const next = reducer(get(), a);
  if (next === state) return;
  state = next;
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* sem armazenamento */ }
  emit();
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/* Relógio: real, com um deslocamento opcional para demonstração (?agora=AAAA-MM-DDTHH:MM). */
let skew = 0;
let skewRead = false;
let nowVal = 0;
const BUILD_NOW = Date.parse('2026-12-14T23:00:00Z');
function readNow() {
  if (!skewRead && typeof window !== 'undefined') {
    skewRead = true;
    const q = new URLSearchParams(window.location.search).get('agora');
    const t = q ? Date.parse(q + ':00-03:00') : NaN;
    if (!Number.isNaN(t)) skew = t - Date.now();
  }
  const v = Math.floor((Date.now() + skew) / 15000) * 15000;
  if (v !== nowVal) nowVal = v;
  return nowVal;
}
const subNow = (f: () => void) => { const i = window.setInterval(f, 5000); subs.add(f); return () => { window.clearInterval(i); subs.delete(f); }; };
export function setAgora(ms: number | null) { skew = ms === null ? 0 : ms - Date.now(); emit(); }
export const simulando = () => skew !== 0;

/* Rota: fica no hash, para o botão voltar do aparelho funcionar. */
const subHash = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
const getHash = () => window.location.hash;
export interface Route { mod: string; tab: string; id: string }
export function parse(h: string): Route {
  const [mod = '', tab = '', id = ''] = h.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return { mod: mod || 'inicio', tab, id };
}
export function nav(path: string) { window.location.hash = '#/' + path; window.scrollTo(0, 0); }
export function voltar(fallback: string) { if (window.history.length > 1) window.history.back(); else nav(fallback); }

/* Avisos rápidos e folha de compartilhar. */
export interface Ui { toast: string; share: { t: string; url: string } | null }
let ui: Ui = { toast: '', share: null };
let toastT = 0;
export function toast(t: string) {
  ui = { ...ui, toast: t }; emit();
  window.clearTimeout(toastT);
  toastT = window.setTimeout(() => { ui = { ...ui, toast: '' }; emit(); }, 2600);
}
export function fecharShare() { ui = { ...ui, share: null }; emit(); }
export async function copiar(t: string, ok = 'Link copiado') {
  try { await navigator.clipboard.writeText(t); toast(ok); } catch {
    const ta = document.createElement('textarea');
    ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(ok); } catch { toast('Não foi possível copiar'); }
    ta.remove();
  }
}
export async function compartilhar(t: string, url: string) {
  if (typeof navigator.share === 'function') {
    try { await navigator.share({ title: t, text: t, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
  }
  ui = { ...ui, share: { t, url } }; emit();
}
const SEED_UI: Ui = { toast: '', share: null };

interface Ctx { s: State; role: RoleId; now: number; route: Route; ui: Ui }
const C = createContext<Ctx | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const s = useSyncExternalStore(sub, get, () => SEED);
  const now = useSyncExternalStore(subNow, readNow, () => BUILD_NOW);
  const hash = useSyncExternalStore(subHash, getHash, () => '');
  const u = useSyncExternalStore(sub, () => ui, () => SEED_UI);
  return <C.Provider value={{ s, role: s.role, now, route: parse(hash), ui: u }}>{children}</C.Provider>;
}
export function useApp(): Ctx {
  const c = useContext(C);
  if (!c) throw new Error('Provider ausente');
  return c;
}
