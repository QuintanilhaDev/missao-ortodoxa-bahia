// Estado da demonstração: tudo acontece no navegador, com dados fictícios.
import { SONGS, type RoleId } from './data';

export type Rsvp = 'p' | 'i' | 'n';
export const RSVP_LABEL: Record<Rsvp, string> = { p: 'Provável', i: 'Improvável', n: 'Não vou poder ir' };

export interface DemoState {
  present: boolean;
  rsvp: Record<string, Rsvp>;
  dem: number; // etapa atual da demanda de exemplo (índice em DEMAND_STEPS)
  denied: boolean;
  appeal: boolean;
  payTask: boolean;
  accepted: boolean;
  declined: boolean;
  books: '' | 'ok' | 'no';
  newDem: boolean;
  itens: { suco: string; pao: string };
  song: number;
  size: number;
  done: string[];
}

export const initialState: DemoState = {
  present: false,
  rsvp: {},
  dem: 5,
  denied: false,
  appeal: false,
  payTask: false,
  accepted: false,
  declined: false,
  books: '',
  newDem: false,
  itens: { suco: '', pao: '' },
  song: 2,
  size: 26,
  done: [],
};

export type Action =
  | { type: 'present' }
  | { type: 'rsvp'; event: string; value: Rsvp }
  | { type: 'bless' }
  | { type: 'deny' }
  | { type: 'pay' }
  | { type: 'receive' }
  | { type: 'appeal' }
  | { type: 'accept' }
  | { type: 'decline' }
  | { type: 'books'; value: 'ok' | 'no' }
  | { type: 'toggleNewDem' }
  | { type: 'take'; item: 'suco' | 'pao' }
  | { type: 'song'; delta: number }
  | { type: 'size'; delta: number }
  | { type: 'toggleTask'; task: string }
  | { type: 'resetDemand' }
  | { type: 'resetAll' };

export const MIN_SIZE = 18;
export const MAX_SIZE = 40;

export function reducer(s: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'present':
      return { ...s, present: true };
    case 'rsvp':
      return { ...s, rsvp: { ...s.rsvp, [a.event]: a.value } };
    case 'bless':
      return s.dem === 5 && !s.denied ? { ...s, dem: 6 } : s;
    case 'deny':
      return s.dem === 5 && !s.denied ? { ...s, denied: true } : s;
    case 'pay':
      return s.dem === 6 && !s.denied ? { ...s, dem: 7, payTask: true } : s;
    case 'receive':
      return s.dem === 7 && !s.denied ? { ...s, dem: 8 } : s;
    case 'appeal':
      return s.denied ? { ...s, appeal: true } : s;
    case 'accept':
      return s.declined ? s : { ...s, accepted: true };
    case 'decline':
      return s.accepted ? s : { ...s, declined: true };
    case 'books':
      return { ...s, books: a.value };
    case 'toggleNewDem':
      return { ...s, newDem: !s.newDem };
    case 'take':
      return s.itens[a.item] ? s : { ...s, itens: { ...s.itens, [a.item]: 'você' } };
    case 'song':
      return { ...s, song: (((s.song + a.delta) % SONGS.length) + SONGS.length) % SONGS.length };
    case 'size':
      return { ...s, size: Math.max(MIN_SIZE, Math.min(MAX_SIZE, s.size + a.delta)) };
    case 'toggleTask':
      return { ...s, done: s.done.includes(a.task) ? s.done.filter((t) => t !== a.task) : [...s.done, a.task] };
    case 'resetDemand':
      return { ...s, dem: 5, denied: false, appeal: false, payTask: false };
    case 'resetAll':
      return initialState;
    default:
      return s;
  }
}

const DEM_STATUS: Record<number, string> = {
  5: 'aguardando a bênção',
  6: 'aguardando pagamento',
  7: 'a caminho',
  8: 'recebida na missão',
};
export const demandStatus = (s: DemoState) =>
  s.denied ? (s.appeal ? 'apelação enviada' : 'bênção negada') : DEM_STATUS[s.dem];

export type StepState = 'done' | 'now' | 'x' | '';
export function stepState(s: DemoState, i: number): StepState {
  if (s.denied && i === 5) return 'x';
  if (i < s.dem) return 'done';
  if (i === s.dem && !s.denied) return 'now';
  return '';
}

export function tasksFor(role: RoleId, s: DemoState): string[] {
  const base: Partial<Record<RoleId, string[]>> = {
    admin: ['Revisar as leituras propostas para a dúvida de Pedro'],
    catequista: ['Revisar as leituras propostas para a dúvida de Ana'],
    padre: ['Agendar o batismo de Lucas'],
    membro: ['Ajudar a montar o ágape de domingo'],
    coro: ['Ensaiar o Hino Querubínico'],
    orcamentista: ['Cotar o turíbulo em 3 empresas'],
  };
  let t = base[role] ?? [];
  if (role === 'admin') {
    if (s.dem === 5 && !s.denied) t = ['Consultar o Padre e registrar a bênção do turíbulo', ...t];
    if (s.payTask) t = ['Lançar na planilha de fluxo de caixa: turíbulo novo', ...t];
  }
  return t;
}

export function pendingFor(role: RoleId, s: DemoState): string[] {
  switch (role) {
    case 'admin':
      return ['1 demanda para analisar', ...(s.dem === 5 && !s.denied ? ['1 bênção para registrar'] : []), '1 leitura para revisar'];
    case 'catequista':
      return ['3 dúvidas abertas', '1 leitura para revisar'];
    case 'padre':
      return ['1 batismo para agendar'];
    case 'orcamentista':
      return s.accepted || s.declined ? [] : ['1 demanda para aceitar'];
    case 'catecumeno':
      return s.present ? [] : ['Aula de hoje às 14h'];
    case 'membro':
      return s.dem === 7 && !s.denied ? ['Confirmar a chegada do turíbulo'] : [];
    default:
      return [];
  }
}

/** Pessoas prováveis no ágape: nasce das confirmações da Liturgia. */
export const agapeCount = (s: DemoState) => 18 + (s.rsvp.lit === 'p' ? 1 : 0);

export function rsvpCounts(base: [number, number, number], mine?: Rsvp): [number, number, number] {
  return [base[0] + (mine === 'p' ? 1 : 0), base[1] + (mine === 'i' ? 1 : 0), base[2] + (mine === 'n' ? 1 : 0)];
}

const KEY = 'missao-demo-v1';
export function loadState(): DemoState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed, itens: { ...initialState.itens, ...(parsed.itens ?? {}) } };
  } catch {
    return initialState;
  }
}
export function saveState(s: DemoState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
}
