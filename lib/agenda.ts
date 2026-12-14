import { ENDERECO, FESTAS, MOVEIS, SITE_NAME, TEMAS, type RoleId } from './model';

/** Salvador não tem horário de verão: UTC−3 o ano todo. */
export const TZ = 'America/Bahia';
const OFF = 3 * 3600_000;
const DAY = 86_400_000;
/** Primeiro sábado do ciclo de catequese. */
export const CICLO_INICIO = '2026-10-17';
export const DUR_MIN = 90;

export type Turma = 's' | 'd';
export interface Sessao {
  id: string; tema: string; n: string; turma: Turma; cat: RoleId; catNome: string;
  ini: number; fim: number; date: string; hora: string; link: string;
}

const p2 = (n: number) => String(n).padStart(2, '0');
/** Instante (ms) de uma data e hora locais de Salvador. */
export const local = (date: string, h: number, m = 0) => Date.parse(`${date}T${p2(h)}:${p2(m)}:00Z`) + OFF;
/** Data local (AAAA-MM-DD) de um instante. */
export const dateOf = (ms: number) => new Date(ms - OFF).toISOString().slice(0, 10);
export const addDays = (date: string, n: number) => new Date(Date.parse(date + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
export const weekday = (date: string) => new Date(date + 'T00:00:00Z').getUTCDay();
const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WDL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dlab = (date: string) => `${WD[weekday(date)]} ${date.slice(8, 10)}/${date.slice(5, 7)}`;
export const dlong = (date: string) => `${WDL[weekday(date)]}, ${+date.slice(8, 10)} de ${MESES[+date.slice(5, 7) - 1]}`;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).padStart(7, '0');
}
/** Link da reunião: gerado sozinho, único e estável para cada encontro. */
export function meetLink(id: string, date: string, turma: Turma) {
  return `https://meet.jit.si/MissaoOrtodoxaBahia-Catequese-${date.replace(/-/g, '')}-${turma === 's' ? 'Sab' : 'Dom'}-${hash('mob:' + id)}`;
}

/** Cada tema acontece duas vezes: sábado 14h (Gabriel) e domingo 18h (Dionísio). */
export function sessoes(): Sessao[] {
  const out: Sessao[] = [];
  TEMAS.forEach((t, i) => {
    const sab = addDays(CICLO_INICIO, i * 7);
    const dom = addDays(sab, 1);
    const mk = (turma: Turma): Sessao => {
      const date = turma === 's' ? sab : dom;
      const ini = local(date, turma === 's' ? 14 : 18);
      const id = `${t.id}-${turma}`;
      return {
        id, tema: t.id, n: t.n, turma, cat: turma === 's' ? 'gabriel' : 'dionisio', catNome: turma === 's' ? 'Gabriel' : 'Dionísio',
        ini, fim: ini + DUR_MIN * 60_000, date, hora: turma === 's' ? '14h' : '18h', link: meetLink(id, date, turma),
      };
    };
    out.push(mk('s'), mk('d'));
  });
  return out;
}
export const sessaoOf = (id: string) => sessoes().find((s) => s.id === id);
export const turmaNome = (t: Turma) => (t === 's' ? 'Sábado 14h' : 'Domingo 18h');

/** O botão de entrar aparece 30 min antes e some 2 h depois do início. */
export const meetAberto = (s: Sessao, now: number) => now >= s.ini - 30 * 60_000 && now <= s.ini + 120 * 60_000;
export const passou = (s: Sessao, now: number) => now > s.ini + 120 * 60_000;
/** Um tema entra no histórico quando o encontro de domingo terminou. */
export function temasPassados(now: number) {
  const ss = sessoes();
  return TEMAS.filter((t) => passou(ss.find((s) => s.id === t.id + '-d')!, now));
}

/* ───────── Google Calendar e .ics ───────── */
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const descr = (s: Sessao) =>
  `Catequese da ${SITE_NAME}.\nTema: ${s.n}\nTurma: ${turmaNome(s.turma)} · com ${s.catNome}\n\nEntrar na reunião: ${s.link}`;

