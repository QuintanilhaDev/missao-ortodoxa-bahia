import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  AREAS, DEMAND_STEPS, DEST_IDS, MODULES, ROLES, SONGS,
  accessSummary, areaById, areaLocked, cleanFunc, isManager, isSuggestion, levelOf, moduleById, visibleAbas, visibleModules,
  type RoleId,
} from '../lib/data';
import { MAX_SIZE, MIN_SIZE, agapeCount, demandStatus, initialState, pendingFor, reducer, rsvpCounts, stepState, tasksFor, type Action, type DemoState } from '../lib/store';

const run = (actions: Action[], from: DemoState = initialState) => actions.reduce(reducer, from);
const root = join(__dirname, '..');

describe('perfis e módulos', () => {
  it('tem os sete perfis do plano', () => {
    expect(ROLES.map((r) => r.name)).toEqual(['Padre', 'Administrador', 'Catequista', 'Membro', 'Catecúmeno', 'Coro', 'Orçamentista']);
  });
  it('tem os nove módulos do mapa', () => {
    expect(MODULES.map((m) => m.id).sort()).toEqual(['agapes', 'catequese', 'coro', 'cronograma', 'financas', 'inicio', 'pessoas', 'recursos', 'tarefas']);
  });
  it('soma 27 abas', () => {
    expect(MODULES.reduce((n, m) => n + m.abas.length, 0)).toBe(27);
  });
  it('toda aba tem um nível por perfil', () => {
    for (const m of MODULES) for (const a of m.abas) expect(a.acc, `${m.id}/${a.name}`).toMatch(/^[EPVN]{7}$/);
  });
  it('toda aba tem descrição e ao menos uma função', () => {
    for (const m of MODULES) for (const a of m.abas) {
      expect(a.desc.length).toBeGreaterThan(10);
      expect(a.funcs.length).toBeGreaterThan(0);
    }
  });
  it('nomes de abas não se repetem dentro do módulo', () => {
    for (const m of MODULES) expect(new Set(m.abas.map((a) => a.name)).size).toBe(m.abas.length);
  });
  it('o Padre acessa todas as abas', () => {
    for (const m of MODULES) for (const a of m.abas) expect(levelOf(a, 'padre')).not.toBe('N');
  });
  it('o Administrador acessa todas as abas', () => {
    for (const m of MODULES) for (const a of m.abas) expect(levelOf(a, 'admin')).not.toBe('N');
  });
  it('só o Padre agenda batismos e crismas', () => {
    const aba = moduleById('cronograma').abas.find((a) => a.name === 'Batismos e crismas')!;
    expect(ROLES.filter((r) => levelOf(aba, r.id) === 'E').map((r) => r.id)).toEqual(['padre']);
  });
  it('Membro inclui tudo o que o Catecúmeno acessa', () => {
    for (const m of MODULES) for (const a of m.abas) if (levelOf(a, 'catecumeno') !== 'N') expect(levelOf(a, 'membro'), a.name).not.toBe('N');
  });
  it('Coro e Orçamentista incluem o acesso de Membro', () => {
    for (const m of MODULES) for (const a of m.abas) if (levelOf(a, 'membro') !== 'N') {
      expect(levelOf(a, 'coro'), a.name).not.toBe('N');
      expect(levelOf(a, 'orcamentista'), a.name).not.toBe('N');
    }
  });
  it('gravações ficam restritas à gestão', () => {
    const aba = moduleById('catequese').abas.find((a) => a.name.startsWith('Gravações'))!;
    expect(ROLES.filter((r) => levelOf(aba, r.id) !== 'N').map((r) => r.id)).toEqual(['padre', 'admin', 'catequista']);
  });
  it('finanças ficam restritas à gestão', () => {
    for (const a of moduleById('financas').abas) expect(a.acc).toBe('EEENNNN');
  });
  it('o repertório do coro é só consulta para o perfil Coro', () => {
    for (const a of moduleById('coro').abas) expect(levelOf(a, 'coro')).toBe('V');
  });
  it('isManager reconhece apenas a gestão', () => {
    expect(ROLES.filter((r) => isManager(r.id)).map((r) => r.id)).toEqual(['padre', 'admin', 'catequista']);
  });
  it('formulário público só aparece para quem o administra', () => {
    const pessoas = moduleById('pessoas');
    expect(visibleAbas(pessoas, 'admin')).toEqual([0, 1]);
    expect(visibleAbas(pessoas, 'membro')).toEqual([]);
  });
  it('resumo de acesso do Administrador cobre tudo', () => {
    expect(accessSummary('admin')).toMatchObject({ mods: 9, abas: 27, totalMods: 9, totalAbas: 27 });
  });
  it('resumo de acesso do Catecúmeno é menor que o do Membro ou igual', () => {
    expect(accessSummary('catecumeno').abas).toBeLessThanOrEqual(accessSummary('membro').abas);
  });
  it('sugestões são marcadas e limpas', () => {
    expect(isSuggestion('Aviso perto do prazo (sugestão)')).toBe(true);
    expect(cleanFunc('Aviso perto do prazo (sugestão)')).toBe('Aviso perto do prazo');
    expect(isSuggestion('Total mensal previsto')).toBe(false);
  });
  it('nenhum texto do conteúdo cita pessoas reais da equipe', () => {
    const all = JSON.stringify({ MODULES, AREAS });
    expect(all).not.toMatch(/Gabriel|Dionísio/);
  });
});

