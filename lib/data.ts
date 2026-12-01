// Conteúdo do Sistema da Missão, a partir do Mapa do Sistema (v4), do protótipo navegável
// e do plano de desenvolvimento. Todos os nomes e números de exemplo são fictícios.

export type RoleId = 'padre' | 'admin' | 'catequista' | 'membro' | 'catecumeno' | 'coro' | 'orcamentista';
export type Level = 'E' | 'P' | 'V' | 'N';
export type ModuleId =
  | 'inicio' | 'pessoas' | 'catequese' | 'financas' | 'recursos' | 'cronograma' | 'agapes' | 'coro' | 'tarefas';
export type AreaId = 'catequese' | 'cronograma' | 'base' | 'coro' | 'mesa';
export type DestId = AreaId;
export type ScreenKey =
  | 'painel' | 'turmas' | 'duvidas' | 'presenca' | 'demandas' | 'cotacoes'
  | 'calendario' | 'aulas' | 'itens' | 'leitura' | 'tarefas';

export interface Role { id: RoleId; name: string; sub: string }
export interface Aba {
  name: string;
  desc: string;
  funcs: string[];
  fields?: string[];
  acc: string; // um nível por perfil, na ordem de ROLES
  screen?: ScreenKey;
  publico?: boolean;
  note?: string;
}
export interface Modulo { id: ModuleId; name: string; purpose: string; abas: Aba[] }

export const ROLES: Role[] = [
  { id: 'padre', name: 'Padre', sub: 'acesso a tudo' },
  { id: 'admin', name: 'Administrador', sub: 'libera acessos e decide' },
  { id: 'catequista', name: 'Catequista', sub: 'turmas, aulas e dúvidas' },
  { id: 'membro', name: 'Membro', sub: 'inclui o acesso de catecúmeno' },
  { id: 'catecumeno', name: 'Catecúmeno', sub: 'e interessados' },
  { id: 'coro', name: 'Coro', sub: 'membro + coro' },
  { id: 'orcamentista', name: 'Orçamentista', sub: 'membro + cotações' },
];

export const LEVEL_LABEL: Record<Level, string> = {
  E: 'Edita',
  P: 'Só o seu',
  V: 'Só consulta',
  N: 'Sem acesso',
};

const SUG = ' (sugestão)';
export const isSuggestion = (f: string) => f.endsWith(SUG);
export const cleanFunc = (f: string) => (isSuggestion(f) ? f.slice(0, -SUG.length) : f);

