export type RoleId = 'padre' | 'gabriel' | 'dionisio' | 'membro' | 'catec' | 'coro' | 'orc';

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3100').replace(/\/$/, '');
export const SITE_NAME = 'Missão Ortodoxa da Bahia';
export const ENDERECO = 'Rua Itaquaraci, 278E · Lobato';
export const asset = (p: string) => BASE + p;

export interface Role { id: RoleId; n: string; who: string; d: string }
export const ROLES: Role[] = [
  { id: 'padre', n: 'Padre', who: 'Padre', d: 'Acompanha tudo e dá a bênção' },
  { id: 'gabriel', n: 'Gabriel', who: 'Gabriel', d: 'Administrador e catequista de sábado' },
  { id: 'dionisio', n: 'Dionísio', who: 'Dionísio', d: 'Catequista de domingo' },
  { id: 'membro', n: 'Membro', who: 'Ana', d: 'Fiel da missão' },
  { id: 'catec', n: 'Catecúmeno', who: 'Lucas', d: 'Em preparação para o Batismo' },
  { id: 'coro', n: 'Coro', who: 'Marta', d: 'Canta no coro' },
  { id: 'orc', n: 'Orçamentista', who: 'Paulo', d: 'Levanta os orçamentos' },
];
export const roleOf = (id: RoleId) => ROLES.find((r) => r.id === id)!;
export const nameOf = (id: RoleId) => roleOf(id).who;
export const isGestao = (r: RoleId) => r === 'padre' || r === 'gabriel' || r === 'dionisio';
export const isCatequista = (r: RoleId) => r === 'gabriel' || r === 'dionisio';
export const outroCatequista = (r: RoleId): RoleId => (r === 'gabriel' ? 'dionisio' : 'gabriel');

export interface Tab { id: string; n: string; only?: (r: RoleId) => boolean }
export interface Mod { id: string; n: string; short: string; ic: string; tabs: Tab[]; only?: (r: RoleId) => boolean }
export const MODS: Mod[] = [
  { id: 'inicio', n: 'Início', short: 'Início', ic: 'home', tabs: [{ id: 'painel', n: 'Painel' }] },
  {
    id: 'catequese', n: 'Catequese', short: 'Catequese', ic: 'book', tabs: [
      { id: 'agenda', n: 'Agenda' },
      { id: 'historico', n: 'Histórico' },
      { id: 'duvidas', n: 'Dúvidas' },
      { id: 'biblioteca', n: 'Fontes' },
      { id: 'catecumenos', n: 'Catecúmenos', only: isGestao },
    ],
  },
  { id: 'cronograma', n: 'Cronograma', short: 'Agenda', ic: 'cal', tabs: [{ id: 'eventos', n: 'Eventos' }, { id: 'liturgico', n: 'Litúrgico' }] },
  { id: 'tarefas', n: 'Tarefas', short: 'Tarefas', ic: 'check', tabs: [{ id: 'lista', n: 'Tarefas' }] },
  { id: 'recursos', n: 'Recursos', short: 'Recursos', ic: 'box', tabs: [{ id: 'demandas', n: 'Demandas' }, { id: 'cotacoes', n: 'Cotações' }] },
  { id: 'agapes', n: 'Ágapes', short: 'Ágapes', ic: 'cup', tabs: [{ id: 'agenda', n: 'Ágapes' }] },
  { id: 'coro', n: 'Coro', short: 'Coro', ic: 'note', tabs: [{ id: 'repertorio', n: 'Repertório' }, { id: 'leitura', n: 'Modo leitura' }] },
  { id: 'pessoas', n: 'Pessoas', short: 'Pessoas', ic: 'people', only: isGestao, tabs: [{ id: 'lista', n: 'Pessoas' }, { id: 'cadastro', n: 'Cadastros' }] },
  { id: 'financas', n: 'Finanças', short: 'Finanças', ic: 'coin', only: (r) => r === 'padre' || r === 'gabriel', tabs: [{ id: 'custos', n: 'Custos fixos' }, { id: 'prioridades', n: 'Prioridades' }] },
];
export const visibleMods = (r: RoleId) => MODS.filter((m) => !m.only || m.only(r));
export const visibleTabs = (m: Mod, r: RoleId) => m.tabs.filter((t) => !t.only || t.only(r));