describe('áreas sobre os santos', () => {
  it('são cinco, uma por santo', () => {
    expect(AREAS).toHaveLength(5);
    expect(new Set(AREAS.map((a) => a.saintKey)).size).toBe(5);
  });
  it('cobrem todos os módulos, sem repetir', () => {
    const all = AREAS.flatMap((a) => a.modules);
    expect(all.sort()).toEqual(MODULES.map((m) => m.id).sort());
  });
  it('âncoras ficam dentro da pintura', () => {
    for (const a of AREAS) {
      expect(a.anchor[0]).toBeGreaterThan(0.05);
      expect(a.anchor[0]).toBeLessThan(0.95);
      expect(a.anchor[1]).toBeGreaterThan(0.02);
      expect(a.anchor[1]).toBeLessThan(0.6);
    }
  });
  it('âncoras seguem da esquerda para a direita', () => {
    const xs = AREAS.map((a) => a.anchor[0]);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });
  it('cada área tem o rosto do santo em /public', () => {
    for (const a of AREAS) expect(existsSync(join(root, 'public/img', `rosto-${a.saintKey}.webp`)), a.saintKey).toBe(true);
  });
  it('os destinos são exatamente as cinco áreas', () => {
    expect(DEST_IDS).toEqual(AREAS.map((a) => a.id));
  });
  it('areaById devolve a área pedida', () => {
    expect(areaById('mesa').modules).toEqual(['agapes', 'recursos', 'financas']);
  });
  it('Catecúmeno não entra no Coro', () => {
    expect(areaLocked(areaById('coro'), 'catecumeno')).toBe(true);
  });
  it('Coro entra no Coro', () => {
    expect(areaLocked(areaById('coro'), 'coro')).toBe(false);
  });
  it('nenhuma área fica fechada para a gestão', () => {
    for (const r of ['padre', 'admin', 'catequista'] as RoleId[]) for (const a of AREAS) expect(areaLocked(a, r)).toBe(false);
  });
  it('na mesa, o Membro vê Ágapes e Recursos, mas não Finanças', () => {
    expect(visibleModules(areaById('mesa'), 'membro').map((m) => m.id)).toEqual(['agapes', 'recursos']);
  });
  it('em Início, o Membro vê painel e tarefas, mas não Pessoas', () => {
    expect(visibleModules(areaById('base'), 'membro').map((m) => m.id)).toEqual(['inicio', 'tarefas']);
  });
});

