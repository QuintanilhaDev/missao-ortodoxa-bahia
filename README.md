# Missão Ortodoxa da Bahia

Plataforma da Missão em formato de app: catequese (agenda, histórico, dúvidas e fontes), cronograma, ágapes, recursos, coro, tarefas, pessoas e finanças.

**Autor:** Mateus Quintanilha

Acesso: https://quintanilhadev.github.io/missao-ortodoxa-bahia/

## O que a plataforma faz

- **Agenda da catequese**: cada tema acontece no sábado 14h e no domingo 18h. A agenda pode ser assinada no Google Calendar ou baixada em `.ics`, e cada encontro tem seu botão "Google Calendar". O link de cada reunião é gerado automaticamente e é único por encontro.
- **Gravações e materiais**: a gravação é assistida dentro do app, sem opção de baixar. Slides e resumos são só para leitura, sem baixar e sem compartilhar. As fontes (links e arquivos) podem ser abertas, baixadas e compartilhadas.
- **Dúvidas**: a pergunta vai para os catequistas. Um escreve a resposta e o outro valida: aprova, ou altera o texto, inclui fontes e materiais e indica uma catequese do histórico. Se houve alteração, o autor aceita ou não. Os dois conversam antes do envio. A resposta só é enviada quando os dois concordam. Depois, o catequista pode pedir para torná-la pública; quem perguntou decide.
- **Recursos**: depois da bênção do padre, quem fez a demanda envia os dados de pagamento, acompanha a entrega e envia a nota. Gabriel paga, lança na planilha e registra o recebimento na missão.

Esta versão é uma demonstração com dados fictícios, guardados no próprio aparelho. O menu de perfil permite ver o sistema como cada pessoa.

## Desenvolvimento

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # gera a pasta out/ (site estático)
npm test             # testes de lógica
node tests/serve.mjs & npm run test:e2e   # testes de navegador sobre o build
```

Variáveis (ver `.env.example`): `NEXT_PUBLIC_BASE_PATH` e `NEXT_PUBLIC_SITE_URL`.

## App Android

A pasta `android/` contém o app que espelha a plataforma: ele abre o endereço publicado, então toda atualização do site aparece no app na hora.