export const MODULES: Modulo[] = [
  {
    id: 'inicio', name: 'Início', purpose: 'A primeira tela de cada perfil.',
    abas: [
      {
        name: 'Painel', screen: 'painel', acc: 'VVVVVVV',
        desc: 'Próximas datas, minhas tarefas e o que está pendente para mim.',
        funcs: [
          'Próximas Divinas Liturgias, catequeses e ágapes',
          'Minhas tarefas, com prazo e prioridade',
          'Andamento das minhas demandas',
          'Pendências de cada perfil',
        ],
        note: 'Só reúne dados dos outros módulos. Nada é cadastrado aqui.',
      },
    ],
  },
  {
    id: 'pessoas', name: 'Pessoas e acessos', purpose: 'Cadastro de todas as pessoas e liberação de acesso por perfil.',
    abas: [
      {
        name: 'Formulário de cadastro', publico: true, acc: 'EEEPPPP',
        desc: 'Link público para quem quer participar. O Administrador libera o acesso depois.',
        funcs: [
          'Nome completo, e-mail, telefone e cidade',
          'Para a catequese: tradição prévia, objetivo, dúvidas e turma',
          'Cada dúvida vira um item na Catequese',
        ],
        fields: ['Nome completo', 'E-mail', 'Telefone', 'Cidade', 'Turma', 'Dúvidas'],
      },
      {
        name: 'Pessoas e perfis', acc: 'EEENNNN',
        desc: 'Todas as pessoas, com perfis e situação do acesso.',
        funcs: [
          'Cadastros novos aguardando liberação',
          'O Administrador atribui perfis e libera as credenciais',
          'O menu de cada pessoa mostra só o que os perfis dela acessam',
          'Desativar o acesso de quem sair (sugestão)',
        ],
        fields: ['Nome', 'E-mail', 'Telefone', 'Perfis', 'Situação do acesso'],
        note: 'Um usuário pode ter vários perfis ao mesmo tempo. A permissão efetiva é a união dos perfis ativos.',
      },
    ],
  },
  {
    id: 'catequese', name: 'Catequese',
    purpose: 'Acompanha cada pessoa da primeira mensagem à recepção na Igreja, com turmas, presença e dúvidas rastreadas.',
    abas: [
      {
        name: 'Catecúmenos', acc: 'EEENNNN',
        desc: 'Ficha de cada pessoa, da triagem à recepção.',
        funcs: [
          'Filtros por turma, objetivo, tradição prévia, origem e etapa',
          'Ficha com presenças, dúvidas e leituras',
          'Registro da triagem feita no Instagram',
        ],
        fields: ['Nome e sobrenome', 'Turma', 'Tradição prévia', 'Status (objetivo)', 'Etapa', 'Contato'],
      },
      {
        name: 'Turmas', screen: 'turmas', acc: 'EEEPPPP',
        desc: 'Sábado às 14h e domingo às 18h, cada uma com seu evento no Meet.',
        funcs: [
          'Convite automático para o evento da turma',
          'Andamento: convite enviado e aceito',
          'Cada pessoa vê a própria turma e o link da chamada no app',
        ],
        note: 'O convite automático depende da integração com o Google Agenda.',
      },
      {
        name: 'Dúvidas', screen: 'duvidas', acc: 'EEEPPPP',
        desc: 'Cada dúvida é um item com status e leituras recomendadas.',
        funcs: [
          'Aberta ou respondida, por chamada agendada ou WhatsApp',
          'Leituras com revisão a dois: um propõe, o outro revisa, um só envia',
          'A pessoa vê as próprias dúvidas e as leituras enviadas',
        ],
        fields: ['Dúvida', 'Catecúmeno', 'Status', 'Onde foi respondida', 'Leituras recomendadas', 'Situação das leituras'],
      },
      {
        name: 'Biblioteca', acc: 'EEENNNN',
        desc: 'Cadastro único de leituras e fontes.',
        funcs: ['Título, autor, tipo, trecho ou páginas, link ou arquivo', 'A mesma leitura serve a várias dúvidas e temas'],
        fields: ['Título', 'Autor', 'Tipo', 'Trecho ou páginas', 'Link'],
      },
      {
        name: 'Temas e aulas', acc: 'EEENNNN',
        desc: 'Cada catequese dada, com conteúdo, data, turma e materiais.',
        funcs: ['Tema, descrição, data, turma, slides e fontes', 'Geração do link de presença', 'Contagem de participantes'],
        fields: ['Tema', 'Data', 'Turma', 'Descrição', 'Slides', 'Nº de participantes'],
      },
      {
        name: 'Presença', screen: 'presenca', acc: 'EEEPPPP',
        desc: 'Um link por aula, publicado só no chat da chamada. O login identifica a pessoa.',
        funcs: [
          'O link abre o app ou a web; quem não estiver logado entra com as credenciais',
          '“Estou presente” registra na ficha e na aula',
          'O link só funciona no horário da aula',
          'Revisão da lista depois da aula (sugestão)',
        ],
        note: 'Token imprevisível, ligado só àquela aula. Um registro por pessoa por aula. Fuso America/Bahia, gravado em UTC.',
      },
      {
        name: 'Gravações e transcrições', acc: 'EEENNNN',
        desc: 'Só o Padre, o Administrador e o Catequista acessam.',
        funcs: ['Gravação e transcrição de cada aula', 'Busca por palavra nas transcrições (sugestão)'],
        fields: ['Aula', 'Data', 'Gravação', 'Transcrição'],
      },
    ],
  },
  {
    id: 'financas', name: 'Finanças',
    purpose: 'Custos fixos e prioridades de compra. O fluxo de caixa continua numa planilha, fora do sistema.',
    abas: [
      {
        name: 'Custos fixos', acc: 'EEENNNN',
        desc: 'Gastos mensais recorrentes. O fluxo de caixa fica na planilha, fora do sistema.',
        funcs: ['Total mensal previsto'],
        fields: ['Nome', 'Custo médio', 'Prioridade (1 a 10)', 'URL'],
      },
      {
        name: 'Prioridades de compra', acc: 'EEENNNN',
        desc: 'O que a missão precisa comprar, em ordem de prioridade.',
        funcs: [
          'Transformar um item em demanda em Recursos',
          'Status acompanha a demanda: Pesquisando, Processando, Pago (sugestão)',
        ],
        fields: ['Item', 'Valor previsto', 'Prioridade (1 a 10)', 'Link de compra', 'Status'],
      },
    ],
  },
  {
    id: 'recursos', name: 'Recursos',
    purpose: 'Qualquer pessoa pede um recurso. O Administrador decide com a bênção do Padre, orçamentistas cotam e quem pediu garante a chegada.',
    abas: [
      {
        name: 'Demandas', screen: 'demandas', acc: 'EEEPPPP',
        desc: 'O pedido de um recurso, com motivo e contexto.',
        funcs: [
          'Qualquer pessoa cria uma demanda',
          'O Administrador aprova para orçamento; para negar, leva antes ao Padre',
          'Quem pediu pode apelar e acompanha cada etapa',
        ],
        fields: ['Recurso', 'Motivo do pedido', 'Contexto', 'Anexos', 'Status'],
      },
      {
        name: 'Cotações', screen: 'cotacoes', acc: 'EEEPPPP',
        desc: 'Uma linha por empresa consultada.',
        funcs: [
          'O orçamentista aceita ou recusa; se recusar, vai para o próximo',
          'Quem pediu vê as cotações da própria demanda',
          'Mínimo de 3 cotações (sugestão)',
        ],
        fields: ['Empresa', 'Valor total', 'Frete', 'Prazo de entrega', 'Validade da proposta'],
      },
      {
        name: 'Aprovação e bênção', acc: 'EEEPPPP',
        desc: 'O Administrador decide a compra; o Padre dá a bênção final.',
        funcs: [
          'Comparativo lado a lado',
          'O Administrador consulta o Padre e registra se houve bênção',
          'Quem pediu vê a aprovação e a bênção',
        ],
        note: 'Separação de funções: quem solicita um recurso não aprova a própria solicitação.',
      },
      {
        name: 'Compra e entrega', acc: 'EEEPPPP',
        desc: 'Do pagamento até o recurso chegar à missão.',
        funcs: ['Pagamento gera tarefa para lançar na planilha', 'Quem pediu garante a chegada e confirma o recebimento'],
        fields: ['Data do pagamento', 'Previsão de entrega', 'Recebido em', 'Comprovante'],
      },
    ],
  },
  {
    id: 'cronograma', name: 'Cronograma',
    purpose: 'Datas da missão, confirmações de presença, aulas assistidas e calendário litúrgico.',
    abas: [
      {
        name: 'Calendário', screen: 'calendario', acc: 'EEEVVVV',
        desc: 'Divinas Liturgias, batismos, crismas e ágapes.',
        funcs: [
          'Visão de lista e de mês',
          'Confirmação em cada evento: provável, improvável ou não vou poder ir',
          'Lembretes no app nos dias anteriores',
        ],
      },
      {
        name: 'Confirmações de presença', acc: 'EEEPPPP',
        desc: 'Quem pretende ir a cada evento.',
        funcs: [
          'Uma resposta por pessoa e por evento',
          'Contagem para o Padre, o Administrador e o Catequista',
          'A contagem da Liturgia vira o número de pessoas do ágape',
        ],
        fields: ['Evento', 'Pessoa', 'Resposta', 'Data da resposta'],
      },
      {
        name: 'Aulas de catequese', screen: 'aulas', acc: 'EEEPPPP',
        desc: 'As aulas de que a pessoa participou, com o material de cada uma.',
        funcs: ['Tema, descrição, turma, slides e fontes', 'Cada pessoa vê só as aulas com presença registrada'],
      },
      {
        name: 'Batismos e crismas', acc: 'EVVVVVV',
        desc: 'Agenda ligada às fichas. Quem agenda é o Padre.',
        funcs: ['Data, horário, local e pessoa', 'Ao agendar, a etapa do catecúmeno muda (sugestão)'],
        fields: ['Sacramento', 'Data', 'Horário', 'Local', 'Pessoa'],
      },
      {
        name: 'Calendário litúrgico', acc: 'EEEVVVV',
        desc: 'Calendário juliano revisado, com dados do site da GOARCH.',
        funcs: ['Festas fixas e móveis, santos do dia e dias de jejum'],
        note: 'Festas fixas caem na data civil; a Páscoa e as festas móveis seguem o cálculo ortodoxo.',
      },
    ],
  },
  {
    id: 'agapes', name: 'Ágapes',
    purpose: 'O que vai ter, quem traz e quem paga, em cada ágape depois da Divina Liturgia.',
    abas: [
      {
        name: 'Agenda de ágapes', acc: 'EEEVVVV',
        desc: 'Cada ágape nasce de uma Divina Liturgia.',
        funcs: ['Data, local e pessoas estimadas pelas confirmações', 'Custeio por ágape: caixa, cada um leva ou misto'],
        fields: ['Data', 'Liturgia', 'Pessoas estimadas', 'Custeio'],
        note: 'Decisão em aberto (D8): o custeio padrão é o caixa da missão, cada um leva ou misto? Até haver regra, escolhe-se em cada ágape.',
      },
      {
        name: 'Itens e responsáveis', screen: 'itens', acc: 'EEEPVPP',
        desc: 'A lista do ágape, começando pela prósfora.',
        funcs: [
          'Prósfora fixa, sempre a primeira',
          'Membros assumem itens pelo celular',
          'Item pago pelo caixa gera tarefa para o Administrador lançar na planilha',
        ],
      },
    ],
  },
  {
    id: 'coro', name: 'Coro',
    purpose: 'Repertório com texto, partitura e áudio, feito para ler no tablet e imprimir.',
    abas: [
      {
        name: 'Repertório', acc: 'EEENNVN',
        desc: 'Cantos na ordem da Divina Liturgia, com variações.',
        funcs: ['Variação com texto, partitura e áudio', 'Busca pelo nome do canto'],
        fields: ['Canto', 'Momento da Liturgia', 'Variação', 'Idioma', 'Partitura', 'Áudio'],
      },
      {
        name: 'Modo leitura', screen: 'leitura', acc: 'EEENNVN',
        desc: 'Tela de ensaio e de Liturgia, pensada para tablet.',
        funcs: ['Tela cheia e fonte ajustável', 'Avançar na ordem da Liturgia', 'Tela sempre acesa (sugestão)'],
      },
      {
        name: 'Impressão', acc: 'EEENNVN',
        desc: 'Versões para imprimir.',
        funcs: ['PDF por canto', 'Caderno da Liturgia (sugestão)'],
      },
    ],
  },
  {
    id: 'tarefas', name: 'Tarefas', purpose: 'Delegação com responsável, prazo e prioridade.',
    abas: [
      {
        name: 'Tarefas', screen: 'tarefas', acc: 'EEEPPPP',
        desc: 'O que precisa ser feito, por quem e até quando.',
        funcs: [
          'Cada pessoa vê só as dela; Padre, Administrador e Catequista veem todas',
          'Tarefas automáticas para lançar pagamentos na planilha',
          'Aviso perto do prazo (sugestão)',
        ],
      },
    ],
  },
];

