# Missão Ortodoxa da Bahia · Sistema da Missão

**Autor:** Mateus Quintanilha

Acesso: https://quintanilhadev.github.io/missao-ortodoxa-bahia/

Sistema da missão com contas, perfis e dados reais, no layout do protótipo aprovado (bento escuro). No celular e no app Android, a navegação fica na barra embaixo; no computador, num menu lateral.

## Como funciona

- **Entrada**: cada pessoa entra com e-mail e senha. Quem ainda não tem acesso preenche o cadastro público (`…/#cadastro`). Gabriel (ou o padre) libera em Pessoas e perfis, escolhe o perfil e recebe uma senha provisória para enviar pelo WhatsApp. A pessoa troca a senha no perfil.
- **Perfis**: Padre, Gestão · administração (Gabriel, catequista do sábado), Gestão · catequese (Dionísio, catequista do domingo), Membro, Catecúmeno, Coro e Orçamentista. O perfil define os módulos e o que cada um pode fazer; as regras ficam no banco, não só na tela.
- **Administração**: visão geral com os números da missão em tempo real e a tela de aulas e materiais (gravação, slides, resumo e fontes de cada aula).
- **Tempo real**: o que uma pessoa faz aparece para as outras sem recarregar a página.
- **Catequese**: agenda assinável no Google Calendar (atualiza sozinha), link de reunião gerado para cada horário, link de presença enviado no chat da reunião (a presença não pode ser alterada), gravação só para assistir, slides e resumo só para leitura, fontes que podem ser baixadas e compartilhadas, dúvidas com revisão entre os catequistas.
- **Recursos**: demanda, orçamento, aprovação, bênção, dados de pagamento (visíveis só para quem pediu e para Gabriel), pagamento com tarefa de lançamento na planilha, nota e recebimento na missão.

## Estrutura

- `site/index.html`: página e estilos.
- `site/js/src/`: telas (`1-base`, `2-telas`, `3-app`) e dados, conta e administração (`4-dados`).
- `site/js/config.js`: endereço do banco e chave pública.
- `site/js/ev.js`: links de reunião e agenda da catequese.
- `site/js/lcd.js` e `site/js/fol.js`: calendário litúrgico e folheto da Divina Liturgia.
- `supabase/migrations/`: tabelas, regras de acesso, contas, arquivos e dados iniciais.
- `supabase/functions/agenda/`: agenda .ics da catequese para a assinatura no Google Calendar.
- `android/`: app Android que abre o sistema publicado (com envio de arquivos).

## Comandos

```bash
npm install
npm run build      # monta o site em out/
npm test           # testes da agenda e das regras do banco
npm run serve &    # serve out/ em http://localhost:3100/missao-ortodoxa-bahia/
CONTAS=contas.json npm run test:e2e   # fluxos completos contra o banco, com uma conta de cada perfil
```

`contas.json` (fora do repositório): `{"gabriel":["email","senha"],"padre":[…],"dionisio":[…],"membro":[…],"catec":[…],"coro":[…],"orc":[…]}`.

## Limites do plano gratuito

Arquivos de até 50 MB por envio (gravações longas: exporte em 480p) e 1 GB de armazenamento no total.
