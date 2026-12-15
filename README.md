# Missão Ortodoxa da Bahia · Sistema da Missão

**Autor:** Mateus Quintanilha

Acesso: https://quintanilhadev.github.io/missao-ortodoxa-bahia/

O sistema segue o protótipo aprovado, tela por tela: os mesmos módulos, textos, exemplos e o visual bento escuro com a barra de navegação em vidro. No celular e no app Android ele ocupa a tela inteira; no computador aparece dentro da moldura de aparelho, com a barra "Ver como" para trocar de perfil.

## O que foi acrescentado ao protótipo

- **Agenda da catequese no Google Calendar**: em Catequese › Próximas, "Assinar no Google Calendar" (a agenda se atualiza sozinha) ou "Baixar arquivo .ics". Cada encontro também tem o botão "Adicionar ao Google Calendar".
- **Link da reunião gerado automaticamente**: cada encontro e cada horário (sábado 14h e domingo 18h) tem um link próprio, que vai junto no Google Calendar e aparece no botão "Entrar na reunião" 30 minutos antes.
- **Gravação só no app**: o vídeo toca dentro do app, sem opção de baixar.
- **Slides e resumo só para leitura**: abrem dentro do app, sem copiar, baixar, imprimir ou compartilhar.
- **Fontes livres**: links e arquivos da biblioteca podem ser abertos, baixados e compartilhados.

## Estrutura

- `site/index.html`: página e estilos do protótipo.
- `site/js/ev.js`: eventos de exemplo, links de reunião e geração da agenda.
- `site/js/lcd.js` e `site/js/fol.js`: calendário litúrgico e folheto da Divina Liturgia.
- `site/js/src/`: telas e funcionamento.
- `public/`: brasão, fontes, gravação de exemplo e arquivos da biblioteca.
- `android/`: app Android que abre o sistema publicado.

## Comandos

```bash
npm install
npm run build      # monta o site em out/
npm test           # testes da agenda
npm run serve &    # serve out/ em http://localhost:3100/missao-ortodoxa-bahia/
npm run test:e2e   # testes de navegador
```