/** Abre o Google Calendar com o encontro já preenchido. */
export function gcalUrl(s: Sessao) {
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: `Catequese: ${s.n}`, dates: `${stamp(s.ini)}/${stamp(s.fim)}`,
    details: descr(s), location: s.link, ctz: TZ,
  });
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
/** Assina a agenda inteira no Google Calendar (ela se atualiza sozinha). */
export function gcalAssinar(icsUrl: string) {
  return 'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(icsUrl.replace(/^https?:/, 'webcal:'));
}
export const icsNome = (t: Turma | 'todas') => (t === 's' ? 'agenda-catequese-sabado.ics' : t === 'd' ? 'agenda-catequese-domingo.ics' : 'agenda-catequese.ics');

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
function fold(line: string) {
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    if (bytes + b > 73) { out.push(cur); cur = ' '; bytes = 1; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}
/** Arquivo .ics da catequese: importável no Google Calendar, Apple e Outlook. */
export function ics(turma: Turma | 'todas' = 'todas') {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Missao Ortodoxa da Bahia//Catequese//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc('Catequese · ' + SITE_NAME + (turma === 'todas' ? '' : ' · ' + turmaNome(turma)))}`, `X-WR-TIMEZONE:${TZ}`,
  ];
  for (const s of sessoes()) {
    if (turma !== 'todas' && s.turma !== turma) continue;
    lines.push(
      'BEGIN:VEVENT', `UID:${s.id}@missao-ortodoxa-bahia`, `DTSTAMP:${stamp(local(CICLO_INICIO, 0))}`,
      `DTSTART:${stamp(s.ini)}`, `DTEND:${stamp(s.fim)}`, `SUMMARY:${esc('Catequese: ' + s.n)}`,
      `DESCRIPTION:${esc(descr(s))}`, `LOCATION:${esc(s.link)}`, `URL:${s.link}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Catequese em 30 minutos', 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

/* ───────── Cronograma geral ───────── */
export type EvTy = 'lit' | 'cat' | 'agape' | 'coro' | 'vesp';
export interface Evento { id: string; ty: EvTy; n: string; date: string; t: string; ini: number; w: string; sub?: string; sessao?: string }
export const TY: Record<EvTy, string> = { lit: 'Liturgia', cat: 'Catequese', agape: 'Ágape', coro: 'Coro', vesp: 'Vésperas' };

export function eventos(now: number, semanas = 8): Evento[] {
  const hoje = dateOf(now);
  const out: Evento[] = [];
  const ini = addDays(hoje, -((weekday(hoje) + 6) % 7) - 7);
  for (let i = 0; i < (semanas + 1) * 7; i++) {
    const d = addDays(ini, i);
    const w = weekday(d);
    if (w === 0) {
      out.push({ id: 'lit-' + d, ty: 'lit', n: 'Divina Liturgia', date: d, t: '10h30', ini: local(d, 10, 30), w: ENDERECO });
      out.push({ id: 'ag-' + d, ty: 'agape', n: 'Ágape', date: d, t: 'após a Liturgia', ini: local(d, 12, 30), w: ENDERECO });
    }
    if (w === 6) out.push({ id: 'vesp-' + d, ty: 'vesp', n: 'Vésperas', date: d, t: '18h', ini: local(d, 18), w: ENDERECO });
    if (w === 4) out.push({ id: 'coro-' + d, ty: 'coro', n: 'Ensaio do coro', date: d, t: '19h30', ini: local(d, 19, 30), w: ENDERECO });
  }
  const fim = addDays(ini, (semanas + 1) * 7);
  for (const s of sessoes()) {
    if (s.date < ini || s.date >= fim) continue;
    out.push({ id: 'cat-' + s.id, ty: 'cat', n: 'Catequese: ' + s.n, date: s.date, t: s.hora, ini: s.ini, w: 'Online', sub: `${turmaNome(s.turma)} · ${s.catNome}`, sessao: s.id });
  }
  return out.sort((a, b) => a.ini - b.ini);
}

/* ───────── Calendário litúrgico (resumo) ───────── */
export interface DiaLit { date: string; n: string; g: boolean }
export function festas(now: number, dias = 240): DiaLit[] {
  const hoje = dateOf(now);
  const out: DiaLit[] = [];
  for (let i = 0; i < dias; i++) {
    const d = addDays(hoje, i);
    const f = FESTAS.find((x) => x.md === d.slice(5));
    if (f) out.push({ date: d, n: f.n, g: !!f.g });
    const m = MOVEIS.find((x) => x.d === d);
    if (m) out.push({ date: d, n: m.n, g: !!m.g });
  }
  return out;
}
/** Regra geral de abstinência do dia. */
export function abstinencia(date: string): string {
  const md = date.slice(5);
  const w = weekday(date);
  if (md >= '12-25' || md <= '01-04') return 'Sem jejum (período da Natividade)';
  if (md === '01-05') return 'Jejum (véspera da Teofania)';
  if (md >= '11-15' && md <= '12-24') return w === 3 || w === 5 ? 'Jejum da Natividade (dia estrito)' : 'Jejum da Natividade (peixe permitido até 17/12)';
  if (date >= '2027-03-15' && date <= '2027-05-01') return 'Grande Quaresma';
  if (date >= '2027-05-02' && date <= '2027-05-08') return 'Sem jejum (Semana Luminosa)';
  if (md >= '08-01' && md <= '08-14') return 'Jejum da Dormição';
  if (w === 3 || w === 5) return 'Jejum (quarta e sexta)';
  return 'Sem jejum';
}
/** "Seg 14/12 · 19h53" no horário de Salvador. */
export function hojeHora(ms: number) {
  const d = new Date(ms - OFF);
  return `${dlab(d.toISOString().slice(0, 10))} · ${p2(d.getUTCHours())}h${p2(d.getUTCMinutes())}`;
}