/* ───────── Catequese ───────── */
export interface Tema { id: string; n: string; pontos: string[] }
export const TEMAS: Tema[] = [
  { id: 't01', n: 'Deus se revela: a fé da Igreja', pontos: ['Deus toma a iniciativa e se dá a conhecer.', 'A fé é recebida na Igreja, não inventada por cada um.', 'Catequese é caminho: ouvir, guardar e viver.'] },
  { id: 't02', n: 'O Símbolo da Fé', pontos: ['O Credo resume o que a Igreja crê desde os apóstolos.', 'Foi confessado nos Concílios de Niceia e Constantinopla.', 'Rezamos o Credo em toda Divina Liturgia.'] },
  { id: 't03', n: 'A Santíssima Trindade', pontos: ['Um só Deus em três Pessoas: Pai, Filho e Espírito Santo.', 'As Pessoas são distintas, a natureza é uma só.', 'O Batismo é feito em nome da Trindade.'] },
  { id: 't04', n: 'A criação e a queda', pontos: ['Tudo foi criado bom, por amor.', 'O ser humano é imagem de Deus, chamado à semelhança.', 'A queda feriu a comunhão, mas não apagou a imagem.'] },
  { id: 't05', n: 'A Encarnação do Verbo', pontos: ['O Filho de Deus se fez homem sem deixar de ser Deus.', 'Uma só Pessoa, duas naturezas.', 'Ele assumiu o que é nosso para nos dar o que é dele.'] },
  { id: 't06', n: 'A Cruz e a Ressurreição', pontos: ['Cristo venceu a morte pela morte.', 'A Páscoa é o centro do ano e da vida cristã.', 'Cada domingo é uma pequena Páscoa.'] },
  { id: 't07', n: 'O Espírito Santo e a Igreja', pontos: ['Em Pentecostes o Espírito é dado à Igreja.', 'A Igreja é una, santa, católica e apostólica.', 'Os bispos guardam a sucessão dos apóstolos.'] },
  { id: 't08', n: 'A Escritura e a Tradição', pontos: ['A Escritura nasce e é lida dentro da Igreja.', 'A Tradição é a vida do Espírito na Igreja.', 'Os Padres nos ensinam a ler a Escritura.'] },
  { id: 't09', n: 'A Mãe de Deus e os santos', pontos: ['Maria é Theotokos, Mãe de Deus.', 'Os santos são amigos de Deus e intercedem por nós.', 'Veneramos os santos; adoramos somente a Deus.'] },
  { id: 't10', n: 'A oração', pontos: [] },
  { id: 't11', n: 'O jejum e a vida ascética', pontos: [] },
  { id: 't12', n: 'O Batismo e a Crisma', pontos: [] },
  { id: 't13', n: 'A Divina Liturgia e a Eucaristia', pontos: [] },
  { id: 't14', n: 'A Confissão', pontos: [] },
  { id: 't15', n: 'Os ícones e o templo', pontos: [] },
  { id: 't16', n: 'O ano litúrgico e a Páscoa', pontos: [] },
];
export const temaOf = (id: string) => TEMAS.find((t) => t.id === id);

export interface Slide { t: string; b: string[] }
export function slidesOf(t: Tema): Slide[] {
  return [
    { t: t.n, b: ['Catequese da Missão Ortodoxa da Bahia'] },
    ...t.pontos.map((p, i) => ({ t: `Ponto ${i + 1}`, b: [p] })),
    { t: 'Para guardar', b: t.pontos },
    { t: 'Para a semana', b: ['Reler o resumo com calma.', 'Anotar as dúvidas e enviar pelo app.', 'Rezar com o que foi ouvido.'] },
  ];
}
export function resumoOf(t: Tema): string[] {
  return [
    `Neste encontro tratamos de “${t.n}”. O resumo abaixo reúne os pontos principais para a leitura da semana.`,
    ...t.pontos,
    'Este texto é material interno da catequese. Ele é lido somente aqui, dentro do app.',
  ];
}

/** Assuntos usados para organizar as respostas públicas. */
export const ASSUNTOS = ['Fé e doutrina', 'Oração e jejum', 'Liturgia', 'Sacramentos', 'Vida na Igreja', 'Santos e ícones'];