export interface Area {
  id: AreaId;
  title: string;
  kicker: string;
  blurb: string;
  saint: string;
  saintKey: 'atanasio' | 'nissa' | 'basilio' | 'teologo' | 'cirilo';
  place: string;
  modules: ModuleId[];
  // âncora do botão sobre a pintura (u,v com origem no canto superior esquerdo)
  anchor: [number, number];
  hue: string;
}

export const AREAS: Area[] = [
  {
    id: 'catequese', title: 'Catequese', kicker: 'Turmas · presença · dúvidas',
    blurb: 'Da primeira mensagem à recepção na Igreja.',
    saint: 'Santo Atanásio, o Grande', saintKey: 'atanasio', place: 'O analógio e a biblioteca',
    modules: ['catequese'], anchor: [0.1275, 0.2], hue: '#e7b04a',
  },
  {
    id: 'cronograma', title: 'Cronograma', kicker: 'Liturgias · batismos · calendário',
    blurb: 'As datas da missão e quem pretende ir.',
    saint: 'São Gregório de Nissa', saintKey: 'nissa', place: 'A roda do calendário',
    modules: ['cronograma'], anchor: [0.335, 0.305], hue: '#6fa3e8',
  },
  {
    id: 'base', title: 'Início', kicker: 'Painel · tarefas · pessoas',
    blurb: 'O que está pendente para cada perfil.',
    saint: 'São Basílio, o Grande', saintKey: 'basilio', place: 'Sob a cúpula',
    modules: ['inicio', 'tarefas', 'pessoas'], anchor: [0.5025, 0.1], hue: '#f1cf7a',
  },
  {
    id: 'coro', title: 'Coro', kicker: 'Repertório · modo leitura',
    blurb: 'Os cantos na ordem da Divina Liturgia.',
    saint: 'São Gregório, o Teólogo', saintKey: 'teologo', place: 'O kliros',
    modules: ['coro'], anchor: [0.7075, 0.355], hue: '#c98bd8',
  },
  {
    id: 'mesa', title: 'Ágapes e Recursos', kicker: 'Ágapes · recursos · finanças',
    blurb: 'Quem traz, quem cota e o que comprar.',
    saint: 'São Cirilo de Alexandria', saintKey: 'cirilo', place: 'A mesa do ágape',
    modules: ['agapes', 'recursos', 'financas'], anchor: [0.88, 0.235], hue: '#e2764f',
  },
];

