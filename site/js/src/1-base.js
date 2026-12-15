(function(){
  var ROLES=[{id:'padre',n:'Padre'},{id:'gabriel',n:'Gabriel'},{id:'dionisio',n:'Dionísio'},{id:'membro',n:'Membro'},{id:'catec',n:'Catecúmeno'},{id:'coro',n:'Coro'},{id:'orc',n:'Orçamentista'}];
  /* a: acesso por perfil, na ordem de ROLES. E edita, P só o seu, V só consulta, N sem acesso */
  var M=[
    {id:'inicio',n:'Início',abas:[
      {n:'Painel',k:'painel',a:'VVVVVVV',d:'O que fazer agora, em ordem de prioridade, e o próximo evento.',f:['A primeira tarefa fica em destaque, com o botão que leva direto à ação','Tarefas incluem o que está esperando a pessoa: demandas para analisar, bênçãos para registrar, leituras para revisar','Próximo evento, com confirmação de presença','Andamento das minhas demandas (quem pediu)']}]},
    {id:'pessoas',n:'Pessoas e acessos',abas:[
      {n:'Formulário de cadastro',k:'formcad',pub:1,a:'EEEPPPP',d:'Link público para quem quer participar. Gabriel libera o acesso depois.',f:['Nome completo, e-mail, telefone e cidade','Para a catequese: tradição prévia, objetivo, dúvidas e dia da catequese (sábado 14h ou domingo 18h)','Cada dúvida vira um item na Catequese'],fl:['Nome completo','E-mail','Telefone','Cidade','Turma','Dúvidas']},
      {n:'Pessoas e perfis',k:'pessoas',a:'EEENNNN',d:'Todas as pessoas, com perfis e situação do acesso.',f:['Cadastros novos aguardando liberação','Gabriel atribui perfis e libera as credenciais','Desativar o acesso de quem sair (sugestão)'],fl:['Nome','E-mail','Telefone','Perfis','Situação do acesso']}]},
    {id:'catequese',n:'Catequese',abas:[
      {n:'Catecúmenos',k:'catecumenos',a:'EEENNNN',d:'Ficha de cada pessoa, da triagem à recepção.',f:['Filtros por objetivo, tradição prévia, origem e etapa','Ficha com presenças, dúvidas e leituras','Registro da triagem feita no Instagram'],fl:['Nome e sobrenome','Turma','Tradição prévia','Status (objetivo)','Etapa','Contato']},
      {n:'Próximas',k:'proximas',a:'EEEPPPP',d:'Os próximos temas, cada um com dois horários: sábado 14h (Gabriel) e domingo 18h (Dionísio).',f:['O catequista gera um link de presença e envia no chat do Meet','O link leva a pessoa de volta ao sistema, onde ela marca a presença uma única vez']},
      {n:'Histórico',k:'historico',a:'EEEPPPP',d:'As aulas que já aconteceram, uma por card.',f:['Gravação, slides, resumo e fontes dentro de cada aula, com player sem download','A pessoa vê em quais aulas esteve presente e revê o material de todas, inclusive das que faltou','A presença não pode ser alterada depois de marcada']},
      {n:'Dúvidas',k:'duvidas',a:'EEEPPPP',d:'Perguntas ao catequista, cada uma com seu chat privado.',f:['Perguntar ao catequista: status Aguardando resposta ou Respondida','Conversa só entre quem perguntou e o catequista','O catequista pode anexar materiais da biblioteca na resposta','O catequista pode pedir para tornar a pergunta e a resposta públicas; quem perguntou aprova ou não']},
      {n:'Biblioteca',k:'biblioteca',a:'EEENNNN',d:'Materiais do catequista: livros, links, documentos e arquivos.',f:['Anexados às respostas das dúvidas','Quem perguntou, e quem vê a dúvida se ela for pública, acessa o anexo']}]},
    {id:'financas',n:'Finanças',abas:[
      {n:'Custos fixos',k:'custos',a:'EEENNNN',d:'Gastos mensais recorrentes. O fluxo de caixa fica na planilha, fora do sistema.',f:['Total mensal previsto'],fl:['Nome','Custo médio','Prioridade (1 a 10)','URL']},
      {n:'Prioridades de compra',k:'prior',a:'EEENNNN',d:'O que a missão precisa comprar, em ordem de prioridade.',f:['Transformar um item em demanda em Recursos','Status acompanha a demanda: Pesquisando, Processando, Pago (sugestão)'],fl:['Item','Valor previsto','Prioridade (1 a 10)','Link de compra','Status']}]},
    {id:'recursos',n:'Recursos',abas:[
      {n:'Demandas',k:'demandas',a:'EEEPPPP',d:'O pedido de um recurso, com motivo e contexto.',f:['Qualquer pessoa cria uma demanda','Gabriel aprova para orçamento; para negar, leva antes ao padre','Quem pediu pode apelar e acompanha cada etapa'],fl:['Recurso','Motivo do pedido','Contexto','Anexos','Status']},
      {n:'Cotações',k:'cotacoes',a:'EEEPPPP',d:'Uma linha por empresa consultada.',f:['O orçamentista aceita ou recusa; se recusar, vai para o próximo','Quem pediu vê as cotações da própria demanda','Mínimo de 3 cotações (sugestão)'],fl:['Empresa','Valor total','Frete','Prazo de entrega','Validade da proposta']},
      {n:'Aprovação e bênção',k:'aprovacao',a:'EEEPPPP',d:'Gabriel decide a compra; o padre dá a bênção final.',f:['Comparativo lado a lado','Gabriel consulta o padre e registra se houve bênção','Quem pediu vê a aprovação e a bênção']},
      {n:'Compra e entrega',k:'compra',a:'EEEPPPP',d:'Do pagamento até o recurso chegar à missão.',f:['Pagamento gera tarefa para lançar na planilha','Quem pediu garante a chegada e confirma o recebimento'],fl:['Data do pagamento','Previsão de entrega','Recebido em','Comprovante']}]},
    {id:'cronograma',n:'Cronograma',abas:[
      {n:'Calendário',k:'calendario',a:'EEEVVVV',d:'Todos os eventos num só lugar.',f:['Lista (principal) e mês, com filtro por tipo de evento','Confirmação de presença em cada evento: provável, improvável ou não vou poder ir','Contagem de confirmações para o padre, Gabriel e Dionísio; a da Liturgia vira o número do ágape','Material das aulas (slides e fontes) só para quem esteve presente','Calendário juliano revisado, com dados do site da GOARCH']}]},
    {id:'agapes',n:'Ágapes',abas:[
      {n:'Agenda de ágapes',k:'agenda',a:'EEEVVVV',d:'Cada ágape nasce de uma Divina Liturgia. Ao abrir, a lista do que levar.',f:['Data, local e pessoas estimadas pelas confirmações','Custeio por ágape: caixa, cada um leva ou misto (D8)','Lista do que levar, começando pela prósfora fixa; membros assumem itens pelo celular','Item pago pelo caixa gera tarefa para Gabriel lançar na planilha'],fl:['Data','Liturgia','Pessoas estimadas','Custeio']}]},
    {id:'coro',n:'Coro',abas:[
      {n:'Repertório',k:'repertorio',a:'EEENNVN',d:'Cantos na ordem da Divina Liturgia, com variações.',f:['Variação com texto, partitura e áudio','Busca pelo nome do canto'],fl:['Canto','Momento da Liturgia','Variação','Idioma','Partitura','Áudio']},
      {n:'Modo leitura',k:'leitura',a:'EEENNVN',d:'Tela de ensaio e de Liturgia, pensada para tablet.',f:['Tela cheia e fonte ajustável','Avançar na ordem da Liturgia','Tela sempre acesa (sugestão)']},
      {n:'Impressão',k:'impressao',a:'EEENNVN',d:'Versões para imprimir.',f:['PDF por canto','Caderno da Liturgia (sugestão)']},
      {n:'Folheto litúrgico',k:'folheto',a:'EEENNVN',d:'O guia dos fiéis da Divina Liturgia de São João Crisóstomo, na ordem do folheto original.',f:['Todo o folheto aberto, seção por seção','Siglas P, D, C e L marcam quem fala','Orientações (rubricas) em itálico']}]},
    {id:'tarefas',n:'Tarefas',abas:[
      {n:'Tarefas',k:'tarefas',a:'EEEPPPP',d:'O que precisa ser feito, por quem e até quando.',f:['Cada pessoa vê só as dela; padre, Gabriel e Dionísio veem todas','Tarefas automáticas para lançar pagamentos na planilha','Aviso perto do prazo (sugestão)']}]}
    ,{id:'liturgico',n:'Calendário litúrgico',abas:[
      {n:'Calendário litúrgico',k:'litur',a:'VVVVVVV',d:'Dia a dia do calendário da Igreja, com leituras e abstinência.',f:['Consulta apenas, fora do fluxo principal do app','Cada dia abre os detalhes: santos e festas, leituras e abstinência','Dados do calendário Orthodox Feasts da GOARCH']}]}
  ];
  var DARK=['inicio','cronograma','liturgico','catequese','recursos','tarefas','agapes'];
  var TODAY='2026-12-11';
  var TY={lit:'Divina Liturgia',cat:'Catequese',rec:'Recepção',agape:'Ágape',out:'Outro evento'};
  var FIL=[['todos','Todos'],['lit','Divina Liturgia'],['cat','Catequese'],['rec','Recepção'],['out','Outros']];
  function grp(ty){return ty==='agape'?'lit':ty}
  var WD=['dom','seg','ter','qua','qui','sex','sáb'],MN=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  /* Eventos de exemplo (js/ev.js). A reunião da catequese tem link próprio, gerado pelo sistema. */
  var EV=window.__EV.map(function(e){return e.w==='Online · Meet'?Object.assign({},e,{w:'Online · reunião pelo app'}):e});
  var AG=window.__AG;
  var LCD=window.__LCD;
  var FOL=window.__FOL;
  var FOLICON='';
  var FL={S:'Abstinência estrita',W:'Abstinência · vinho e azeite permitidos',F:'Abstinência · peixe permitido',D:'Abstinência · laticínios, ovos e peixe permitidos',X:'Sem abstinência','':'Sem abstinência indicada no calendário'};
  var LC=LCD.map(function(x){return {id:'lc'+x.d,d:x.d,o:0,ty:'litc',n:x.t,x:x,rd:[x.m,x.o,x.e,x.g].filter(Boolean).join(' · '),f:x.f}});
  var ORDER=['inicio','cronograma','catequese','recursos','tarefas','agapes','coro','financas','pessoas','liturgico'];
  var SHORT={inicio:'Início',cronograma:'Cronograma',catequese:'Catequese',recursos:'Recursos',tarefas:'Tarefas',agapes:'Ágapes',liturgico:'Litúrgico',coro:'Coro',financas:'Finanças',pessoas:'Pessoas'};
  var LV={E:'edita',P:'só o que é seu',V:'só consulta'};
  var TAG={E:'Você edita',P:'Só o que é seu',V:'Somente leitura'};
  var RS={c:'Eu vou',p:'Provável',i:'Improvável',n:'Não vou'},RK=['c','p','i','n'];
  function myDay(){return S.role==='catec'?'d':'s'}
  function effDay(e){var m=myDay();return S.alt[e.id]?(m==='s'?'d':'s'):m}
  function effD(e){return e.hs&&!isAdm()?(effDay(e)==='s'?e.d:e.d2):e.d}
  function hasDay(e,iso){return e.hs?(isAdm()?(e.d===iso||e.d2===iso):effD(e)===iso):e.d===iso}
  function DL(d){return d==='s'?'Sábado · 14h':'Domingo · 18h'}
  function when(e){if(e.hs){if(isAdm())return dlab(e.d)+' · 14h<br>'+dlab(e.d2)+' · 18h';return effDay(e)==='s'?dlab(e.d)+' · 14h':dlab(e.d2)+' · 18h'}return dlab(e.d)+(e.t&&e.t!=='após'?' · '+e.t:'')}
  function inWin(d,hh){var st=new Date(d+'T'+hh+':00').getTime(),n=new Date(S.now+':00').getTime();return n>=st-30*60000&&n<=st+120*60000}
  function mOpen(e){if(isAdm())return {s:inWin(e.d,'14:00'),d:inWin(e.d2,'18:00')};var dy=effDay(e),o={s:false,d:false};o[dy]=inWin(dy==='s'?e.d:e.d2,dy==='s'?'14:00':'18:00');return o}
  function mbtn(e){var o=mOpen(e);return isAdm()?(o.s?'<button class="k-sm n" type="button" data-meet="'+AG.meet(e,'s')+'">Reunião sáb 14h</button>':'')+(o.d?'<button class="k-sm n" type="button" data-meet="'+AG.meet(e,'d')+'">Reunião dom 18h</button>':''):(o.s||o.d?'<button class="k-sm n" type="button" data-meet="'+AG.meet(e,effDay(e))+'">Entrar na reunião</button>':'')}
  function isAdm(){return lvl(M.filter(function(z){return z.id==='cronograma'})[0].abas[0])==='E'}
  function vis(e){if(e.ty!=='agape'||isAdm())return true;var l=EV.filter(function(z){return z.ty==='lit'&&z.d===e.d})[0];return !!l&&S.rsvp[l.id]==='c'}
  function rsv(e){return upc(e)&&e.ty!=='litc'}
  /* Encontro de catequese segue "próximo" até o horário de domingo. */
  function upc(e){return (e.hs?e.d2:e.d)>=TODAY}
  function goes(id){var v=S.rsvp[id];return v==='c'||v==='p'}
  function rsb(e){var v=S.rsvp[e.id];return '<div class="rs" role="group" aria-label="Vai ou não?">'+RK.map(function(k){return '<button type="button" class="'+(v===k?'on':'')+'" data-rsvp="'+e.id+':'+k+'" aria-pressed="'+(v===k)+'">'+RS[k]+'</button>'}).join('')+'</div>'}
  var STEPS=['Demanda enviada','Aprovada para orçamento','Orçamentista aceitou','Cotações registradas','Compra aprovada por Gabriel','Bênção do padre','Dados de pagamento','Paga','Nota e entrega','Recebida na missão'];
  var STATUS={5:'aguardando a bênção',6:'aguardando dados de pagamento',7:'aguardando pagamento',8:'a caminho',9:'recebida na missão'};
  var DVT=['Liturgia','Sacramentos','Jejum e oração','Bíblia','Igreja e Concílios','Ícones e vida da Igreja','Outros'];
  var SONGS=['Kyrie Eleison','Filho Unigênito','Trisagion','Aleluia','Hino Querubínico','Trindade Consubstancial e Indivisível','É digno e justo adorar o Pai','Triplamente Santo','Nós te louvamos','É verdadeiramente digno e justo','Um só é santo','Kinonikon','Salmo 135','Vimos a verdadeira luz'];
  var TEXT={'Trisagion':'Santo Deus, Santo forte, Santo imortal, tem piedade de nós! <span class="meta">(3 vezes)</span>'};
  var S={dv:[{id:'d1',who:'Ana',me:1,q:'Como funciona a confissão?',st:'ans',vis:'priv',m:[{f:'a',t:'Como funciona a confissão?'},{f:'c',by:'Gabriel',t:'Começa pelo exame de consciência. Deixei uma leitura para você se preparar.',att:['l1']}]},{id:'d2',who:'Pedro',q:'Por que o jejum antes da comunhão?',st:'rev',vis:'priv',dr:{by:'dionisio',t:'O jejum antes da comunhão prepara o corpo e a alma para receber o Corpo e o Sangue de Cristo.',att:[],ref:[],disc:[],sug:null},m:[{f:'a',t:'Por que o jejum antes da comunhão?'}]},{id:'d3',who:'Lucas',q:'O que significa Theotokos?',st:'done',vis:'pub',tema:'Igreja e Concílios',m:[{f:'a',t:'O que significa Theotokos?'},{f:'c',by:'Dionísio',t:'É o título dado a Maria como Mãe de Deus, definido no Concílio de Éfeso.',att:['l2']}]},{id:'d4',who:'Ana',me:1,q:'Qual a diferença entre ícone e imagem?',st:'done',vis:'ask',tema:'Ícones e vida da Igreja',m:[{f:'a',t:'Qual a diferença entre ícone e imagem?'},{f:'c',by:'Gabriel',t:'O ícone é venerado e tem teologia própria. Anexei um texto sobre isso.',att:['l3']}]}],lcd:null,lcb:null,lcn:14,dvo:null,refs:[],note:'',rvf:false,dvt:'p',dvf:'todos',draft:'',attach:[],lib:[{id:'l1',ty:'Documento',t:'Preparação para a confissão',u:'fontes/preparacao-para-a-confissao.pdf'},{id:'l2',ty:'Livro',t:'Atas do Concílio de Éfeso',u:'fontes/atas-do-concilio-de-efeso.pdf'},{id:'l3',ty:'Link',t:'Artigo: o ícone na Igreja',u:'fontes/o-icone-na-igreja.html'},{id:'l4',ty:'Livro',t:'A Igreja Ortodoxa, de Timothy Ware',u:'fontes/a-igreja-ortodoxa.pdf'},{id:'l5',ty:'Arquivo',t:'Slides: Sacramentos',u:'fontes/slides-sacramentos.pdf'}],libForm:false,now:'2026-12-11T10:00',alt:{},play:{},vt:{},mat:null,link:{},pres:{},hor:{},ev:null,editing:false,confirmDel:false,role:'gabriel',mod:'inicio',aba:0,sheet:false,fsh:null,present:false,rsvp:{},dem:5,denied:false,appeal:false,task:false,accepted:false,declined:false,books:'',rdo:null,rdx:null,trash:[],pl:[],tk:[],tkForm:false,cust:'misto',th:'dark',ago:null,cro:null,coq:'',crForm:false,ff:null,cf:[{id:'f1',n:'Aluguel do local',v:900,pr:10,u:''},{id:'f2',n:'Internet',v:120,pr:8,u:''},{id:'f3',n:'Ferramentas online (Meet e armazenamento)',v:60,pr:6,u:''}],pc:[{id:'p1',n:'Turíbulo novo',v:1300,pr:9,u:'',dm:'dm1'},{id:'p2',n:'Livros para a biblioteca da catequese',v:800,pr:7,u:'',dm:'dm2'},{id:'p3',n:'Caixa de som',v:450,pr:6,u:'',dm:''},{id:'p4',n:'Estante para livros',v:350,pr:4,u:'',dm:''}],pend:[{id:'n1',nome:'Bruno Teixeira',email:'bruno.teixeira@exemplo.com',contato:'(71) 90000-0011',local:'Lauro de Freitas, BA, Brasil',nasc:'1995-08-21',trad:'Igreja Batista',status:'Aprender mais',dia:'s',dv:'Como a Igreja Ortodoxa entende a salvação?'},{id:'n2',nome:'Sofia Andrade',email:'sofia.andrade@exemplo.com',contato:'(71) 90000-0012',local:'Salvador, BA, Brasil',nasc:'2001-02-09',trad:'Não denominacional',status:'Ser recebido',dia:'d',dv:''}],pacc:{},pper:{},psel:null,cad:false,prof:false,pfe:false,cato:null,photo:{},pf:{padre:{nome:'Padre',email:'padre@exemplo.com',contato:'(71) 90000-0100',local:'Salvador, BA, Brasil'},gabriel:{nome:'Gabriel',email:'gabriel@exemplo.com',contato:'(71) 90000-0101',local:'Salvador, BA, Brasil'},dionisio:{nome:'Dionísio',email:'dionisio@exemplo.com',contato:'(71) 90000-0102',local:'Salvador, BA, Brasil'},coro:{nome:'Marta Reis',email:'marta@exemplo.com',contato:'(71) 90000-0103',local:'Salvador, BA, Brasil'},orc:{nome:'Rafael Prado',email:'rafael@exemplo.com',contato:'(71) 90000-0104',local:'Salvador, BA, Brasil'}},cats:seedCats(),itForm:false,itCx:false,itName:'',itm:{ag:[{id:'i1',n:'Prósfora',r:'Marta',rb:'coro',fx:1},{id:'i2',n:'Suco (3 L)',r:''},{id:'i3',n:'Pão',r:''},{id:'i4',n:'Frutas',r:'João',cx:1}]},rd:seedDm(),cqo:null,qform:false,newDem:false,itens:{suco:'',pao:''},song:2,size:26,last:'',view:'mes',filter:'todos',sel:'2026-12-11',cm:{y:2026,m:11},allPast:false};

  /* Horário: o exemplo começa na sexta 11/12 às 10h, como no protótipo. */
  var CLK=[['2026-12-11T10:00','Sex 11/12 · 10h'],['2026-12-12T13:40','Sáb 12/12 · 13h40'],['2026-12-12T16:30','Sáb 12/12 · 16h30'],['2026-12-13T17:40','Dom 13/12 · 17h40'],['real','Hora real de Salvador']];
  S.clk=CLK[0][0];
  function nowBahia(){return new Date(Date.now()-3*3600000).toISOString().slice(0,16)}
  var ICN={inicio:'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10',cronograma:'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',catequese:'M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11',recursos:'M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',tarefas:'M4.5 12.5l5 5 10-11',agapes:'M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9.5h2a2 2 0 0 1 0 4h-2M4 20.5h13',coro:'M9 18V5.5l10-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',financas:'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7v10M14.5 9.3c-.5-.8-1.4-1.3-2.5-1.3-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.5-2.5-1.3',pessoas:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 3.5 6',liturgico:'M12 3v18M7.5 8h9M9 16l6 2',mais:'M5 12h.01M12 12h.01M19 12h.01'};
  function icon(id){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ICN[id]||ICN.mais)+'"/></svg>'}
  function $(id){return document.getElementById(id)}
  function ri(){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===S.role)return i;return 0}
  function rn(){return ROLES[ri()].n}
  function lvl(a){return a.a.charAt(ri())}
  function admin(){return ['padre','gabriel','dionisio'].indexOf(S.role)>=0}
  function sug(f){return / \(sugestão\)$/.test(f)}
  function clean(f){return f.replace(/ \(sugestão\)$/,'')}
  function bar(w,c){return '<span class="bar '+(c||'')+'" style="width:'+w+'%"></span>'}
  function tag(L){return ''}
  function visAbas(m){var o=[];m.abas.forEach(function(a,i){var L=lvl(a);if(L==='N'||(a.pub&&L!=='E'))return;o.push(i)});return o}
  function ord(){return (S.role==='membro'||S.role==='catec'||S.role==='coro')?['inicio','cronograma','catequese','liturgico','tarefas','agapes','coro','financas','pessoas','recursos']:ORDER}
  function visMods(){return ord().map(function(id){return M.filter(function(m){return m.id===id})[0]}).filter(function(m){return visAbas(m).length})}
  function card(t,body){return '<div class="card">'+(t?'<div class="ct">'+t+'</div>':'')+body+'</div>'}

  function todo(r){
    var t=[];
    function add(x,m,b,go,act){t.push({t:x,m:m,b:b,go:go,act:act})}
    S.pend.forEach(function(z){if(r==='gabriel')add('Liberar o acesso de '+z.nome.split(' ')[0],'cadastro novo · aguardando liberação','Revisar cadastro','','ppopen:'+z.id)});
    S.dv.forEach(function(z){if(!z.dr)return;var ot=z.dr.by==='gabriel'?'dionisio':'gabriel';
      if(z.st==='rev'&&r===ot)add('Revisar a resposta de '+NM[z.dr.by]+' para '+z.who,'dúvida · aguardando sua revisão','Revisar','','dvopen:'+z.id);
      if(z.st==='chg'&&r===z.dr.by)add('Ver as sugestões de '+NM[ot]+' para '+z.who,'dúvida · aguardando sua decisão','Ver sugestões','','dvopen:'+z.id)});
    var nw=S.dv.filter(function(z){return z.st==='wait'}).length;
    if((r==='gabriel'||r==='dionisio')&&nw)add('Responder '+nw+(nw>1?' dúvidas':' dúvida')+' de catecúmenos','catequese · aguardando resposta','Abrir dúvidas','catequese:3');
    dms().forEach(function(z){if(z.by!==r)return;var n=z.n.toLowerCase();
      if(z.s==='pix')add('Enviar os dados de pagamento: '+n,'compra abençoada · Gabriel faz o pagamento','Enviar dados','','rdopen:'+z.id);
      if(z.s==='caminho'&&!z.nota)add('Enviar a nota: '+n,'pagamento feito · cuide da entrega','Enviar a nota','','rdopen:'+z.id)});
    if(r==='gabriel'){
      S.pl.forEach(function(n,i){add('Lançar na planilha de fluxo de caixa: '+String(n).toLowerCase(),'pagamento registrado agora','Marcar como feito','','donetask:'+i)});
      dms().forEach(function(z){var n=z.n.toLowerCase();
        if(z.s==='analise')add('Analisar a demanda: '+n,'pedido de '+z.who+' · '+z.d,'Analisar','','rdopen:'+z.id);
        if(z.s==='aval')add('Avaliar os orçamentos: '+n,z.q.length+(z.q.length>1?' orçamentos':' orçamento')+' · aguardando você','Avaliar','','cqopen:'+z.id);
        if(z.s==='bencao')add('Consultar o padre e registrar a bênção: '+n,'demanda de '+z.who+' · aguardando você','Registrar a bênção','','rdopen:'+z.id);
        if(z.s==='caminho')add('Registrar o recebimento: '+n,(z.nota?'nota enviada':'ainda sem nota')+' · confirmar a chegada','Registrar recebimento','','rdopen:'+z.id);
        if(z.s==='pagar')add('Registrar o pagamento: '+n,'dados de pagamento de '+z.who+' recebidos','Registrar pagamento','','rdopen:'+z.id);
        if(z.s==='orc'&&!z.rec)add('Aceitar ou recusar a demanda: '+n,'você é o orçamentista','Responder','','cqopen:'+z.id);
        if(z.s==='cot')add('Registrar os orçamentos: '+n,z.q.length+' registrados','Registrar','','cqopen:'+z.id)})

    }else if(r==='dionisio'){


    }else if(r==='padre'){
      add('Agendar a recepção de Helena','aguardando a data','Agendar','cronograma:0');
    }else if(r==='membro'){

      var age=EV.filter(function(z){return z.id==='ag'})[0];if(age&&vis(age)&&!itemsOf('ag').some(function(z){return z.rb===r}))add('Escolher um item para o ágape de domingo','ágape de dom 13/12','Escolher um item','','agopen:ag');
    }else if(r==='catec'){
      var ec=EV.filter(function(z){return z.id==='c1'})[0],dm=ec&&effDay(ec)==='d';add('Entrar na aula de '+(dm?'domingo':'sábado'),dm?'dom 13/12 · 18h':'sáb 12/12 · 14h','Entrar na chamada','catequese:1');
    }else if(r==='coro'){
      add('Ensaiar o Hino Querubínico','antes da Liturgia de domingo','Abrir modo leitura','coro:1');
    }else if(r==='orc'){
      dms().forEach(function(z){var n=z.n.toLowerCase();
        if(z.s==='orc'&&!z.rec)add('Aceitar ou recusar a demanda: '+n,'aprovada por Gabriel','Responder','','cqopen:'+z.id);
        if(z.s==='cot')add('Registrar os orçamentos: '+n,z.q.length+' registrados','Registrar','','cqopen:'+z.id)})
    }
    S.tk.filter(function(z){return z.to===r&&!z.done}).forEach(function(z){add(z.t,z.pz?'prazo '+z.pz.slice(8,10)+'/'+z.pz.slice(5,7):'da equipe','Marcar como feito','','tkdone:'+z.id)});
    return t;
  }
  function tgt(x){return x.act?'data-act="'+x.act+'"':'data-go="'+x.go+'"'}
  function pend(r){
    var D=dms();function cn(st){return D.filter(function(z){return z.s===st}).length}
    if(r==='gabriel')return (cn('analise')?[cn('analise')+' demanda(s) para analisar']:[]).concat(cn('aval')?[cn('aval')+' para avaliar orçamentos']:[],cn('bencao')?['1 bênção para registrar']:[],['1 leitura para revisar']);
    if(r==='dionisio')return ['3 dúvidas abertas','1 leitura para revisar'];
    if(r==='padre')return ['1 recepção para agendar'];
    if(r==='orc')return D.filter(function(z){return (z.s==='orc'&&!z.rec)||z.s==='cot'}).length?['Demanda para orçamento']:[];
    if(r==='catec')return ['Aula de hoje às 14h'];
    return [];
  }
  var LOGO='img/selo-192.png';
  function seedDm(){return [
    {id:'dm1',n:'Turíbulo novo',who:'Ana',by:'membro',d:'27/11',s:'bencao',rec:false,ap:false,q:[
      {id:'q1',emp:'Empresa A',site:'www.empresa-a.com.br',ig:'@empresaa',tel:'(71) 90000-0001',pr:'R$ 1.280',ds:'Descrição do item e das condições da proposta.',pz:'12 dias',r:'ok'},
      {id:'q2',emp:'Empresa B',site:'www.empresa-b.com.br',ig:'@empresab',tel:'(71) 90000-0002',pr:'R$ 1.340',ds:'Descrição do item e das condições da proposta.',pz:'7 dias',r:'no'},
      {id:'q3',emp:'Empresa C',site:'www.empresa-c.com.br',ig:'@empresac',tel:'(71) 90000-0003',pr:'R$ 1.450',ds:'Descrição do item e das condições da proposta.',pz:'15 dias',r:'no'}]},
    {id:'dm2',n:'Livros para a biblioteca da catequese',who:'João',by:'',d:'30/11',s:'analise',rec:false,ap:false,q:[]}]}
  var IDX={analise:1,neg:1,orc:2,cot:3,aval:4,bencao:5,bneg:5,pix:6,pagar:7,caminho:8,fim:9};
  function dms(){return S.rd}
  function esc(t){return String(t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function tdays(z){var a=Date.UTC(+TODAY.slice(0,4),+TODAY.slice(5,7)-1,+TODAY.slice(8,10)),b=Date.UTC(+z.del.slice(0,4),+z.del.slice(5,7)-1,+z.del.slice(8,10));return 15-Math.round((a-b)/864e5)}
  function trashed(){return S.trash.filter(function(z){return tdays(z)>0})}
  var NM={padre:'Padre',gabriel:'Gabriel',dionisio:'Dionísio',membro:'Ana',catec:'Catecúmeno',coro:'Marta',orc:'Orçamentista'};
  function itemsOf(id){return S.itm[id]||(S.itm[id]=[{id:'i'+id,n:'Prósfora',r:'',fx:1}])}
  function seedCats(){var T='Triagem concluída',C='Em catequese';return [
    {id:'c1',nome:'Ana Souza',email:'ana.souza@exemplo.com',contato:'(71) 90000-0001',local:'Salvador, BA, Brasil',status:'Ser recebido',trad:'Igreja Romana',nasc:'2002-03-14',atrib:'Amigo',entrada:'2025-10-28',dia:'s',etapa:T},
    {id:'c2',nome:'Pedro Alves',email:'pedro.alves@exemplo.com',contato:'(71) 90000-0002',local:'Feira de Santana, BA, Brasil',status:'Ser recebido',trad:'Igreja Batista',nasc:'1997-07-02',atrib:'Instagram',entrada:'2026-04-03',dia:'d',etapa:C},
    {id:'c3',nome:'Irene Costa',email:'irene.costa@exemplo.com',contato:'(71) 90000-0003',local:'Salvador, BA, Brasil',status:'Aprender mais',trad:'Pentecostalismo',nasc:'1995-11-23',atrib:'Amigo',entrada:'2026-02-10',dia:'s',etapa:C},
    {id:'c4',nome:'Marcos Lima',email:'marcos.lima@exemplo.com',contato:'(71) 90000-0004',local:'Vitória da Conquista, BA, Brasil',status:'Ser recebido',trad:'Não denominacional',nasc:'1972-05-30',atrib:'Site',entrada:'2025-01-15',dia:'d',etapa:C},
    {id:'c5',nome:'Lucas Ribeiro',email:'lucas.ribeiro@exemplo.com',contato:'(71) 90000-0005',local:'Aracaju, SE, Brasil',status:'Aprender mais',trad:'Matriz Africana',nasc:'1999-09-09',atrib:'Instagram',entrada:'2025-11-09',dia:'s',etapa:C},
    {id:'c6',nome:'Clara Nunes',email:'clara.nunes@exemplo.com',contato:'(71) 90000-0006',local:'Salvador, BA, Brasil',status:'Ser recebido',trad:'Neopentecostalismo',nasc:'2007-01-18',atrib:'Instagram',entrada:'2026-06-21',dia:'d',etapa:T},
    {id:'c7',nome:'Helena Duarte',email:'helena.duarte@exemplo.com',contato:'(71) 90000-0007',local:'Belém, PA, Brasil',status:'Ser recebido',trad:'Igreja Romana',nasc:'2004-06-27',atrib:'Amigo',entrada:'2026-08-23',dia:'s',etapa:'Pronta para a recepção'}]}
  var PST=['Ser recebido','Aprender mais','Já sou recebido'],PTR=['Igreja Romana','Igreja Batista','Pentecostalismo','Neopentecostalismo','Matriz Africana','Não denominacional','Outra'],PAT=['Instagram','Amigo','Site','Outro'];
  function pfOf(r){return r==='membro'?S.cats[0]:r==='catec'?S.cats[1]:S.pf[r]}
  function isCat(r){return r==='membro'||r==='catec'}
  function pfKey(r){var o=pfOf(r);return o.id||r}
  function avatar(o,key,cls){var ph=S.photo[key];return ph?'<img class="av '+(cls||'')+'" src="'+ph+'" alt="">':'<span class="av '+(cls||'')+'" aria-hidden="true">'+esc(o.nome.charAt(0))+'</span>'}
  function whoHtml(){var o=pfOf(S.role);return avatar(o,pfKey(S.role))+'<span>'+esc(o.nome.split(' ')[0])+'</span>'}
  function fmtD(i){return i?i.slice(8,10)+'/'+i.slice(5,7)+'/'+i.slice(0,4):''}
  function cqOf(o){var past=EV.filter(function(z){return z.ty==='cat'&&z.d<TODAY}).sort(function(p,q){return p.d<q.d?1:-1}).map(function(z){return z.n}),k=(+o.id.slice(1))%3;return past.slice(k,k+3)}
  function ageOf(n){if(!n)return '';var a=+TODAY.slice(0,4)-+n.slice(0,4);if(TODAY.slice(5)<n.slice(5))a--;return a}
  function infoRows(o,gest){return qrow('E-mail',esc(o.email))+qrow('Contato',esc(o.contato))+qrow('Local',esc(o.local))+(o.status?qrow('Nascimento',o.nasc?fmtD(o.nasc)+' · '+ageOf(o.nasc)+' anos':'—')+qrow('Tradição prévia',esc(o.trad))+qrow('Como conheceu',esc(o.atrib))+qrow('Entrada no catecumenato',fmtD(o.entrada))+qrow('Horário da catequese',o.dia==='s'?'Sábado 14h':'Domingo 18h')+(gest?qrow('Etapa',o.etapa):''):'')}
  function profPage(){
    var r=S.role,o=pfOf(r),key=pfKey(r),cat=isCat(r),back='<button class="btn sm" type="button" data-act="profback">‹ Voltar</button>';
    if(S.pfe){
      var f='<div class="kt fm"><b>Editar perfil</b><span class="k-lbl">Nome</span><input id="pf-nome" type="text" value="'+esc(o.nome)+'"><span class="k-lbl">E-mail</span><input id="pf-email" type="text" value="'+esc(o.email)+'"><span class="k-lbl">Contato</span><input id="pf-contato" type="text" value="'+esc(o.contato)+'"><span class="k-lbl">Local</span><input id="pf-local" type="text" value="'+esc(o.local)+'">';
      if(cat){
        function sel(id,L,v){return '<select id="'+id+'">'+L.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('')+'</select>'}
        f+='<span class="k-lbl">Data de nascimento</span><input id="pf-nasc" type="date" max="'+TODAY+'" value="'+(o.nasc||'')+'"><span class="k-lbl">Status</span>'+sel('pf-status',PST,o.status)+'<span class="k-lbl">Tradição prévia</span>'+sel('pf-trad',PTR,o.trad)+'<span class="k-lbl">Como conheceu a missão</span>'+sel('pf-atrib',PAT,o.atrib);
      }
      return back+f+'</div><div class="row2"><button class="btn primary" type="button" data-act="pfsave">Salvar</button><button class="btn" type="button" data-act="pfcancel">Cancelar</button></div>';
    }
    var h=back+'<div class="kt pfh">'+avatar(o,key,'lg')+'<b>'+esc(o.nome)+'</b><span class="ev-sub">'+NM2[r]+'</span>'+(cat?'<div class="tags"><span class="chip">'+o.status+'</span></div>':'')+'<div class="row2"><button class="btn sm" type="button" data-act="pfedit">Editar perfil</button><label class="btn sm" for="pf-photo">'+(S.photo[key]?'Trocar foto':'Adicionar foto')+'</label><input id="pf-photo" type="file" accept="image/*" hidden></div></div>';
    h+='<div class="kt"><span class="k-lbl">Dados do cadastro</span>'+infoRows(o,false)+'</div>';
    h+='<div class="kt"><span class="k-lbl">Aparência</span><div class="seg" role="group" aria-label="Tema"><button type="button" class="'+(S.th==='dark'?'on':'')+'" data-act="th:dark" aria-pressed="'+(S.th==='dark')+'">Escuro</button><button type="button" class="'+(S.th==='light'?'on':'')+'" data-act="th:light" aria-pressed="'+(S.th==='light')+'">Claro</button></div></div>';
    h+='<div class="kt demo"><span class="k-lbl">Demonstração · ver o sistema como</span><div class="tags">'+ROLES.map(function(x){return '<button type="button" class="fc'+(x.id===S.role?' on':'')+'" data-r="'+x.id+'" aria-pressed="'+(x.id===S.role)+'">'+x.n+'</button>'}).join('')+'</div><span class="k-lbl" style="margin-top:12px">Horário da demonstração</span><select id="clk" aria-label="Horário da demonstração">'+CLK.map(function(c){return '<option value="'+c[0]+'"'+(c[0]===S.clk?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select><span class="ev-sub">Esta versão ainda não tem login. Troque o perfil para ver cada etapa pelos olhos de cada pessoa.</span></div>';
    if(cat)h+='<div class="kt"><span class="k-lbl">Catequeses</span><div class="tags">'+cqOf(o).map(function(n){return '<span class="chip">'+n+'</span>'}).join('')+'</div></div>';
    return h+'<div class="hint">Estes dados vêm do seu cadastro. A gestão vê a ficha completa.</div>';
  }
  var NM2={padre:'Padre',gabriel:'Gestão',dionisio:'Gestão',membro:'Membro',catec:'Catecúmeno',coro:'Coro',orc:'Orçamentista'};
  var MOM={'Hino Querubínico':'Grande Entrada','Kinonikon':'Comunhão','Vimos a verdadeira luz':'Após a comunhão'};
  function fmtR(v){return 'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function varsOf(i){var n=SONGS[i];return (S.rep&&S.rep[n])||[{id:'v1',t:'Versão 1',l:'Português'},{id:'v2',t:'Versão 2',l:'Grego'}].slice(0,1+(i%2))}
  function pcst(it){var z=it.dm&&dget(it.dm);if(!z)return 'Sem demanda';var t=z.s;return (t==='analise'||t==='orc'||t==='cot')?'Pesquisando':(t==='aval'||t==='bencao'||t==='pix'||t==='pagar')?'Processando':(t==='caminho'||t==='fim')?'Pago':'Negada'}
  var PERF=['Membro','Catecúmeno','Coro','Orçamentista'];
  function people(){
    var r=[];
    [['padre',['Padre']],['gabriel',['Gestão']],['dionisio',['Gestão']],['coro',['Coro']],['orc',['Orçamentista']]].forEach(function(x){var o=S.pf[x[0]];r.push({id:'r:'+x[0],nome:o.nome,email:o.email,contato:o.contato,local:o.local,perfis:x[1],acesso:'ativo'})});
    S.cats.forEach(function(o){r.push({id:o.id,nome:o.nome,email:o.email,contato:o.contato,local:o.local,perfis:[o.id==='c1'?'Membro':'Catecúmeno'],acesso:'ativo',cat:o})});
    S.pend.forEach(function(o){r.push({id:o.id,nome:o.nome,email:o.email,contato:o.contato,local:o.local,perfis:[],acesso:'pend',pend:o})});
    r.forEach(function(o){if(S.pacc[o.id])o.acesso=S.pacc[o.id];if(S.pper[o.id])o.perfis=S.pper[o.id]});
    return r;
  }
  function acL(a){return a==='ativo'?'Acesso ativo':a==='off'?'Acesso desativado':'Aguardando liberação'}
  function finForm(f,k){
    var it=f.id?(k==='cf'?S.cf:S.pc).filter(function(z){return z.id===f.id})[0]:null,v=it||{n:'',v:'',pr:5,u:''};
    var lb=k==='cf'?['Nome','Custo médio (R$)','URL']:['Item','Valor previsto (R$)','Link de compra'];
    return '<button class="btn sm" type="button" data-act="ffcancel">‹ Voltar</button><div class="kt fm"><b>'+(it?'Editar':'Novo')+'</b><span class="k-lbl">'+lb[0]+'</span><input id="ff-n" type="text" value="'+esc(v.n)+'"><span class="k-lbl">'+lb[1]+'</span><input id="ff-v" type="number" min="0" step="0.01" value="'+v.v+'"><span class="k-lbl">Prioridade (1 a 10)</span><input id="ff-pr" type="number" min="1" max="10" value="'+v.pr+'"><span class="k-lbl">'+lb[2]+'</span><input id="ff-u" type="text" value="'+esc(v.u)+'"></div><div class="row2"><button class="btn primary" type="button" data-act="ffsave:'+k+'">Salvar</button>'+(it?'<button class="btn" type="button" data-act="ffdel:'+k+':'+it.id+'">Excluir</button>':'')+'<button class="btn" type="button" data-act="ffcancel">Cancelar</button></div>'
  }
  function dget(id){return S.rd.filter(function(z){return z.id===id})[0]}
  function seeDm(z){return S.role==='padre'||S.role==='gabriel'||S.role==='dionisio'||z.by===S.role}
  function dstat(z){return {analise:'Aguardando análise',orc:z.rec?'Recusada, aguardando outro orçamentista':'Aguardando o orçamentista',cot:'Cotando',aval:'Aguardando avaliação',bencao:'Aguardando a bênção',pix:'Aguardando dados de pagamento',pagar:'Aguardando pagamento',caminho:'A caminho',fim:'Recebida',neg:'Negada',bneg:z.ap?'Apelação enviada':'Bênção negada'}[z.s]}
  function myturn(z){var r=S.role,t=z.s;if(z.by===r&&(t==='pix'||(t==='caminho'&&!z.nota)))return true;if(r==='gabriel')return t==='caminho'||t==='analise'||t==='aval'||t==='bencao'||t==='pagar'||(t==='orc'&&!z.rec)||t==='cot';if(r==='orc')return (t==='orc'&&!z.rec)||t==='cot';return false}
  function dact(z){return {analise:'Analisar o pedido de '+z.who,orc:'Aceitar ou recusar a demanda',cot:'Registrar os orçamentos',aval:'Avaliar os orçamentos',bencao:'Registrar a bênção do padre',pix:'Enviar os dados de pagamento',pagar:'Registrar o pagamento',caminho:(z.by===S.role&&!z.nota)?'Cuidar da entrega e enviar a nota':'Registrar que o recurso chegou à missão'}[z.s]}
  function dchip(z){return '<span class="chip'+(myturn(z)?' hi':'')+'">'+dstat(z)+'</span>'}
  function dmRow(z,at){at=at||'data-rd';var mine=z.by===S.role,n=z.q.length;return '<div class="kt" '+at+'="'+z.id+'" role="button" tabindex="0"><span class="k-lbl">'+(mine?'Sua demanda':'de '+z.who)+' · '+z.d+'</span><b>'+z.n+'</b>'+dchip(z)+(n&&at==='data-cq'?'<span class="ev-sub">'+n+(n>1?' orçamentos':' orçamento')+'</span>':'')+'</div>'}
  function dmHero(z,at){return '<div class="kc k1" '+(at||'data-rd')+'="'+z.id+'" role="button" tabindex="0"><span class="k-tag">Sua vez</span><div class="k-t">'+z.n+'</div><div class="k-line">'+dact(z)+'</div><span class="k-sm n">Abrir</span></div>'}
  function dmList(list,empty,at){var f=list.filter(myturn)[0],h='';if(f)h+=dmHero(f,at);var rest=list.filter(function(z){return z!==f});h+=rest.map(function(z){return dmRow(z,at)}).join('');if(!list.length)h+='<div class="card empty">'+empty+'</div>';return h}
  function qrow(l,v){return v?'<div class="qrow"><span>'+l+'</span><b>'+v+'</b></div>':''}
  function qCard(z,x,ctl){var tg=x.r==='ok'?'<span class="chip hi">Aprovado</span>':x.r==='no'?'<span class="chip">Não aprovado</span>':'';return '<div class="kt"><span class="k-lbl">Orçamento</span><b>'+x.emp+'</b><b class="qv">'+x.pr+'</b>'+tg+(x.ds?'<span class="ev-sub">'+x.ds+'</span>':'')+qrow('Prazo de entrega',x.pz)+qrow('Site',x.site)+qrow('Instagram',x.ig)+qrow('Telefone',x.tel)+(ctl||'')+'</div>'}
  function tline(z){var cur=IDX[z.s],bad=z.s==='neg'||z.s==='bneg';return '<div class="kt"><span class="k-lbl">Andamento</span><ol class="tl">'+STEPS.map(function(t,i){var st=bad&&i===cur?'x':(i<cur||z.s==='fim')?'done':(i===cur&&!bad)?'now':'';return '<li class="'+st+'"><span></span>'+t+(i===5?' <em>registrada por Gabriel</em>':'')+'</li>'}).join('')+'</ol></div>'}


  function dlab(i){var p=i.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return WD[d.getUTCDay()]+' '+p[2]+'/'+p[1]}
  function fc(e){return e.ty==='lit'?LC.filter(function(x){return x.d===e.d})[0]:null}
  function head(e,nx){
    var dup=e.n===TY[e.ty],c=fc(e),lbl=TY[e.ty],title=e.n,sub=e.sub;
    if(e.ty==='lit')return {lbl:'',title:(nx?'Próxima ':'')+TY.lit,fest:c?c.n:'',festd:c?c.d:'',sub:sub};
    if(dup){
      if(c)title=c.n;
      else if(e.ty==='agape'){title='Após a Divina Liturgia';sub=''}
      else lbl='';
    }
    if(lbl&&nx&&e.ty==='lit')lbl='Próxima '+lbl;
    return {lbl:lbl,title:title,sub:sub};
  }
  function resp(e){if(!rsv(e))return '';var v=S.rsvp[e.id];return v?'<span class="k-sm done">'+RS[v]+'</span>':'<span class="k-sm n">Vai ou não?</span>'}
  function evTile(e,adm,nx){
    var h=head(e,nx),x='<div class="kt ev" data-ev="'+e.id+'" role="button" tabindex="0"><div class="ev-d">'+(e.hs?(isAdm()?'<span class="h2">sáb 14h</span><span class="h2">dom 18h</span>':'<span class="h2">'+(effDay(e)==='s'?'sáb 14h':'dom 18h')+'</span>'):'<b'+(e.t.length>3?' class="lg"':'')+'>'+e.t+'</b>')+'</div><div class="ev-b">'+(h.lbl?'<span class="k-lbl">'+h.lbl+'</span>':'')+'<b>'+h.title+'</b>'+(h.fest?'<span class="ev-fest lcl" data-lc="'+h.festd+'" role="button" tabindex="0">'+h.fest+' ›</span>':'');
    if(h.sub)x+='<span class="ev-sub">'+h.sub+'</span>';
    if(e.ds)x+='<span class="ev-sub">'+e.ds+'</span>';
    if(e.w)x+='<span class="ev-sub">'+e.w+'</span>';
    var mt=e.ty==='cat'&&e.hs&&upc(e)?mbtn(e):'';
    return x+(mt?'<div class="row2">'+resp(e)+mt+'</div>':resp(e))+'</div></div>';
  }
  function evHero(e,adm){
    var h=head(e,0),x='<div class="kc k1" data-ev="'+e.id+'" role="button" tabindex="0"><span class="k-tag">'+(e.hs?'Próxima catequese':'Próximo'+(h.lbl?' · '+h.lbl:''))+'</span><div class="k-t">'+h.title+'</div>'+(h.fest?'<div class="k-fest lcl" data-lc="'+h.festd+'" role="button" tabindex="0">'+h.fest+' ›</div>':'')+'<div class="k-when">'+when(e)+'</div>';
    if(h.sub)x+='<div class="k-line">'+(e.ty==='agape'?'Após ':'')+h.sub+'</div>';
    if(e.hs&&e.ds)x+='<div class="k-line">'+e.ds+'</div>';
    if(e.w)x+='<div class="k-where">'+e.w+'</div>';
    var mt=e.hs&&upc(e)?mbtn(e):'';
    return x+(mt?'<div class="row2">'+resp(e)+mt+'</div>':resp(e))+'</div>';
  }

  function evForm(e,isNew){
    function o(k){return '<option value="'+k+'"'+(e.ty===k?' selected':'')+'>'+TY[k]+'</option>'}
    function f(l,id,v,t){return '<span class="k-lbl">'+l+'</span><input id="'+id+'" type="'+(t||'text')+'" value="'+String(v||'').replace(/"/g,'&quot;')+'">'}
    return '<div class="row2 evbar"><button class="btn sm" type="button" data-act="evcancel">‹ Cancelar</button></div><div class="kt fm"><b>'+(isNew?'Novo evento':'Editar evento')+'</b><span class="k-lbl">Tipo</span><select id="f-ty">'+['lit','cat','rec','agape','out'].map(o).join('')+'</select>'+f('Título','f-n',e.n)+f('Data','f-d',e.d,'date')+f('Horário','f-t',e.t)+f('Local','f-w',e.w)+f('Descrição','f-ds',e.ds)+'</div><button class="btn primary wide" type="button" data-act="evsave">Salvar</button>';
  }

  function presBlock(e,adm){
    var lk=S.link[e.id],pr=S.pres[e.id],code='sistema/p/'+e.id.replace(/[^a-z0-9]/g,'').slice(-4)+'k7m';
    if(adm){
      if(lk==='on')return '<div class="kt"><span class="k-lbl">Presença · link ativo</span><b>'+code+'</b><span class="k-num">'+(7+(pr?1:0))+'</span><span class="k-sub">presenças marcadas</span><div class="row2"><button class="btn sm" type="button" data-copy="'+location.href.split('#')[0]+'#p/'+e.id+'">Copiar link</button><button class="btn sm" type="button" data-act="endlink:'+e.id+'">Encerrar link</button></div><span class="ev-sub">Envie no chat da reunião. Cada pessoa marca uma vez e não consegue alterar.</span></div>';
      if(lk==='off')return '<div class="kt"><span class="k-lbl">Presença</span><b>Link encerrado</b><button class="btn sm" type="button" data-act="genlink:'+e.id+'">Gerar outro link</button></div>';
      return '<div class="kt"><span class="k-lbl">Presença</span><b>Link de presença</b><span class="ev-sub">Gere o link no dia da aula e envie no chat da reunião.</span><button class="btn primary" type="button" data-act="genlink:'+e.id+'">Gerar link</button></div>';
    }
    if(pr)return '<div class="kt"><span class="k-lbl">Presença</span><b>Registrada às '+pr+'</b><span class="ev-sub">Não dá para alterar.</span></div>';
    if(lk==='on')return '<div class="kc k1"><span class="k-tag">Link do chat da reunião</span><div class="k-t">Marcar presença</div><div class="k-line">'+e.n+'</div><button class="k-go" type="button" data-act="mark:'+e.id+'">Estou presente</button></div>';
    if(lk==='off')return '<div class="kt"><span class="k-lbl">Presença</span><span class="ev-sub">O link desta aula foi encerrado.</span></div>';
    return '';
  }
  /* Reunião e agenda: link gerado pelo sistema para cada horário, e o encontro no Google Calendar. */
  function meetBlock(e,adm){
    var sl=adm?['s','d']:[effDay(e)];
    return '<div class="kt" data-agenda="'+e.id+'"><span class="k-lbl">Reunião e agenda</span>'+sl.map(function(s){var u=AG.meet(e,s);return '<b>'+DL(s)+' · '+(s==='s'?'Gabriel':'Dionísio')+'</b>'+(adm?'<span class="lnk">'+u+'</span>':'')+'<div class="row2"><a class="btn sm" href="'+AG.gcal(e,s)+'" target="_blank" rel="noopener">Adicionar ao Google Calendar</a>'+(adm?'<button class="btn sm" type="button" data-copy="'+u+'">Copiar link da reunião</button>':'')+'</div>'}).join('')+'<span class="ev-sub">O link de cada reunião é gerado automaticamente. Ele vai junto no Google Calendar.</span></div>';
  }
  /* Slides e resumo: só leitura, dentro do app. */
  function slidesOf(e){var t=e.n;return [{t:t,b:['Catequese da Missão Ortodoxa da Bahia'+(e.ds?' · '+e.ds:'')]},{t:'O que veremos',b:['O ensinamento da Igreja sobre '+t.toLowerCase()+'.','O que dizem a Escritura e os Padres.','Como isso aparece na vida da Igreja.']},{t:'Para guardar',b:['Ler o resumo durante a semana.','Anotar as dúvidas e enviar em Dúvidas.']}]}
  function matView(e){
    var m=S.mat;if(!m||m.id!==e.id)return '';
    var close='<button class="btn sm" type="button" data-act="matx">Fechar</button>';
    if(m.k==='slides'){var sl=slidesOf(e),i=Math.max(0,Math.min(sl.length-1,m.i||0)),s=sl[i];return '<div class="kt prot" data-prot="1"><span class="k-lbl">Slides · só leitura no app</span><div class="sld"><span class="sn">'+(i+1)+' / '+sl.length+'</span><b>'+s.t+'</b>'+s.b.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="row2"><button class="btn sm" type="button" data-act="sl:-1"'+(i===0?' disabled':'')+'>‹ Anterior</button><button class="btn sm" type="button" data-act="sl:1"'+(i===sl.length-1?' disabled':'')+'>Próximo ›</button>'+close+'</div><span class="ev-sub">Este material não pode ser baixado nem compartilhado.</span></div>'}
    if(m.k==='resumo')return '<div class="kt prot rsm" data-prot="1"><span class="k-lbl">Resumo · só leitura no app</span><b>'+e.n+'</b><p>Neste encontro tratamos de “'+e.n+'”'+(e.ds?' ('+e.ds+')':'')+'. O resumo reúne os pontos principais para a leitura da semana.</p><p>Releia com calma e anote o que ficou em dúvida para perguntar ao catequista.</p><div class="row2">'+close+'</div><span class="ev-sub">Este material não pode ser baixado nem compartilhado.</span></div>';
    return '<div class="kt"><span class="k-lbl">Fontes</span>'+S.lib.map(fonteRow).join('')+'<div class="row2">'+close+'</div><span class="ev-sub">As fontes podem ser abertas, baixadas e compartilhadas.</span></div>';
  }
  function fonteRow(l){return '<div class="kt" data-fonte="'+l.id+'" style="padding:12px 0;background:none"><span class="k-lbl">'+l.ty+'</span><b>'+l.t+'</b>'+fonteBtns(l)+'</div>'}
  function fonteBtns(l){if(!l.u)return '';var dl=l.ty!=='Link';return '<div class="row2"><a class="btn sm" href="'+l.u+'" target="_blank" rel="noopener">Abrir</a>'+(dl?'<a class="btn sm" href="'+l.u+'" download>Baixar</a>':'')+'<button class="btn sm" type="button" data-share="'+l.id+'">Compartilhar</button></div>'}
  function evPage(e,adm){
    var h=head(e,0),c=fc(e),v=S.rsvp[e.id];
    if(e.ty==='lit')h={lbl:TY.lit,title:c?c.n:TY.lit,sub:e.sub};
    if(S.ev==='__new'||S.editing)return evForm(e,S.ev==='__new');
    var x='<div class="row2 evbar"><button class="btn sm" type="button" data-act="evback">‹ Voltar</button>'+(adm?'<button class="btn sm" type="button" data-act="evedit">Editar</button><button class="btn sm" type="button" data-act="evdelask">Excluir</button>':'')+'</div>';
    if(adm&&S.confirmDel)x+='<div class="kt"><b>Excluir este evento?</b><span class="ev-sub">Ele some do calendário de todos. Não dá para desfazer.</span><div class="row2"><button class="btn sm" type="button" data-act="evdelno">Cancelar</button><button class="btn primary sm" type="button" data-act="evdel">Excluir</button></div></div>';
    x+='<div class="kc k1"><span class="k-tag">'+(h.lbl||TY[e.ty])+'</span><div class="k-t">'+h.title+'</div><div class="k-when">'+when(e)+'</div>';
    if(h.sub)x+='<div class="k-line">'+(e.ty==='agape'?'Após ':'')+h.sub+'</div>';
    if(e.w)x+='<div class="k-where">'+e.w+'</div>';
    x+='</div>';
    if(e.hs){
      if(adm)x+='<div class="kt"><span class="k-lbl">Inscritos por horário</span><div class="frow"><span>Sábado · 14h · Gabriel</span><b>12</b></div><div class="frow"><span>Domingo · 18h · Dionísio</span><b>9</b></div></div>';
      else{var md=myDay(),ot=md==='s'?'d':'s',al=S.alt[e.id];x+='<div class="kt"><span class="k-lbl">Seu horário</span><b>'+DL(al?ot:md)+'</b><span class="ev-sub">com '+((al?ot:md)==='s'?'Gabriel':'Dionísio')+(al?' · só esta aula':' · escolhido no cadastro')+'</span><span class="ev-sub">Não conseguiu participar no seu horário? Assista no outro.</span><button class="btn sm" type="button" data-act="alt:'+e.id+'">'+(al?'Voltar ao meu horário':'Assistir '+(ot==='s'?'no sábado 14h':'no domingo 18h'))+'</button></div>'}
    }
    if(rsv(e)){
      x+='<div class="kt"><span class="k-lbl">Vai ou não?</span>'+rsb(e)+'</div>';
      if(adm){var q=e.c||[3,6,2,1],cc=e.c&&e.c.length===3?[Math.round(e.c[0]/3),e.c[0]-Math.round(e.c[0]/3),e.c[1],e.c[2]]:q;x+='<div class="kt"><span class="k-lbl">Confirmações</span>'+RK.map(function(k,n){return '<div class="frow"><span>'+RS[k]+'</span><b>'+(cc[n]+(v===k?1:0))+'</b></div>'}).join('')+'</div>'}
    }
    if(c)x+='<div class="kt" data-lc="'+c.d+'" role="button" tabindex="0"><span class="k-lbl">Dia comemorado</span><b>'+esc(c.n)+'</b><span class="ev-sub">'+c.rd+'</span><span class="chip">'+FL[c.f]+'</span><span class="ev-sub">Toque para ver os detalhes do dia</span></div>';
    if(e.ds)x+='<div class="kt"><span class="k-lbl">Sobre a aula</span><span class="ev-sub">'+e.ds+'</span></div>';
    if(e.ty==='lit'){var ag=EV.filter(function(z){return z.ty==='agape'&&z.d===e.d})[0];if(ag&&(adm||S.rsvp[e.id]==='c'))x+='<div class="kt"><span class="k-lbl">Ágape após a Liturgia</span><b>'+(adm?(18+(goes('lit')?1:0))+' pessoas prováveis':'Itens e responsáveis')+'</b><button class="k-sm n" type="button" data-act="agopen:'+ag.id+'">Ver itens</button></div>'}
    if(e.ty==='cat'&&!e.mat)x+='<div class="kt"><span class="k-lbl">Chamada</span><span class="ev-sub">O link da chamada fica aqui no app.</span></div>';
    if(e.hs&&upc(e)){var mo=mOpen(e),ms=adm?(mo.s?'s':mo.d?'d':''):(mo.s||mo.d?effDay(e):'');x+=(ms?'<button class="btn primary wide" type="button" data-meet="'+AG.meet(e,ms)+'">Entrar na reunião</button>':'<div class="hint">O botão da reunião aparece 30 minutos antes da aula e some 2 horas depois do início.</div>')+meetBlock(e,adm)+presBlock(e,adm)}
    if(e.ty==='cat'&&e.mat){var ab={cq0307:1,cq0425:1,cq0627:1,cq0912:1},pl=S.play[e.id];x+='<div class="kt"><span class="k-lbl">Gravação da aula</span><div class="player'+(pl?' playing':'')+'" oncontextmenu="return false">'+(pl?'<video class="pvid" data-vid="'+e.id+'" controls autoplay playsinline controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback oncontextmenu="return false"></video>':'<button class="pp" type="button" data-act="play:'+e.id+'" aria-label="Assistir">▶</button><span class="ptm"> / 1:12:40</span><div class="pbar"><i></i></div>')+'</div><span class="ev-sub">Só para assistir. Não dá para baixar.</span></div><div class="kt"><span class="k-lbl">Material</span><div class="row2"><button class="btn sm" type="button" data-act="mat:slides:'+e.id+'">Slides</button><button class="btn sm" type="button" data-act="mat:resumo:'+e.id+'">Resumo</button><button class="btn sm" type="button" data-act="mat:fontes:'+e.id+'">Fontes</button></div><span class="ev-sub">Valem para os dois horários.</span></div>'+matView(e)+'<div class="kt"><span class="k-lbl">Presença</span><b>'+(adm?'11 presentes':(ab[e.id]?'Ausente':'Presente'))+'</b></div>'}
    return x;
  }