export interface Fonte { id: string; ty: 'link' | 'arq'; t: string; url: string; by: string }
export const FONTES_SEED: Fonte[] = [
  { id: 'f1', ty: 'arq', t: 'Orações diárias', url: '/fontes/oracoes-diarias.pdf', by: 'Gabriel' },
  { id: 'f2', ty: 'arq', t: 'Plano de leitura dos Evangelhos', url: '/fontes/plano-de-leitura.pdf', by: 'Gabriel' },
  { id: 'f3', ty: 'link', t: 'Santo Atanásio · Sobre a Encarnação do Verbo (inglês)', url: 'https://www.newadvent.org/fathers/2802.htm', by: 'Gabriel' },
  { id: 'f4', ty: 'link', t: 'São Basílio · Sobre o Espírito Santo (inglês)', url: 'https://www.newadvent.org/fathers/3203.htm', by: 'Dionísio' },
  { id: 'f5', ty: 'link', t: 'São Cirilo de Jerusalém · Catequeses (inglês)', url: 'https://www.newadvent.org/fathers/3101.htm', by: 'Dionísio' },
];
export const fonteUrl = (f: Fonte) => (f.ty === 'arq' && f.url.startsWith('/') ? asset(f.url) : f.url);

/* ───────── Dúvidas ───────── */
export interface Msg { f: 'a' | 'c'; by?: string; t: string; att?: string[]; ref?: string[]; rv?: string }
export interface Versao { by: RoleId; t: string; att: string[]; ref: string[] }
export interface Rascunho extends Versao { disc: { by: RoleId; t: string }[]; sug: Versao | null }
export type DvSt = 'wait' | 'rev' | 'chg' | 'ans' | 'done';
export interface Duvida {
  id: string; who: string; asker: RoleId; q: string; st: DvSt; vis: 'priv' | 'ask' | 'pub';
  assunto?: string; m: Msg[]; dr: Rascunho | null;
}
export const DV_ST: Record<DvSt, string> = {
  wait: 'Com os catequistas', rev: 'Em validação', chg: 'Alterações propostas', ans: 'Respondida', done: 'Encerrada',
};

/* ───────── Recursos ───────── */
export type DmSt = 'analise' | 'neg' | 'orc' | 'cot' | 'aval' | 'bencao' | 'bneg' | 'pix' | 'pagar' | 'caminho' | 'fim';
export interface Orcamento { id: string; emp: string; site: string; ig: string; tel: string; pr: string; ds: string; pz: string; r: '' | 'ok' | 'no' }
export interface Demanda {
  id: string; n: string; who: string; by: RoleId; d: string; s: DmSt; rec: boolean; ap: boolean;
  q: Orcamento[]; why: string; ctx: string; pix?: string; nota?: string;
}
export const DM_ST: Record<DmSt, string> = {
  analise: 'Em análise', neg: 'Negada', orc: 'Aguardando orçamentista', cot: 'Em orçamento', aval: 'Avaliação dos orçamentos',
  bencao: 'Bênção do padre', bneg: 'Bênção negada', pix: 'Dados de pagamento', pagar: 'Pagamento', caminho: 'Nota e entrega', fim: 'Recebida na missão',
};
/** Etapas depois da avaliação dos orçamentos. */
export const POS_BENCAO: { k: DmSt; n: string }[] = [
  { k: 'bencao', n: 'Bênção do padre' }, { k: 'pix', n: 'Dados de pagamento' }, { k: 'pagar', n: 'Paga' },
  { k: 'caminho', n: 'Nota e entrega' }, { k: 'fim', n: 'Recebida na missão' },
];
export const ANTES_BENCAO: { k: DmSt; n: string }[] = [
  { k: 'analise', n: 'Análise' }, { k: 'orc', n: 'Orçamentista' }, { k: 'cot', n: 'Orçamentos' }, { k: 'aval', n: 'Avaliação' },
];
const ORDEM: DmSt[] = ['analise', 'orc', 'cot', 'aval', 'bencao', 'pix', 'pagar', 'caminho', 'fim'];
/** 'done' | 'now' | 'todo' para cada etapa da linha do tempo. */
export function etapa(d: Demanda, k: DmSt): 'done' | 'now' | 'todo' {
  if (d.s === 'fim') return 'done';
  const cur = ORDEM.indexOf(d.s === 'neg' ? 'analise' : d.s === 'bneg' ? 'bencao' : d.s);
  const i = ORDEM.indexOf(k);
  return i < cur ? 'done' : i === cur ? 'now' : 'todo';
}
/** Dados de pagamento e nota só aparecem para quem pediu e para Gabriel. */
export const vePagamento = (d: Demanda, r: RoleId) => r === 'gabriel' || d.by === r;
export const veDemanda = (d: Demanda, r: RoleId) => isGestao(r) || d.by === r;

