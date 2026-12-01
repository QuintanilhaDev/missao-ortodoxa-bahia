# Missão Ortodoxa da Bahia · Sistema da Missão

Experiência navegável do Sistema da Missão: o visitante entra em uma igreja ortodoxa, onde o ícone dos cinco santos padres é o afresco da abside. Cada santo leva a uma área do sistema, e a câmera caminha pela nave até lá.

| Santo | Área | Módulos |
| --- | --- | --- |
| Santo Atanásio, o Grande | Catequese | Catecúmenos, turmas, dúvidas, biblioteca, aulas, presença, gravações |
| São Gregório de Nissa | Cronograma | Calendário, confirmações, aulas assistidas, batismos e crismas, calendário litúrgico |
| São Basílio, o Grande | Início | Painel, tarefas, pessoas e acessos |
| São Gregório, o Teólogo | Coro | Repertório, modo leitura, impressão |
| São Cirilo de Alexandria | Ágapes e Recursos | Ágapes, recursos, finanças |

O seletor **Ver como** troca entre os sete perfis (Padre, Administrador, Catequista, Membro, Catecúmeno, Coro e Orçamentista). O que o perfil não acessa não aparece, como no sistema real.

> **Demonstração.** Nomes, datas e números são fictícios. Nada é enviado a servidor algum: as ações ficam guardadas só no navegador de quem usa. Login, banco de dados e integração com o Google entram nas fases seguintes do plano.

## Duas versões

- **Desktop**: cena 3D em tempo real (Three.js), com percurso de câmera, velas, incenso, lâmpadas que balançam quando a câmera passa, piso com reflexo e a logo que reage ao cursor e acende o selo do piso.
- **Celular**: versão simples e leve, sem 3D, com os mesmos conteúdos.

Teclado no desktop: `1` a `5` entram nas áreas, `Esc` volta à pintura.

## Rodar

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Variáveis de ambiente

| Variável | Para que serve |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site (metadados e compartilhamento) |
| `NEXT_PUBLIC_SITE_NAME` | Nome exibido no título e no cabeçalho |
| `NEXT_PUBLIC_DEMO` | `1` mostra o aviso de demonstração; `0` esconde |

## Testes

```bash
npm run lint
npm run typecheck
npm test            # regras de acesso e do estado da demonstração
npm run build && npm start -- -p 3100
npm run test:e2e    # navegador: desktop e celular (usa o Chrome instalado)
```

## Estrutura

- `app/` — página, layout e estilos
- `components/` — experiência cinemática, versão simples e telas dos módulos
- `lib/data.ts` — módulos, abas e matriz de acesso por perfil
- `lib/store.ts` — estado da demonstração (funções puras)
- `lib/scene/` — a igreja: geometria, materiais e câmera
- `public/img/` — a pintura recortada, os rostos e o selo

Autor: Mateus Quintanilha