export const DEST_IDS: DestId[] = ['catequese', 'cronograma', 'base', 'coro', 'mesa'];

export const roleIndex = (r: RoleId) => ROLES.findIndex((x) => x.id === r);
export const moduleById = (id: ModuleId) => MODULES.find((m) => m.id === id)!;
export const areaById = (id: AreaId) => AREAS.find((a) => a.id === id)!;
export const levelOf = (aba: Aba, role: RoleId): Level => aba.acc.charAt(roleIndex(role)) as Level;
export const isManager = (r: RoleId) => r === 'padre' || r === 'admin' || r === 'catequista';

/** Índices das abas que o perfil enxerga. O formulário público só aparece para quem o administra. */
export function visibleAbas(m: Modulo, role: RoleId): number[] {
  const out: number[] = [];
  m.abas.forEach((a, i) => {
    const l = levelOf(a, role);
    if (l === 'N' || (a.publico && l !== 'E')) return;
    out.push(i);
  });
  return out;
}
export const visibleModules = (area: Area, role: RoleId): Modulo[] =>
  area.modules.map(moduleById).filter((m) => visibleAbas(m, role).length > 0);
export const areaLocked = (area: Area, role: RoleId) => visibleModules(area, role).length === 0;

export function accessSummary(role: RoleId) {
  let mods = 0;
  let abas = 0;
  MODULES.forEach((m) => {
    const n = m.abas.filter((a) => levelOf(a, role) !== 'N').length;
    if (n) mods++;
    abas += n;
  });
  return { mods, abas, totalMods: MODULES.length, totalAbas: MODULES.reduce((n, m) => n + m.abas.length, 0) };
}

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
};

export const DEMAND_STEPS = [
  'Demanda enviada', 'Aprovada para orçamento', 'Orçamentista aceitou', 'Cotações registradas',
  'Compra aprovada pelo Administrador', 'Bênção do Padre', 'Paga', 'Recebida na missão',
];