/* ───────── Demais dados ───────── */
export interface Item { id: string; n: string; r: string; rb: RoleId | ''; cx: boolean; fx?: boolean }
export interface Pessoa { id: string; nome: string; perfis: string[]; contato: string; local: string; ativo: boolean }
export interface Cadastro { id: string; nome: string; email: string; contato: string; local: string; obj: string; dia: '' | 's' | 'd'; dv: string }
export interface Catecumeno { id: string; nome: string; dia: 's' | 'd'; etapa: string; entrada: string }
export interface Fin { id: string; n: string; v: number; u: string; pr?: number; dm?: string }
export interface Tarefa { id: string; t: string; to: RoleId; pz: string; done: boolean }

export const SONGS = [
  'Kyrie Eleison', 'Filho Unigênito', 'Trisagion', 'Aleluia', 'Hino Querubínico',
  'Trindade Consubstancial e Indivisível', 'É digno e justo adorar o Pai', 'Triplamente Santo',
  'Nós te louvamos', 'É verdadeiramente digno e justo', 'Um só é santo', 'Kinonikon', 'Salmo 135',
  'Vimos a verdadeira luz',
];
export const SONG_TEXT: Record<string, string> = {
  Trisagion: 'Santo Deus, Santo forte, Santo imortal, tem piedade de nós!',
  'Kyrie Eleison': 'Senhor, tem piedade.',
  Aleluia: 'Aleluia, aleluia, aleluia.',
  'Triplamente Santo': 'Santo, Santo, Santo é o Senhor dos Exércitos. O céu e a terra estão cheios da tua glória. Hosana nas alturas!',
};

export const RSVP: [string, string][] = [['c', 'Eu vou'], ['p', 'Provável'], ['i', 'Improvável'], ['n', 'Não vou']];

export interface Festa { md: string; n: string; g?: boolean }
/** Festas fixas (calendário novo). md = MM-DD. */
export const FESTAS: Festa[] = [
  { md: '12-06', n: 'São Nicolau de Mira' }, { md: '12-12', n: 'São Espiridão de Trimitunte' },
  { md: '12-25', n: 'Natividade de Nosso Senhor', g: true }, { md: '01-01', n: 'Circuncisão do Senhor · São Basílio, o Grande' },
  { md: '01-06', n: 'Santa Teofania', g: true }, { md: '01-18', n: 'Santos Atanásio e Cirilo de Alexandria' },
  { md: '01-25', n: 'São Gregório, o Teólogo' }, { md: '01-30', n: 'Três Santos Hierarcas' },
  { md: '02-02', n: 'Apresentação do Senhor no Templo', g: true }, { md: '03-25', n: 'Anunciação da Mãe de Deus', g: true },
  { md: '06-29', n: 'Santos Apóstolos Pedro e Paulo' }, { md: '08-06', n: 'Transfiguração do Senhor', g: true },
  { md: '08-15', n: 'Dormição da Mãe de Deus', g: true }, { md: '09-08', n: 'Natividade da Mãe de Deus', g: true },
  { md: '09-14', n: 'Exaltação da Santa Cruz', g: true }, { md: '11-21', n: 'Entrada da Mãe de Deus no Templo', g: true },
];
/** Festas móveis de 2027 (Páscoa em 2 de maio). */
export const MOVEIS: { d: string; n: string; g?: boolean }[] = [
  { d: '2027-03-15', n: 'Início da Grande Quaresma' }, { d: '2027-04-25', n: 'Domingo de Ramos', g: true },
  { d: '2027-05-02', n: 'Santa Páscoa', g: true }, { d: '2027-06-10', n: 'Ascensão do Senhor', g: true },
  { d: '2027-06-20', n: 'Pentecostes', g: true },
];