describe('exemplos da demonstração', () => {
  it('a demanda de exemplo tem oito etapas', () => {
    expect(DEMAND_STEPS).toHaveLength(8);
  });
  it('o repertório tem os catorze cantos na ordem da Liturgia', () => {
    expect(SONGS).toHaveLength(14);
    expect(SONGS[0]).toBe('Kyrie Eleison');
    expect(SONGS[13]).toBe('Vimos a verdadeira luz');
  });
  it('toda tela própria pertence a uma única aba', () => {
    const keys = MODULES.flatMap((m) => m.abas.map((a) => a.screen).filter(Boolean));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toHaveLength(11);
  });
  it('todo módulo tem um propósito escrito', () => {
    for (const m of MODULES) expect(m.purpose.length).toBeGreaterThan(20);
  });
  it('cada área tem título, lugar e cor próprios', () => {
    expect(new Set(AREAS.map((a) => a.title)).size).toBe(5);
    expect(new Set(AREAS.map((a) => a.place)).size).toBe(5);
    for (const a of AREAS) expect(a.hue).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('presença e confirmações', () => {
  it('começa sem presença', () => {
    expect(initialState.present).toBe(false);
  });
  it('registra a presença', () => {
    expect(run([{ type: 'present' }]).present).toBe(true);
  });
  it('não duplica a presença', () => {
    const a = run([{ type: 'present' }]);
    expect(run([{ type: 'present' }], a)).toEqual(a);
  });
  it('presença registrada tira a pendência do catecúmeno', () => {
    expect(pendingFor('catecumeno', initialState)).toHaveLength(1);
    expect(pendingFor('catecumeno', run([{ type: 'present' }]))).toHaveLength(0);
  });
  it('guarda uma resposta por evento', () => {
    const s = run([{ type: 'rsvp', event: 'lit', value: 'p' }, { type: 'rsvp', event: 'lit', value: 'n' }]);
    expect(s.rsvp).toEqual({ lit: 'n' });
  });
  it('respostas de eventos diferentes não se misturam', () => {
    const s = run([{ type: 'rsvp', event: 'lit', value: 'p' }, { type: 'rsvp', event: 'bat', value: 'i' }]);
    expect(s.rsvp).toEqual({ lit: 'p', bat: 'i' });
  });
  it('a contagem soma a resposta da pessoa uma única vez', () => {
    expect(rsvpCounts([18, 5, 3], 'p')).toEqual([19, 5, 3]);
    expect(rsvpCounts([18, 5, 3], 'i')).toEqual([18, 6, 3]);
    expect(rsvpCounts([18, 5, 3], 'n')).toEqual([18, 5, 4]);
    expect(rsvpCounts([18, 5, 3])).toEqual([18, 5, 3]);
  });
  it('a contagem da Liturgia vira o número do ágape', () => {
    expect(agapeCount(initialState)).toBe(18);
    expect(agapeCount(run([{ type: 'rsvp', event: 'lit', value: 'p' }]))).toBe(19);
    expect(agapeCount(run([{ type: 'rsvp', event: 'lit', value: 'n' }]))).toBe(18);
  });
  it('confirmar o batismo não muda o ágape', () => {
    expect(agapeCount(run([{ type: 'rsvp', event: 'bat', value: 'p' }]))).toBe(18);
  });
});

describe('demanda, bênção e compra', () => {
  it('começa aguardando a bênção', () => {
    expect(demandStatus(initialState)).toBe('aguardando a bênção');
  });
  it('bênção concedida segue para pagamento', () => {
    expect(demandStatus(run([{ type: 'bless' }]))).toBe('aguardando pagamento');
  });
  it('pagamento gera a tarefa de lançar na planilha', () => {
    const s = run([{ type: 'bless' }, { type: 'pay' }]);
    expect(s.payTask).toBe(true);
    expect(tasksFor('admin', s)[0]).toMatch(/planilha de fluxo de caixa/);
  });
  it('não se paga antes da bênção', () => {
    expect(run([{ type: 'pay' }])).toEqual(initialState);
  });
  it('não se recebe antes de pagar', () => {
    expect(run([{ type: 'bless' }, { type: 'receive' }]).dem).toBe(6);
  });
  it('recebimento fecha o ciclo', () => {
    expect(demandStatus(run([{ type: 'bless' }, { type: 'pay' }, { type: 'receive' }]))).toBe('recebida na missão');
  });
  it('bênção negada encerra a demanda', () => {
    const s = run([{ type: 'deny' }]);
    expect(demandStatus(s)).toBe('bênção negada');
    expect(run([{ type: 'bless' }, { type: 'pay' }], s)).toEqual(s);
  });
  it('só se apela de uma negativa', () => {
    expect(run([{ type: 'appeal' }]).appeal).toBe(false);
    expect(demandStatus(run([{ type: 'deny' }, { type: 'appeal' }]))).toBe('apelação enviada');
  });
  it('não se nega depois de abençoar', () => {
    expect(run([{ type: 'bless' }, { type: 'deny' }]).denied).toBe(false);
  });
  it('a linha do tempo marca feito, atual e negado', () => {
    expect(stepState(initialState, 4)).toBe('done');
    expect(stepState(initialState, 5)).toBe('now');
    expect(stepState(initialState, 6)).toBe('');
    expect(stepState(run([{ type: 'deny' }]), 5)).toBe('x');
  });
  it('reiniciar volta ao ponto de partida sem mexer no resto', () => {
    const s = run([{ type: 'present' }, { type: 'bless' }, { type: 'pay' }, { type: 'resetDemand' }]);
    expect(s.dem).toBe(5);
    expect(s.payTask).toBe(false);
    expect(s.present).toBe(true);
  });
  it('o Administrador tem a bênção a registrar entre as pendências', () => {
    expect(pendingFor('admin', initialState)).toContain('1 bênção para registrar');
    expect(pendingFor('admin', run([{ type: 'bless' }]))).not.toContain('1 bênção para registrar');
  });
  it('quem pediu confirma a chegada quando está a caminho', () => {
    expect(pendingFor('membro', run([{ type: 'bless' }, { type: 'pay' }]))).toEqual(['Confirmar a chegada do turíbulo']);
  });
  it('orçamentista aceita ou recusa, nunca os dois', () => {
    expect(run([{ type: 'accept' }, { type: 'decline' }])).toMatchObject({ accepted: true, declined: false });
    expect(run([{ type: 'decline' }, { type: 'accept' }])).toMatchObject({ accepted: false, declined: true });
  });
  it('decidir tira a pendência do orçamentista', () => {
    expect(pendingFor('orcamentista', initialState)).toHaveLength(1);
    expect(pendingFor('orcamentista', run([{ type: 'accept' }]))).toHaveLength(0);
  });
  it('a demanda dos livros guarda a decisão', () => {
    expect(run([{ type: 'books', value: 'ok' }]).books).toBe('ok');
    expect(run([{ type: 'books', value: 'no' }]).books).toBe('no');
  });
});

describe('ágape, coro e tarefas', () => {
  it('assumir um item põe a pessoa como responsável', () => {
    expect(run([{ type: 'take', item: 'suco' }]).itens).toEqual({ suco: 'você', pao: '' });
  });
  it('item já assumido não muda de dono', () => {
    const s = run([{ type: 'take', item: 'pao' }]);
    expect(run([{ type: 'take', item: 'pao' }], s)).toBe(s);
  });
  it('o modo leitura avança e volta em círculo', () => {
    expect(run([{ type: 'song', delta: 1 }]).song).toBe(3);
    expect(reducer({ ...initialState, song: 13 }, { type: 'song', delta: 1 }).song).toBe(0);
    expect(reducer({ ...initialState, song: 0 }, { type: 'song', delta: -1 }).song).toBe(13);
  });
  it('a fonte respeita o mínimo e o máximo', () => {
    let s = initialState;
    for (let i = 0; i < 30; i++) s = reducer(s, { type: 'size', delta: 2 });
    expect(s.size).toBe(MAX_SIZE);
    for (let i = 0; i < 30; i++) s = reducer(s, { type: 'size', delta: -2 });
    expect(s.size).toBe(MIN_SIZE);
  });
  it('marcar e desmarcar uma tarefa', () => {
    const s = run([{ type: 'toggleTask', task: 'x' }]);
    expect(s.done).toEqual(['x']);
    expect(run([{ type: 'toggleTask', task: 'x' }], s).done).toEqual([]);
  });
  it('cada perfil tem as próprias tarefas', () => {
    expect(tasksFor('coro', initialState)).toEqual(['Ensaiar o Hino Querubínico']);
    expect(tasksFor('catecumeno', initialState)).toEqual([]);
  });
  it('o formulário de nova demanda abre e fecha', () => {
    expect(run([{ type: 'toggleNewDem' }]).newDem).toBe(true);
    expect(run([{ type: 'toggleNewDem' }, { type: 'toggleNewDem' }]).newDem).toBe(false);
  });
  it('resetAll devolve o estado inicial', () => {
    expect(run([{ type: 'present' }, { type: 'bless' }, { type: 'take', item: 'suco' }, { type: 'resetAll' }])).toEqual(initialState);
  });
  it('o reducer nunca altera o estado recebido', () => {
    const frozen = Object.freeze({ ...initialState, rsvp: Object.freeze({}), itens: Object.freeze({ ...initialState.itens }), done: Object.freeze([]) as unknown as string[] });
    const acts: Action[] = [{ type: 'present' }, { type: 'rsvp', event: 'lit', value: 'p' }, { type: 'bless' }, { type: 'take', item: 'suco' }, { type: 'toggleTask', task: 'a' }, { type: 'song', delta: 1 }];
    for (const a of acts) expect(() => reducer(frozen as DemoState, a)).not.toThrow();
  });
});

describe('repositório', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      if (['node_modules', '.next', '.git', 'shots'].includes(f)) return [];
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
  const files = walk(root).filter((f) => /\.(ts|tsx|css|md|json|mjs|example)$/.test(f) && !f.endsWith('package-lock.json'));

  it('nenhum arquivo cita ferramentas de IA como autoria', () => {
    // os termos ficam invertidos para que este próprio arquivo não os contenha
    const termos = new RegExp(['edualc', 'ciporhtna', 'yb-derohtua-oc'].map((w) => [...w].reverse().join('')).join('|'), 'i');
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(termos);
  });
  it('o autor do pacote é Mateus Quintanilha', () => {
    expect(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).author).toBe('Mateus Quintanilha');
  });
  it('as variáveis de ambiente estão documentadas', () => {
    const env = readFileSync(join(root, '.env.example'), 'utf8');
    for (const k of ['NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_SITE_NAME', 'NEXT_PUBLIC_DEMO']) expect(env).toContain(k);
  });
  it('nenhum segredo está versionado', () => {
    expect(readFileSync(join(root, '.gitignore'), 'utf8')).toMatch(/\.env\*?\.local/);
  });
  it('o CSS não usa cantos arredondados', () => {
    const css = readFileSync(join(root, 'app/globals.css'), 'utf8');
    const values = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
    expect(values.filter((v) => v !== '0')).toEqual([]);
  });
  it('as imagens da pintura e do selo existem', () => {
    for (const f of ['saints.webp', 'saints-1100.webp', 'selo-512.png', 'selo-192.png', 'selo-64.png', 'og.jpg']) expect(existsSync(join(root, 'public/img', f)), f).toBe(true);
  });
  it('a pintura pesa menos de 700 kB', () => {
    expect(statSync(join(root, 'public/img/saints.webp')).size).toBeLessThan(700_000);
  });
});
