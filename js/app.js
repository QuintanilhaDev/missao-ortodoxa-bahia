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
    ,{id:'admin',n:'Administração',abas:[
      {n:'Visão geral',k:'admvisao',a:'EEVNNNN',d:'Números da missão em tempo real.',f:[]},
      {n:'Aulas e materiais',k:'admaulas',a:'EEENNNN',d:'Gravação, slides, resumo e fontes de cada aula.',f:[]}]}
  ];
  var DARK=['inicio','cronograma','liturgico','catequese','recursos','tarefas','agapes'];
  var TODAY=nowBahia().slice(0,10);
  var TY={lit:'Divina Liturgia',cat:'Catequese',rec:'Recepção',agape:'Ágape',out:'Outro evento'};
  var FIL=[['todos','Todos'],['lit','Divina Liturgia'],['cat','Catequese'],['rec','Recepção'],['out','Outros']];
  function grp(ty){return ty==='agape'?'lit':ty}
  var WD=['dom','seg','ter','qua','qui','sex','sáb'],MN=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  /* Eventos de exemplo (js/ev.js). A reunião da catequese tem link próprio, gerado pelo sistema. */
  var EV=[];
  var AG=window.__AG;
  var LCD=window.__LCD;
  var FOL=window.__FOL;
  var FOLICON='';
  var FL={S:'Abstinência estrita',W:'Abstinência · vinho e azeite permitidos',F:'Abstinência · peixe permitido',D:'Abstinência · laticínios, ovos e peixe permitidos',X:'Sem abstinência','':'Sem abstinência indicada no calendário'};
  var LC=LCD.map(function(x){return {id:'lc'+x.d,d:x.d,o:0,ty:'litc',n:x.t,x:x,rd:[x.m,x.o,x.e,x.g].filter(Boolean).join(' · '),f:x.f}});
  var ORDER=['inicio','cronograma','catequese','recursos','tarefas','agapes','coro','financas','pessoas','admin','liturgico'];
  var SHORT={inicio:'Início',cronograma:'Cronograma',catequese:'Catequese',recursos:'Recursos',tarefas:'Tarefas',agapes:'Ágapes',liturgico:'Litúrgico',coro:'Coro',financas:'Finanças',pessoas:'Pessoas',admin:'Administração'};
  var LV={E:'edita',P:'só o que é seu',V:'só consulta'};
  var TAG={E:'Você edita',P:'Só o que é seu',V:'Somente leitura'};
  var RS={c:'Eu vou',p:'Provável',i:'Improvável',n:'Não vou'},RK=['c','p','i','n'];
  function myDay(){return (S.me&&S.me.dia)||'s'}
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
  /* Contagens reais: confirmações e presenças de todos, com a resposta desta tela já somada. */
  function rsvC(eid){var c={c:0,p:0,i:0,n:0};S.rsv.forEach(function(x){if(x.ev===eid&&x.u!==S.uid&&c[x.r]!==undefined)c[x.r]++});var v=S.rsvp[eid];if(v)c[v]++;return c}
  function litOf(d){return EV.filter(function(z){return z.ty==='lit'&&z.d===d})[0]}
  function provaveis(ag){var l=litOf(ag.d);if(!l)return 0;var c=rsvC(l.id);return c.c+c.p}
  function presC(eid){return S.prs.filter(function(x){return x.ev===eid&&x.u!==S.uid}).length+(S.pres[eid]?1:0)}
  function presOf(eid){return S.prs.filter(function(x){return x.ev===eid}).concat(S.pres[eid]&&!S.prs.some(function(x){return x.ev===eid&&x.u===S.uid})?[{ev:eid,u:S.uid,nome:S.me&&S.me.nome,h:S.pres[eid]}]:[])}
  function rsb(e){var v=S.rsvp[e.id];return '<div class="rs" role="group" aria-label="Vai ou não?">'+RK.map(function(k){return '<button type="button" class="'+(v===k?'on':'')+'" data-rsvp="'+e.id+':'+k+'" aria-pressed="'+(v===k)+'">'+RS[k]+'</button>'}).join('')+'</div>'}
  var STEPS=['Demanda enviada','Aprovada para orçamento','Orçamentista aceitou','Cotações registradas','Compra aprovada por Gabriel','Bênção do padre','Dados de pagamento','Paga','Nota e entrega','Recebida na missão'];
  var STATUS={5:'aguardando a bênção',6:'aguardando dados de pagamento',7:'aguardando pagamento',8:'a caminho',9:'recebida na missão'};
  var DVT=['Liturgia','Sacramentos','Jejum e oração','Bíblia','Igreja e Concílios','Ícones e vida da Igreja','Outros'];
  var SONGS=[];/* nomes dos cantos, na ordem da Liturgia; vêm do banco */
  var S={dv:[],lcd:null,lcb:null,lcn:14,dvo:null,refs:[],note:'',rvf:false,dvt:'p',dvf:'todos',draft:'',attach:[],lib:[],libForm:false,now:nowBahia(),alt:{},play:{},vt:{},mat:null,link:{},pres:{},hor:{},ev:null,editing:false,confirmDel:false,role:'membro',mod:'inicio',aba:0,sheet:false,fsh:null,present:false,rsvp:{},trash:[],pl:[],tk:[],tkForm:false,cust:'misto',th:'dark',ago:null,cro:null,coq:'',crEdit:false,ff:null,cf:[],pc:[],cads:[],perfis:[],psel:null,cad:false,prof:false,pfe:false,pws:false,cato:null,photo:{},cats:[],itForm:false,itCx:false,itName:'',itm:{},rd:[],cqo:null,qform:false,newDem:false,itens:{},song:0,size:26,last:'',view:'mes',filter:'todos',sel:null,cm:null,allPast:false,uid:null,email:'',me:null,eq:{},rsv:[],prs:[],mats:{},cant:[],cred:null,novaConta:false,amat:null,msg:null};
  S.sel=S.now.slice(0,10);S.cm={y:+S.sel.slice(0,4),m:+S.sel.slice(5,7)-1};
  /* Hora de Salvador (UTC-3 o ano todo). */
  function nowBahia(){return new Date(Date.now()-3*3600000).toISOString().slice(0,16)}
  function hoje(){return TODAY.slice(8,10)+'/'+TODAY.slice(5,7)}
  var ICN={inicio:'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10',cronograma:'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',catequese:'M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11',recursos:'M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',tarefas:'M4.5 12.5l5 5 10-11',agapes:'M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9.5h2a2 2 0 0 1 0 4h-2M4 20.5h13',coro:'M9 18V5.5l10-2V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',financas:'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7v10M14.5 9.3c-.5-.8-1.4-1.3-2.5-1.3-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.5-2.5-1.3',pessoas:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 3.5 6',liturgico:'M12 3v18M7.5 8h9M9 16l6 2',admin:'M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6zM9 12l2 2 4-4',mais:'M5 12h.01M12 12h.01M19 12h.01'};
  function icon(id){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ICN[id]||ICN.mais)+'"/></svg>'}
  function $(id){return document.getElementById(id)}
  function ri(){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===S.role)return i;return 0}
  function rn(){return ROLES[ri()].n}
  function lvl(a){return a.a.charAt(ri())}
  function admin(p){return ['padre','gabriel','dionisio'].indexOf(p||S.role)>=0}
  var ETAPAS=['Triagem pendente','Triagem concluída','Em catequese','Pronta para a recepção','Recebido'];
  function sug(f){return / \(sugestão\)$/.test(f)}
  function clean(f){return f.replace(/ \(sugestão\)$/,'')}
  function bar(w,c){return '<span class="bar '+(c||'')+'" style="width:'+w+'%"></span>'}
  function tag(L){return ''}
  function visAbas(m){var o=[];m.abas.forEach(function(a,i){var L=lvl(a);if(L==='N'||(a.pub&&L!=='E'))return;o.push(i)});return o}
  function ord(){return (S.role==='membro'||S.role==='catec'||S.role==='coro')?['inicio','cronograma','catequese','liturgico','tarefas','agapes','coro','financas','pessoas','recursos']:ORDER}
  function visMods(){return ord().map(function(id){return M.filter(function(m){return m.id===id})[0]}).filter(function(m){return visAbas(m).length})}
  function card(t,body){return '<div class="card">'+(t?'<div class="ct">'+t+'</div>':'')+body+'</div>'}

  function byD(p,q){return p.d<q.d?-1:p.d>q.d?1:0}
  function todo(r){
    var t=[];
    function add(x,m,b,go,act){t.push({t:x,m:m,b:b,go:go,act:act})}
    if(r==='gabriel'||r==='padre')S.cads.filter(function(z){return z.situacao==='pend'}).forEach(function(z){add('Liberar o acesso de '+esc(z.nome.split(' ')[0]),'cadastro novo · aguardando liberação','Revisar cadastro','','ppopen:cad'+z.id)});
    S.dv.forEach(function(z){if(!z.dr)return;var ot=z.dr.by==='gabriel'?'dionisio':'gabriel';
      if(z.st==='rev'&&r===ot)add('Revisar a resposta de '+NM[z.dr.by]+' para '+esc(z.who),'dúvida · aguardando sua revisão','Revisar','','dvopen:'+z.id);
      if(z.st==='chg'&&r===z.dr.by)add('Ver as sugestões de '+NM[ot]+' para '+esc(z.who),'dúvida · aguardando sua decisão','Ver sugestões','','dvopen:'+z.id)});
    var nw=S.dv.filter(function(z){return z.st==='wait'}).length;
    if((r==='gabriel'||r==='dionisio')&&nw)add('Responder '+nw+(nw>1?' dúvidas':' dúvida')+' de catecúmenos','catequese · aguardando resposta','Abrir dúvidas','catequese:3');
    dms().forEach(function(z){if(z.by!==S.uid)return;var n=esc(z.n.toLowerCase());
      if(z.s==='pix')add('Enviar os dados de pagamento: '+n,'compra abençoada · Gabriel faz o pagamento','Enviar dados','','rdopen:'+z.id);
      if(z.s==='caminho'&&!z.nota)add('Enviar a nota: '+n,'pagamento feito · cuide da entrega','Enviar a nota','','rdopen:'+z.id)});
    if(r==='gabriel'){
      S.pl.forEach(function(p){add('Lançar na planilha de fluxo de caixa: '+esc(String(p.n).toLowerCase()),'pagamento registrado'+(p.d?' em '+fmtD(p.d):''),'Marcar como feito','','donetask:'+p.id)});
      dms().forEach(function(z){var n=esc(z.n.toLowerCase()),w=esc(z.who);
        if(z.s==='analise')add('Analisar a demanda: '+n,'pedido de '+w+' · '+z.d,'Analisar','','rdopen:'+z.id);
        if(z.s==='aval')add('Avaliar os orçamentos: '+n,z.q.length+(z.q.length>1?' orçamentos':' orçamento')+' · aguardando você','Avaliar','','cqopen:'+z.id);
        if(z.s==='bencao')add('Consultar o padre e registrar a bênção: '+n,'demanda de '+w+' · aguardando você','Registrar a bênção','','rdopen:'+z.id);
        if(z.s==='caminho')add('Registrar o recebimento: '+n,(z.nota?'nota enviada':'ainda sem nota')+' · confirmar a chegada','Registrar recebimento','','rdopen:'+z.id);
        if(z.s==='pagar')add('Registrar o pagamento: '+n,'dados de pagamento de '+w+' recebidos','Registrar pagamento','','rdopen:'+z.id);
        if(z.s==='orc'&&!z.rec)add('Aceitar ou recusar a demanda: '+n,'você é o orçamentista','Responder','','cqopen:'+z.id);
        if(z.s==='cot')add('Registrar os orçamentos: '+n,z.q.length+' registrados','Registrar','','cqopen:'+z.id)});
    }else if(r==='padre'){
      S.cats.filter(function(o){return o.etapa==='Pronta para a recepção'}).forEach(function(o){add('Agendar a recepção de '+esc(o.nome.split(' ')[0]),'pronta para a recepção','Agendar','cronograma:0')});
    }else if(r==='orc'){
      dms().forEach(function(z){var n=esc(z.n.toLowerCase());
        if(z.s==='orc'&&!z.rec)add('Aceitar ou recusar a demanda: '+n,'aprovada por Gabriel','Responder','','cqopen:'+z.id);
        if(z.s==='cot')add('Registrar os orçamentos: '+n,z.q.length+' registrados','Registrar','','cqopen:'+z.id)});
    }
    if(!admin()){
      var age=EV.filter(function(z){return z.ty==='agape'&&z.d>=TODAY&&vis(z)}).sort(byD)[0];
      if(age&&!itemsOf(age.id).some(function(z){return z.rb===S.uid}))add('Escolher um item para o ágape','ágape de '+dlab(age.d),'Escolher um item','','agopen:'+age.id);
    }
    if(isCat(r)){var ec=EV.filter(function(z){return z.ty==='cat'&&z.hs&&upc(z)}).sort(byD)[0];if(ec){var mo=mOpen(ec);if(mo.s||mo.d)add('Entrar na aula de '+(effDay(ec)==='d'?'domingo':'sábado'),esc(ec.n),'Entrar na chamada','catequese:1')}}
    if(r==='coro'){var nl=EV.filter(function(z){return z.ty==='lit'&&z.d>=TODAY}).sort(byD)[0];if(nl)add('Ensaiar os cantos da Liturgia','Divina Liturgia de '+dlab(nl.d),'Abrir modo leitura','coro:1')}
    S.tk.filter(function(z){return (z.to===r||z.uid===S.uid)&&!z.done}).forEach(function(z){add(esc(z.t),z.pz?'prazo '+z.pz.slice(8,10)+'/'+z.pz.slice(5,7):'da equipe','Marcar como feito','','tkdone:'+z.id)});
    return t;
  }
  function tgt(x){return x.act?'data-act="'+x.act+'"':'data-go="'+x.go+'"'}
  var LOGO='img/selo-192.png';
  var IDX={analise:1,neg:1,orc:2,cot:3,aval:4,bencao:5,bneg:5,pix:6,pagar:7,caminho:8,fim:9};
  function dms(){return S.rd}
  function esc(t){return String(t||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function tdays(z){var a=Date.UTC(+TODAY.slice(0,4),+TODAY.slice(5,7)-1,+TODAY.slice(8,10)),b=Date.UTC(+z.del.slice(0,4),+z.del.slice(5,7)-1,+z.del.slice(8,10));return 15-Math.round((a-b)/864e5)}
  function trashed(){return S.trash.filter(function(z){return tdays(z)>0})}
  var NM={padre:'Padre',gabriel:'Gabriel',dionisio:'Dionísio',membro:'Membro',catec:'Catecúmeno',coro:'Coro',orc:'Orçamentista'};
  function itemsOf(id){return S.itm[id]||(S.itm[id]=[{id:'p'+id,n:'Prósfora',r:'',fx:1}])}
  var PST=['Ser recebido','Aprender mais','Já sou recebido'],PTR=['Igreja Romana','Igreja Batista','Pentecostalismo','Neopentecostalismo','Matriz Africana','Não denominacional','Outra'],PAT=['Instagram','Amigo','Site','Outro'];
  function pfOf(r){return S.me||{nome:'',email:''}}
  function isCat(r){return r==='membro'||r==='catec'}
  function pfKey(r){return S.uid}
  function avatar(o,key,cls){var ph=o.foto||S.photo[key];return ph?'<img class="av '+(cls||'')+'" src="'+ph+'" alt="">':'<span class="av '+(cls||'')+'" aria-hidden="true">'+esc(o.nome.charAt(0))+'</span>'}
  function whoHtml(){var o=pfOf(S.role);return avatar(o,pfKey(S.role))+'<span>'+esc(o.nome.split(' ')[0])+'</span>'}
  function fmtD(i){return i?i.slice(8,10)+'/'+i.slice(5,7)+'/'+i.slice(0,4):''}
  function cqOf(o){var ids={};S.prs.forEach(function(x){if(x.u===o.id)ids[x.ev]=1});if(o.id===S.uid)Object.keys(S.pres).forEach(function(k){ids[k]=1});return EV.filter(function(z){return ids[z.id]}).sort(byD).map(function(z){return z.n})}
  function ageOf(n){if(!n)return '';var a=+TODAY.slice(0,4)-+n.slice(0,4);if(TODAY.slice(5)<n.slice(5))a--;return a}
  function infoRows(o,gest){return qrow('E-mail',esc(o.email))+qrow('Contato',esc(o.contato))+qrow('Local',esc(o.local))+(isCat(o.papel)||o.status?qrow('Nascimento',o.nasc?fmtD(o.nasc)+' · '+ageOf(o.nasc)+' anos':'—')+qrow('Tradição prévia',esc(o.trad))+qrow('Como conheceu',esc(o.atrib))+qrow('Entrada no catecumenato',fmtD(o.entrada))+qrow('Horário da catequese',o.dia==='d'?'Domingo 18h':'Sábado 14h')+(gest?qrow('Etapa',esc(o.etapa)):''):'')}
  function msgBox(){return S.msg?'<div class="'+(S.msg.ok?'ok':'hint err')+'" role="status">'+esc(S.msg.t)+'</div>':''}
  function profPage(){
    var r=S.role,o=pfOf(r),key=pfKey(r),cat=isCat(r),back='<button class="btn sm" type="button" data-act="profback">‹ Voltar</button>';
    if(S.pfe){
      var f='<div class="kt fm"><b>Editar perfil</b><span class="k-lbl">Nome</span><input id="pf-nome" type="text" value="'+esc(o.nome)+'"><span class="k-lbl">E-mail (também é o seu login)</span><input id="pf-email" type="email" value="'+esc(o.email)+'"><span class="k-lbl">Contato</span><input id="pf-contato" type="text" value="'+esc(o.contato)+'"><span class="k-lbl">Local</span><input id="pf-local" type="text" value="'+esc(o.local)+'">';
      if(cat){
        function sel(id,L,v){return '<select id="'+id+'">'+L.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('')+'</select>'}
        f+='<span class="k-lbl">Data de nascimento</span><input id="pf-nasc" type="date" max="'+TODAY+'" value="'+(o.nasc||'')+'"><span class="k-lbl">Status</span>'+sel('pf-status',PST,o.status)+'<span class="k-lbl">Tradição prévia</span>'+sel('pf-trad',PTR,o.trad)+'<span class="k-lbl">Como conheceu a missão</span>'+sel('pf-atrib',PAT,o.atrib);
      }
      return back+f+'</div>'+msgBox()+'<div class="row2"><button class="btn primary" type="button" data-act="pfsave">Salvar</button><button class="btn" type="button" data-act="pfcancel">Cancelar</button></div>';
    }
    if(S.pws)return back+'<div class="kt fm"><b>Trocar a senha</b><span class="k-lbl">Nova senha</span><input id="pw-1" type="password" autocomplete="new-password"><span class="k-lbl">Repita a nova senha</span><input id="pw-2" type="password" autocomplete="new-password"><span class="ev-sub">Pelo menos 8 caracteres.</span></div>'+msgBox()+'<div class="row2"><button class="btn primary" type="button" data-act="pwsave">Salvar senha</button><button class="btn" type="button" data-act="pwcancel">Cancelar</button></div>';
    var h=back+'<div class="kt pfh">'+avatar(o,key,'lg')+'<b>'+esc(o.nome)+'</b><span class="ev-sub">'+NM2[r]+'</span>'+(cat&&o.status?'<div class="tags"><span class="chip">'+esc(o.status)+'</span></div>':'')+'<div class="row2"><button class="btn sm" type="button" data-act="pfedit">Editar perfil</button><label class="btn sm" for="pf-photo">'+(o.foto?'Trocar foto':'Adicionar foto')+'</label><input id="pf-photo" type="file" accept="image/*" hidden></div></div>'+msgBox();
    h+='<div class="kt"><span class="k-lbl">Dados do cadastro</span>'+infoRows(o,false)+'</div>';
    h+='<div class="kt"><span class="k-lbl">Aparência</span><div class="seg" role="group" aria-label="Tema"><button type="button" class="'+(S.th==='dark'?'on':'')+'" data-act="th:dark" aria-pressed="'+(S.th==='dark')+'">Escuro</button><button type="button" class="'+(S.th==='light'?'on':'')+'" data-act="th:light" aria-pressed="'+(S.th==='light')+'">Claro</button></div></div>';
    h+='<div class="kt"><span class="k-lbl">Conta</span><b>'+esc(S.email||o.email)+'</b><span class="ev-sub">É com este e-mail e a sua senha que você entra no sistema.</span><div class="row2"><button class="btn sm" type="button" data-act="pwedit">Trocar a senha</button><button class="btn sm" type="button" data-act="sair">Sair</button></div></div>';
    if(cat){var cq=cqOf(o);h+='<div class="kt"><span class="k-lbl">Catequeses em que esteve presente</span>'+(cq.length?'<div class="tags">'+cq.map(function(n){return '<span class="chip">'+esc(n)+'</span>'}).join('')+'</div>':'<span class="ev-sub">Nenhuma presença registrada ainda.</span>')+'</div>'}
    return h+'<div class="hint">Estes dados vêm do seu cadastro. A gestão vê a ficha completa.</div>';
  }
  var NM2={padre:'Padre',gabriel:'Gestão · administração',dionisio:'Gestão · catequese',membro:'Membro',catec:'Catecúmeno',coro:'Coro',orc:'Orçamentista'};
  var PAP=NM2;
  var TEXT={},MOM={};
  function fmtR(v){return 'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function varsOf(i){return (S.cant[i]&&S.cant[i].vars)||[]}
  function pcst(it){var z=it.dm&&dget(it.dm);if(!z)return 'Sem demanda';var t=z.s;return (t==='analise'||t==='orc'||t==='cot')?'Pesquisando':(t==='aval'||t==='bencao'||t==='pix'||t==='pagar')?'Processando':(t==='caminho'||t==='fim')?'Pago':'Negada'}
  var PERF=['membro','catec','coro','orc','dionisio','gabriel','padre'];
  function people(){
    var r=S.perfis.map(function(o){return {id:o.id,nome:o.nome,email:o.email,contato:o.contato,local:o.local,papel:o.papel,perfis:[PAP[o.papel]],acesso:o.ativo?'ativo':'off',cat:isCat(o.papel)?o:null,pf:o,foto:o.foto}});
    S.cads.filter(function(c){return c.situacao==='pend'}).forEach(function(o){r.push({id:'cad'+o.id,nome:o.nome,email:o.email,contato:o.contato,local:o.local,perfis:[],acesso:'pend',pend:o})});
    return r;
  }
  function acL(a){return a==='ativo'?'Acesso ativo':a==='off'?'Acesso desativado':'Aguardando liberação'}
  function finForm(f,k){
    var it=f.id?(k==='cf'?S.cf:S.pc).filter(function(z){return z.id===f.id})[0]:null,v=it||{n:'',v:'',pr:5,u:''};
    var lb=k==='cf'?['Nome','Custo médio (R$)','URL']:['Item','Valor previsto (R$)','Link de compra'];
    return '<button class="btn sm" type="button" data-act="ffcancel">‹ Voltar</button><div class="kt fm"><b>'+(it?'Editar':'Novo')+'</b><span class="k-lbl">'+lb[0]+'</span><input id="ff-n" type="text" value="'+esc(v.n)+'"><span class="k-lbl">'+lb[1]+'</span><input id="ff-v" type="number" min="0" step="0.01" value="'+v.v+'"><span class="k-lbl">Prioridade (1 a 10)</span><input id="ff-pr" type="number" min="1" max="10" value="'+v.pr+'"><span class="k-lbl">'+lb[2]+'</span><input id="ff-u" type="text" value="'+esc(v.u)+'"></div><div class="row2"><button class="btn primary" type="button" data-act="ffsave:'+k+'">Salvar</button>'+(it?'<button class="btn" type="button" data-act="ffdel:'+k+':'+it.id+'">Excluir</button>':'')+'<button class="btn" type="button" data-act="ffcancel">Cancelar</button></div>'
  }
  function dget(id){return S.rd.filter(function(z){return z.id===id})[0]}
  function seeDm(z){return admin()||z.by===S.uid}
  function dstat(z){return {analise:'Aguardando análise',orc:z.rec?'Recusada, aguardando outro orçamentista':'Aguardando o orçamentista',cot:'Cotando',aval:'Aguardando avaliação',bencao:'Aguardando a bênção',pix:'Aguardando dados de pagamento',pagar:'Aguardando pagamento',caminho:'A caminho',fim:'Recebida',neg:'Negada',bneg:z.ap?'Apelação enviada':'Bênção negada'}[z.s]}
  function myturn(z){var r=S.role,t=z.s;if(z.by===S.uid&&(t==='pix'||(t==='caminho'&&!z.nota)))return true;if(r==='gabriel')return t==='caminho'||t==='analise'||t==='aval'||t==='bencao'||t==='pagar'||(t==='orc'&&!z.rec)||t==='cot';if(r==='orc')return (t==='orc'&&!z.rec)||t==='cot';return false}
  function dact(z){return {analise:'Analisar o pedido de '+z.who,orc:'Aceitar ou recusar a demanda',cot:'Registrar os orçamentos',aval:'Avaliar os orçamentos',bencao:'Registrar a bênção do padre',pix:'Enviar os dados de pagamento',pagar:'Registrar o pagamento',caminho:(z.by===S.uid&&!z.nota)?'Cuidar da entrega e enviar a nota':'Registrar que o recurso chegou à missão'}[z.s]}
  function dchip(z){return '<span class="chip'+(myturn(z)?' hi':'')+'">'+dstat(z)+'</span>'}
  function dmRow(z,at){at=at||'data-rd';var mine=z.by===S.uid,n=z.q.length;return '<div class="kt" '+at+'="'+z.id+'" role="button" tabindex="0"><span class="k-lbl">'+(mine?'Sua demanda':'de '+esc(z.who))+' · '+z.d+'</span><b>'+esc(z.n)+'</b>'+dchip(z)+(n&&at==='data-cq'?'<span class="ev-sub">'+n+(n>1?' orçamentos':' orçamento')+'</span>':'')+'</div>'}
  function dmHero(z,at){return '<div class="kc k1" '+(at||'data-rd')+'="'+z.id+'" role="button" tabindex="0"><span class="k-tag">Sua vez</span><div class="k-t">'+esc(z.n)+'</div><div class="k-line">'+dact(z)+'</div><span class="k-sm n">Abrir</span></div>'}
  function dmList(list,empty,at){var f=list.filter(myturn)[0],h='';if(f)h+=dmHero(f,at);var rest=list.filter(function(z){return z!==f});h+=rest.map(function(z){return dmRow(z,at)}).join('');if(!list.length)h+='<div class="card empty">'+empty+'</div>';return h}
  function qrow(l,v){return v?'<div class="qrow"><span>'+l+'</span><b>'+v+'</b></div>':''}
  function qCard(z,x,ctl){var tg=x.r==='ok'?'<span class="chip hi">Aprovado</span>':x.r==='no'?'<span class="chip">Não aprovado</span>':'';return '<div class="kt"><span class="k-lbl">Orçamento</span><b>'+esc(x.emp)+'</b><b class="qv">'+esc(x.pr)+'</b>'+tg+(x.ds?'<span class="ev-sub">'+esc(x.ds)+'</span>':'')+qrow('Prazo de entrega',esc(x.pz))+qrow('Site',esc(x.site))+qrow('Instagram',esc(x.ig))+qrow('Telefone',esc(x.tel))+(ctl||'')+'</div>'}
  function tline(z){var cur=IDX[z.s],bad=z.s==='neg'||z.s==='bneg';return '<div class="kt"><span class="k-lbl">Andamento</span><ol class="tl">'+STEPS.map(function(t,i){var st=bad&&i===cur?'x':(i<cur||z.s==='fim')?'done':(i===cur&&!bad)?'now':'';return '<li class="'+st+'"><span></span>'+t+(i===5?' <em>registrada por Gabriel</em>':'')+'</li>'}).join('')+'</ol></div>'}


  function dlab(i){var p=i.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return WD[d.getUTCDay()]+' '+p[2]+'/'+p[1]}
  function fc(e){return e.ty==='lit'?LC.filter(function(x){return x.d===e.d})[0]:null}
  function head(e,nx){
    var dup=e.n===TY[e.ty],c=fc(e),lbl=TY[e.ty],title=esc(e.n),sub=esc(e.sub);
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
    if(e.ds)x+='<span class="ev-sub">'+esc(e.ds)+'</span>';
    if(e.w)x+='<span class="ev-sub">'+esc(e.w)+'</span>';
    var mt=e.ty==='cat'&&e.hs&&upc(e)?mbtn(e):'';
    return x+(mt?'<div class="row2">'+resp(e)+mt+'</div>':resp(e))+'</div></div>';
  }
  function evHero(e,adm){
    var h=head(e,0),x='<div class="kc k1" data-ev="'+e.id+'" role="button" tabindex="0"><span class="k-tag">'+(e.hs?'Próxima catequese':'Próximo'+(h.lbl?' · '+h.lbl:''))+'</span><div class="k-t">'+h.title+'</div>'+(h.fest?'<div class="k-fest lcl" data-lc="'+h.festd+'" role="button" tabindex="0">'+h.fest+' ›</div>':'')+'<div class="k-when">'+when(e)+'</div>';
    if(h.sub)x+='<div class="k-line">'+(e.ty==='agape'?'Após ':'')+h.sub+'</div>';
    if(e.hs&&e.ds)x+='<div class="k-line">'+esc(e.ds)+'</div>';
    if(e.w)x+='<div class="k-where">'+esc(e.w)+'</div>';
    var mt=e.hs&&upc(e)?mbtn(e):'';
    return x+(mt?'<div class="row2">'+resp(e)+mt+'</div>':resp(e))+'</div>';
  }

  function evForm(e,isNew){
    function o(k){return '<option value="'+k+'"'+(e.ty===k?' selected':'')+'>'+TY[k]+'</option>'}
    function f(l,id,v,t){return '<span class="k-lbl">'+l+'</span><input id="'+id+'" type="'+(t||'text')+'" value="'+String(v||'').replace(/"/g,'&quot;')+'">'}
    return '<div class="row2 evbar"><button class="btn sm" type="button" data-act="evcancel">‹ Cancelar</button></div><div class="kt fm"><b>'+(isNew?'Novo evento':'Editar evento')+'</b><span class="k-lbl">Tipo</span><select id="f-ty">'+['lit','cat','rec','agape','out'].map(o).join('')+'</select>'+f('Título','f-n',e.n)+f('Data','f-d',e.d,'date')+f('Horário','f-t',e.t)+f('Local','f-w',e.w)+f('Descrição','f-ds',e.ds)+'</div><button class="btn primary wide" type="button" data-act="evsave">Salvar</button>';
  }

  function presLink(e){return location.href.split('#')[0]+'#p/'+e.id}
  function presBlock(e,adm){
    var lk=S.link[e.id],pr=S.pres[e.id],code=presLink(e).replace(/^https?:\/\//,'');
    if(adm){
      if(lk==='on')return '<div class="kt"><span class="k-lbl">Presença · link ativo</span><span class="lnk">'+esc(code)+'</span><span class="k-num">'+presC(e.id)+'</span><span class="k-sub">presenças marcadas</span><div class="row2"><button class="btn sm" type="button" data-copy="'+presLink(e)+'">Copiar link</button><button class="btn sm" type="button" data-act="endlink:'+e.id+'">Encerrar link</button></div><span class="ev-sub">Envie no chat da reunião. Cada pessoa marca uma vez e não consegue alterar.</span></div>';
      if(lk==='off')return '<div class="kt"><span class="k-lbl">Presença</span><b>Link encerrado</b><button class="btn sm" type="button" data-act="genlink:'+e.id+'">Gerar outro link</button></div>';
      return '<div class="kt"><span class="k-lbl">Presença</span><b>Link de presença</b><span class="ev-sub">Gere o link no dia da aula e envie no chat da reunião.</span><button class="btn primary" type="button" data-act="genlink:'+e.id+'">Gerar link</button></div>';
    }
    if(pr)return '<div class="kt"><span class="k-lbl">Presença</span><b>Registrada às '+pr+'</b><span class="ev-sub">Não dá para alterar.</span></div>';
    if(lk==='on')return '<div class="kc k1"><span class="k-tag">Link do chat da reunião</span><div class="k-t">Marcar presença</div><div class="k-line">'+esc(e.n)+'</div><button class="k-go" type="button" data-act="mark:'+e.id+'">Estou presente</button></div>';
    if(lk==='off')return '<div class="kt"><span class="k-lbl">Presença</span><span class="ev-sub">O link desta aula foi encerrado.</span></div>';
    return '';
  }
  /* Reunião e agenda: link gerado pelo sistema para cada horário, e o encontro no Google Calendar. */
  function meetBlock(e,adm){
    var sl=adm?['s','d']:[effDay(e)];
    return '<div class="kt" data-agenda="'+e.id+'"><span class="k-lbl">Reunião e agenda</span>'+sl.map(function(s){var u=AG.meet(e,s);return '<b>'+DL(s)+' · '+(s==='s'?NM.gabriel:NM.dionisio)+'</b>'+(adm?'<span class="lnk">'+u+'</span>':'')+'<div class="row2"><a class="btn sm" href="'+AG.gcal(e,s)+'" target="_blank" rel="noopener">Adicionar ao Google Calendar</a>'+(adm?'<button class="btn sm" type="button" data-copy="'+u+'">Copiar link da reunião</button>':'')+'</div>'}).join('')+'<span class="ev-sub">O link de cada reunião é gerado automaticamente. Ele vai junto no Google Calendar.</span></div>';
  }
  /* Slides e resumo: só leitura, dentro do app. */
  /* Slides: no material da aula, cada slide é separado por uma linha com ---; a primeira linha é o título. */
  function slidesOf(e){var m=S.mats[e.id];if(!m||!m.slides)return [];return m.slides.split(/\n\s*-{3,}\s*\n/).map(function(b){var l=b.split('\n').map(function(x){return x.trim()}).filter(Boolean);return {t:esc(l[0]||''),b:l.slice(1).map(esc)}}).filter(function(s){return s.t})}
  function paras(t){return String(t||'').split(/\n\s*\n/).map(function(p){return '<p>'+esc(p.trim()).replace(/\n/g,'<br>')+'</p>'}).join('')}
  function fontesOf(e){var m=S.mats[e.id],ids=(m&&m.fontes)||[];return S.lib.filter(function(l){return ids.indexOf(l.id)>=0})}
  function matView(e){
    var m=S.mat;if(!m||m.id!==e.id)return '';
    var close='<button class="btn sm" type="button" data-act="matx">Fechar</button>';
    if(m.k==='slides'&&!slidesOf(e).length)return '<div class="kt"><span class="k-lbl">Slides</span><span class="ev-sub">Os slides desta aula ainda não foram publicados.</span><div class="row2">'+close+'</div></div>';
    if(m.k==='slides'){var sl=slidesOf(e),i=Math.max(0,Math.min(sl.length-1,m.i||0)),s=sl[i];return '<div class="kt prot" data-prot="1"><span class="k-lbl">Slides · só leitura no app</span><div class="sld"><span class="sn">'+(i+1)+' / '+sl.length+'</span><b>'+s.t+'</b>'+s.b.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="row2"><button class="btn sm" type="button" data-act="sl:-1"'+(i===0?' disabled':'')+'>‹ Anterior</button><button class="btn sm" type="button" data-act="sl:1"'+(i===sl.length-1?' disabled':'')+'>Próximo ›</button>'+close+'</div><span class="ev-sub">Este material não pode ser baixado nem compartilhado.</span></div>'}
    var mt=S.mats[e.id]||{};
    if(m.k==='resumo')return mt.resumo?'<div class="kt prot rsm" data-prot="1"><span class="k-lbl">Resumo · só leitura no app</span><b>'+esc(e.n)+'</b>'+paras(mt.resumo)+'<div class="row2">'+close+'</div><span class="ev-sub">Este material não pode ser baixado nem compartilhado.</span></div>':'<div class="kt"><span class="k-lbl">Resumo</span><span class="ev-sub">O resumo desta aula ainda não foi publicado.</span><div class="row2">'+close+'</div></div>';
    var fo=fontesOf(e);
    return '<div class="kt"><span class="k-lbl">Fontes</span>'+(fo.length?fo.map(fonteRow).join(''):'<span class="ev-sub">O catequista ainda não indicou fontes para esta aula.</span>')+'<div class="row2">'+close+'</div><span class="ev-sub">As fontes podem ser abertas, baixadas e compartilhadas.</span></div>';
  }
  function fonteRow(l){return '<div class="kt" data-fonte="'+l.id+'" style="padding:12px 0;background:none"><span class="k-lbl">'+esc(l.ty)+'</span><b>'+esc(l.t)+'</b>'+fonteBtns(l)+'</div>'}
  function fonteBtns(l){if(!l.u)return '';var dl=l.ty!=='Link',u=esc(l.u);return '<div class="row2"><a class="btn sm" href="'+u+'" target="_blank" rel="noopener">Abrir</a>'+(dl?'<a class="btn sm" href="'+u+(/\?/.test(l.u)?'&':'?')+'download=" download>Baixar</a>':'')+'<button class="btn sm" type="button" data-share="'+l.id+'">Compartilhar</button></div>'}
  function evPage(e,adm){
    var h=head(e,0),c=fc(e),v=S.rsvp[e.id];
    if(e.ty==='lit')h={lbl:TY.lit,title:c?c.n:TY.lit,sub:e.sub};
    if(S.ev==='__new'||S.editing)return evForm(e,S.ev==='__new');
    var x='<div class="row2 evbar"><button class="btn sm" type="button" data-act="evback">‹ Voltar</button>'+(adm?'<button class="btn sm" type="button" data-act="evedit">Editar</button><button class="btn sm" type="button" data-act="evdelask">Excluir</button>':'')+'</div>';
    if(adm&&S.confirmDel)x+='<div class="kt"><b>Excluir este evento?</b><span class="ev-sub">Ele some do calendário de todos. Não dá para desfazer.</span><div class="row2"><button class="btn sm" type="button" data-act="evdelno">Cancelar</button><button class="btn primary sm" type="button" data-act="evdel">Excluir</button></div></div>';
    x+='<div class="kc k1"><span class="k-tag">'+(h.lbl||TY[e.ty])+'</span><div class="k-t">'+h.title+'</div><div class="k-when">'+when(e)+'</div>';
    if(h.sub)x+='<div class="k-line">'+(e.ty==='agape'?'Após ':'')+h.sub+'</div>';
    if(e.w)x+='<div class="k-where">'+esc(e.w)+'</div>';
    x+='</div>';

    if(e.hs){
      if(adm){var ins=S.perfis.filter(function(p){return p.ativo&&isCat(p.papel)});x+='<div class="kt"><span class="k-lbl">Inscritos por horário</span><div class="frow"><span>Sábado · 14h · '+esc(NM.gabriel)+'</span><b>'+ins.filter(function(p){return p.dia!=='d'}).length+'</b></div><div class="frow"><span>Domingo · 18h · '+esc(NM.dionisio)+'</span><b>'+ins.filter(function(p){return p.dia==='d'}).length+'</b></div></div>'}
      else{var md=myDay(),ot=md==='s'?'d':'s',al=S.alt[e.id];x+='<div class="kt"><span class="k-lbl">Seu horário</span><b>'+DL(al?ot:md)+'</b><span class="ev-sub">com '+esc((al?ot:md)==='s'?NM.gabriel:NM.dionisio)+(al?' · só esta aula':' · escolhido no cadastro')+'</span><span class="ev-sub">Não conseguiu participar no seu horário? Assista no outro.</span><button class="btn sm" type="button" data-act="alt:'+e.id+'">'+(al?'Voltar ao meu horário':'Assistir '+(ot==='s'?'no sábado 14h':'no domingo 18h'))+'</button></div>'}
    }
    if(rsv(e)){
      x+='<div class="kt"><span class="k-lbl">Vai ou não?</span>'+rsb(e)+'</div>';
      if(adm){var cc=rsvC(e.id);x+='<div class="kt"><span class="k-lbl">Confirmações</span>'+RK.map(function(k){return '<div class="frow"><span>'+RS[k]+'</span><b>'+cc[k]+'</b></div>'}).join('')+'</div>'}
    }
    if(c)x+='<div class="kt" data-lc="'+c.d+'" role="button" tabindex="0"><span class="k-lbl">Dia comemorado</span><b>'+esc(c.n)+'</b><span class="ev-sub">'+c.rd+'</span><span class="chip">'+FL[c.f]+'</span><span class="ev-sub">Toque para ver os detalhes do dia</span></div>';
    if(e.ds)x+='<div class="kt"><span class="k-lbl">Sobre a aula</span><span class="ev-sub">'+esc(e.ds)+'</span></div>';
    if(e.ty==='lit'){var ag=EV.filter(function(z){return z.ty==='agape'&&z.d===e.d})[0];if(ag&&(adm||S.rsvp[e.id]==='c'))x+='<div class="kt"><span class="k-lbl">Ágape após a Liturgia</span><b>'+(adm?provaveis(ag)+' pessoas prováveis':'Itens e responsáveis')+'</b><button class="k-sm n" type="button" data-act="agopen:'+ag.id+'">Ver itens</button></div>'}
    if(e.ty==='cat'&&!e.hs&&upc(e))x+='<div class="kt"><span class="k-lbl">Chamada</span><span class="ev-sub">O link da chamada fica aqui no app.</span></div>';
    if(e.hs&&upc(e)){var mo=mOpen(e),ms=adm?(mo.s?'s':mo.d?'d':''):(mo.s||mo.d?effDay(e):'');x+=(ms?'<button class="btn primary wide" type="button" data-meet="'+AG.meet(e,ms)+'">Entrar na reunião</button>':'<div class="hint">O botão da reunião aparece 30 minutos antes da aula e some 2 horas depois do início.</div>')+meetBlock(e,adm)+presBlock(e,adm)}
    if(e.ty==='cat'&&!upc(e)){var pl=S.play[e.id],mv=S.mats[e.id]&&S.mats[e.id].video;x+=(adm?'<button class="btn sm" type="button" data-act="amat:'+e.id+'">Editar gravação e material</button>':'')+'<div class="kt"><span class="k-lbl">Gravação da aula</span>'+(mv?'<div class="player'+(pl?' playing':'')+'" oncontextmenu="return false">'+(pl?'<video class="pvid" data-vid="'+e.id+'" controls autoplay playsinline controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback oncontextmenu="return false"></video>':'<button class="pp" type="button" data-act="play:'+e.id+'" aria-label="Assistir">▶</button><div class="pbar"><i></i></div>')+'</div><span class="ev-sub">Só para assistir. Não dá para baixar.</span>':'<span class="ev-sub">A gravação desta aula ainda não foi enviada.</span>')+'</div><div class="kt"><span class="k-lbl">Material</span><div class="row2"><button class="btn sm" type="button" data-act="mat:slides:'+e.id+'">Slides</button><button class="btn sm" type="button" data-act="mat:resumo:'+e.id+'">Resumo</button><button class="btn sm" type="button" data-act="mat:fontes:'+e.id+'">Fontes</button></div><span class="ev-sub">Valem para os dois horários.</span></div>'+matView(e)+'<div class="kt"><span class="k-lbl">Presença</span><b>'+(adm?presC(e.id)+(presC(e.id)===1?' presente':' presentes'):(S.pres[e.id]?'Presente':'Ausente'))+'</b>'+(adm?presOf(e.id).map(function(p){return '<div class="frow"><span>'+esc(p.nome||'')+'</span><b>'+esc(p.h||'')+'</b></div>'}).join(''):'')+'</div>'}

    return x;
  }

  /* Agenda da catequese no Google Calendar: assinatura (atualiza sozinha) ou arquivo .ics. */
  /* A assinatura aponta para a agenda gerada pelo servidor a partir dos encontros cadastrados; o .ics é gerado aqui. */
  function gcalCard(adm){
    var t=adm?'':myDay(),abs=AGENDA_URL+(t?'?t='+t:'');
    return '<div class="kt" data-gcal="1"><span class="k-lbl">Agenda da catequese</span><b>Importar para o Google Calendar</b><span class="ev-sub">Cada encontro vai com o tema, o horário e o link da reunião. Assinando, a agenda se atualiza sozinha.</span><div class="row2"><a class="btn sm primary" href="https://calendar.google.com/calendar/render?cid='+encodeURIComponent(abs.replace(/^https?:/,'webcal:'))+'" target="_blank" rel="noopener">Assinar no Google Calendar</a><button class="btn sm" type="button" data-ics="'+t+'">Baixar arquivo .ics</button></div>'+(adm?'<span class="ev-sub">Só uma turma: <button class="link" type="button" data-ics="s">sábado 14h</button> · <button class="link" type="button" data-ics="d">domingo 18h</button></span>':'<span class="ev-sub">'+DL(t)+', o horário do seu cadastro.</span>')+'</div>';
  }
  var CUSTOM={
    painel:function(a,L){
      var r=S.role,lit=S.rsvp.lit,t=todo(r);
      if(r==='membro'||r==='catec'||r==='coro'){
        var mh='<div class="kbar"><div class="kleft"><img class="logo" src="'+LOGO+'" alt="Brasão da missão" width="32" height="32"></div><button class="kav" type="button" data-act="profile" aria-label="Abrir meu perfil">'+(S.photo[pfKey(r)]?'<img class="kimg" src="'+S.photo[pfKey(r)]+'" alt="">':esc(pfOf(r).nome.charAt(0)))+'</button></div>';
        mh+='<div class="khead"><div><div class="kgreet">'+esc(pfOf(r).nome.split(' ')[0])+'</div><h3>Cronograma</h3></div><button class="link" type="button" data-mod="cronograma">Ver tudo</button></div>';
        var ml=EV.filter(function(z){return z.ty==='lit'&&z.d>=TODAY}).sort(byD)[0],mc=EV.filter(function(z){return z.ty==='cat'&&upc(z)}).sort(byD)[0],mf=LC.filter(function(z){return z.d===TODAY})[0];
        if(t.length)mh+='<div class="kc k1"><span class="k-tag">Para fazer</span><div class="k-t">'+t[0].t+'</div><div class="k-m">'+t[0].m+'</div><button class="k-go" type="button" '+tgt(t[0])+'>'+t[0].b+'</button></div>';
        if(ml)mh+=evHero(ml,false);
        if(mc&&r!=='coro')mh+=evTile(mc,false,true);
        if(mf)mh+='<div class="kt" data-lc="'+mf.d+'" role="button" tabindex="0"><span class="k-lbl">Hoje no calendário litúrgico</span><b>'+esc(mf.n)+'</b><span class="ev-sub">'+mf.rd+'</span><span class="chip">'+FL[mf.f]+'</span></div>';
        return mh;
      }
      var h='<div class="kbar"><div class="kleft"><img class="logo" src="'+LOGO+'" alt="Brasão da missão" width="32" height="32"><button class="kpill" type="button" data-act="rdnew"><i aria-hidden="true">+</i>Nova demanda</button></div><button class="kav" type="button" data-act="profile" aria-label="Abrir meu perfil">'+(S.photo[pfKey(r)]?'<img class="kimg" src="'+S.photo[pfKey(r)]+'" alt="">':esc(pfOf(r).nome.charAt(0)))+'</button></div>';
      h+='<div class="khead"><div><div class="kgreet">'+(r==='padre'?'A bênção, padre':'Olá, '+esc(pfOf(r).nome.split(' ')[0]))+'</div><h3>Para fazer'+(t.length?'<span class="kcount">'+t.length+'</span>':'')+'</h3></div><button class="link" type="button" data-mod="tarefas">Ver todas</button></div>';
      if(t.length){
        h+='<div class="kc k1"><span class="k-tag">Fazer agora</span><div class="k-t">'+t[0].t+'</div><div class="k-m">'+t[0].m+'</div><button class="k-go" type="button" '+tgt(t[0])+'>'+t[0].b+'</button></div>';
        t.slice(1,3).forEach(function(x,i,arr){h+='<button class="kc st k'+(i+2)+(i<arr.length-1?' ov':'')+'" type="button" '+tgt(x)+'><span class="k-st"><b>'+x.t+'</b><span>'+x.m+'</span></span><span class="k-circ" aria-hidden="true">↗</span></button>'});
      }else h+='<div class="kc k3 st"><span class="k-st"><b>Nada para fazer agora</b></span></div>';
      var nl=EV.filter(function(z){return z.ty==='lit'&&z.d>=TODAY}).sort(byD)[0],na=EV.filter(function(z){return z.ty==='agape'&&z.d>=TODAY}).sort(byD)[0];
      h+=(nl?evTile(nl,false,true):'')+(isAdm()&&na?'<div class="kt"><span class="k-lbl">Ágape · '+dlab(na.d)+'</span><span class="k-num">'+provaveis(na)+'</span><span class="k-sub">pessoas prováveis</span><button class="k-sm" type="button" data-act="agopen:'+na.id+'">Ver itens</button></div>':'');
      if(!admin())h+='<div class="kt"><span class="k-lbl">Minhas demandas</span>'+(function(){var z=dms().filter(function(x){return x.by===S.uid})[0];return z?'<b>'+esc(z.n)+'</b><span class="k-sub">'+dstat(z)+'</span>':'<b>Nenhuma demanda</b>'})()+'</div>';

      return h;
    },
    catecumenos:function(a,L){
      var h=tag(L);
      if(S.cato){
        var o=S.cats.filter(function(z){return z.id===S.cato})[0];
        if(!o)return h;
        var cq=cqOf(o);
        return h+'<button class="btn sm" type="button" data-act="catback">‹ Voltar</button><div class="kt pfh">'+avatar(o,o.id,'lg')+'<b>'+esc(o.nome)+'</b><span class="ev-sub">'+esc(o.etapa||'')+'</span>'+(o.status?'<div class="tags"><span class="chip">'+esc(o.status)+'</span></div>':'')+'</div><div class="kt"><span class="k-lbl">Ficha do cadastro</span>'+infoRows(o,true)+'</div><div class="kt fm"><span class="k-lbl">Etapa</span><select id="cat-etapa">'+ETAPAS.map(function(x){return '<option'+(x===o.etapa?' selected':'')+'>'+x+'</option>'}).join('')+'</select><button class="btn sm" type="button" data-act="etapa:'+o.id+'">Salvar etapa</button></div>'+msgBox()+'<div class="kt"><span class="k-lbl">Catequeses em que esteve presente · '+cq.length+'</span>'+(cq.length?'<div class="tags">'+cq.map(function(n){return '<span class="chip">'+esc(n)+'</span>'}).join('')+'</div>':'<span class="ev-sub">Nenhuma presença registrada.</span>')+'</div>';
      }
      if(!S.cats.length)return h+'<div class="card empty">Nenhum catecúmeno ainda. Quando Gabriel libera um cadastro, a pessoa aparece aqui.</div>';
      return h+S.cats.map(function(o){return '<div class="kt" data-cat="'+o.id+'" role="button" tabindex="0"><span class="k-lbl">'+esc(o.etapa||'Sem etapa')+'</span><b>'+esc(o.nome)+'</b><div class="tags">'+(o.status?'<span class="chip">'+esc(o.status)+'</span>':'')+(o.trad?'<span class="chip">'+esc(o.trad)+'</span>':'')+'<span class="chip">'+(o.dia==='d'?'Domingo 18h':'Sábado 14h')+'</span></div><span class="ev-sub">No catecumenato desde '+fmtD(o.entrada)+'</span></div>'}).join('')+'<div class="hint">Toque numa pessoa para ver a ficha do cadastro.</div>';

    },
    folheto:function(a,L){
      var h=tag(L);
      h+='<div class="kc k1 fcov">'+(FOLICON?'<img class="ficon" src="'+FOLICON+'" alt="Ícone de São João Crisóstomo">':'')+'<div class="k-t">'+FOL.title+'</div>'+FOL.subs.map(function(x){return '<div class="k-line">'+x+'</div>'}).join('')+'</div>';
      h+='<div class="kt fol"><div class="fh2">Legenda das siglas</div>'+FOL.leg+'</div>';
      return h+FOL.sec.join('')+'<div class="hint">Folheto da Missão Ortodoxa da Bahia, na ordem do original. O sinal ✠ marca onde se faz o sinal da cruz.</div>';
    },
    repertorio:function(a,L){
      var adm=L==='E',h=tag(L),back='<button class="btn sm" type="button" data-act="crback">‹ Voltar</button>';
      if(S.cro!==null&&S.cro!==undefined&&S.cro!=='__new'){
        var i=+S.cro,c=S.cant[i];if(!c)return h+back;var n=c.n;
        if(S.crEdit&&adm){
          return h+back+'<div class="kt fm"><b>Editar canto</b><span class="k-lbl">Nome</span><input id="ce-n" type="text" value="'+esc(n)+'"><span class="k-lbl">Momento da Liturgia</span><input id="ce-m" type="text" value="'+esc(c.mom)+'" placeholder="Ex.: Grande Entrada"><span class="k-lbl">Posição na Liturgia</span><input id="ce-o" type="number" min="1" value="'+(i+1)+'"><span class="k-lbl">Texto</span><textarea id="ce-t" rows="8">'+esc(c.txt)+'</textarea></div>'+
            '<div class="k-sec">Variações</div>'+c.vars.map(function(v){return '<div class="kt fm"><b>'+esc(v.t)+' · '+esc(v.l)+'</b><span class="k-lbl">Partitura (PDF ou imagem)'+(v.part?' · enviada':'')+'</span><input type="file" accept="application/pdf,image/*" data-up="part:'+c.id+':'+v.id+'"><span class="k-lbl">Áudio'+(v.audio?' · enviado':'')+'</span><input type="file" accept="audio/*" data-up="audio:'+c.id+':'+v.id+'">'+(c.vars.length>1?'<button class="btn sm" type="button" data-act="crvdel:'+c.id+':'+v.id+'">Remover variação</button>':'')+'</div>'}).join('')+
            '<div class="kt fm"><b>Nova variação</b><span class="k-lbl">Nome</span><input id="cv-t" type="text" placeholder="Versão '+(c.vars.length+1)+'"><span class="k-lbl">Idioma</span><select id="cv-l"><option>Português</option><option>Grego</option><option>Árabe</option><option>Eslavônico</option><option>Outro</option></select><button class="btn sm" type="button" data-act="crvadd:'+c.id+'">Adicionar variação</button></div>'+msgBox()+
            '<div class="row2"><button class="btn primary" type="button" data-act="crupd:'+c.id+'">Salvar</button><button class="btn" type="button" data-act="crx">Cancelar</button><button class="btn" type="button" data-act="crdel:'+c.id+'">Excluir canto</button></div>';
        }
        h+=back+'<div class="kt"><span class="k-lbl">Canto '+(i+1)+' de '+SONGS.length+(MOM[n]?' · '+esc(MOM[n]):'')+'</span><b>'+esc(n)+'</b>'+(adm?'<button class="btn sm" type="button" data-act="credit">Editar canto</button>':'')+'</div>';
        h+='<div class="kt"><span class="k-lbl">Texto</span><div style="font-size:1.05rem;line-height:1.5">'+(TEXT[n]||'<span class="ev-sub">Texto ainda não cadastrado.</span>')+'</div></div>';
        h+='<div class="k-sec">Variações</div>'+varsOf(i).map(function(v){return '<div class="kt"><b>'+esc(v.t)+'</b><span class="chip">'+esc(v.l)+'</span><div class="row2">'+(v.part?'<a class="k-sm n" href="'+esc(v.part)+'" target="_blank" rel="noopener">Partitura</a>':'<span class="k-sm">Sem partitura</span>')+(v.audio?'<a class="k-sm n" href="'+esc(v.audio)+'" target="_blank" rel="noopener">Áudio</a>':'<span class="k-sm">Sem áudio</span>')+'</div>'+(v.audio?'<audio controls preload="none" src="'+esc(v.audio)+'" style="width:100%;margin-top:10px"></audio>':'')+'</div>'}).join('');
        return h+'<button class="btn primary" type="button" data-act="crread:'+i+'">Abrir no modo leitura</button>';
      }
      if(S.cro==='__new'&&adm)return h+back+'<div class="kt fm"><b>Novo canto</b><span class="k-lbl">Nome do canto</span><input id="cr-n" type="text"><span class="k-lbl">Idioma da primeira variação</span><select id="cr-l"><option>Português</option><option>Grego</option><option>Outro</option></select><span class="ev-sub">Entra no fim da lista. Ajuste a ordem da Liturgia depois.</span></div><div class="row2"><button class="btn primary" type="button" data-act="crsave">Salvar</button><button class="btn" type="button" data-act="crback">Cancelar</button></div>';
      var q=S.coq.toLowerCase();
      h+='<input id="co-q" class="srch" type="search" placeholder="Buscar canto pelo nome" aria-label="Buscar canto" value="'+esc(S.coq)+'">';
      if(adm)h+='<button class="btn primary" type="button" data-act="crnew">+ Canto</button>';
      var shown=0;
      SONGS.forEach(function(n,i){
        if(q&&n.toLowerCase().indexOf(q)<0)return;shown++;
        var vs=varsOf(i);
        h+='<div class="kt" data-co="'+i+'" role="button" tabindex="0"><span class="k-lbl">Canto '+(i+1)+(MOM[n]?' · '+esc(MOM[n]):'')+'</span><b>'+esc(n)+'</b><div class="tags">'+vs.map(function(v){return '<span class="chip">'+esc(v.l)+'</span>'}).join('')+'</div></div>';
      });
      if(!shown)h+='<div class="card empty">Nenhum canto com esse nome.</div>';
      return h+'<div class="hint">Os cantos seguem a ordem da Divina Liturgia. Toque num canto para ver o texto, a partitura e o áudio.</div>';
    },
    impressao:function(a,L){
      var h=tag(L);
      h+='<div class="kc k1"><span class="k-tag">Caderno da Liturgia</span><div class="k-t">Todos os cantos, na ordem</div><div class="k-line">Abre a impressão. Escolha “Salvar como PDF” para guardar o arquivo.</div><button class="k-sm n" type="button" data-print="all">Imprimir caderno</button></div>';
      h+='<div class="k-sec">Por canto</div>'+SONGS.map(function(n,i){return '<div class="kt"><span class="k-lbl">Canto '+(i+1)+'</span><b>'+esc(n)+'</b><button class="k-sm n" type="button" data-print="'+i+'">Imprimir ou salvar PDF</button></div>'}).join('');
      return h;
    },
    custos:function(a,L){
      var h=tag(L),f=S.ff&&S.ff.k==='cf'?S.ff:null;
      if(f)return h+finForm(f,'cf');
      var tot=S.cf.reduce(function(t,x){return t+x.v},0);
      h+='<div class="kc k1"><span class="k-tag">Total mensal previsto</span><div class="k-t">'+fmtR(tot)+'</div><div class="k-line">'+S.cf.length+' custos fixos. O fluxo de caixa fica na planilha, fora do sistema.</div></div>';
      h+='<button class="btn primary" type="button" data-act="ffnew:cf">+ Novo custo</button>';
      S.cf.slice().sort(function(p,q){return q.pr-p.pr}).forEach(function(x){h+='<div class="kt" data-ff="cf:'+x.id+'" role="button" tabindex="0"><span class="k-lbl">Prioridade '+x.pr+' de 10</span><b>'+esc(x.n)+'</b><span class="chip">'+fmtR(x.v)+'</span>'+(x.u?'<span class="ev-sub">'+esc(x.u)+'</span>':'')+'</div>'});
      if(!S.cf.length)h+='<div class="card empty">Nenhum custo fixo cadastrado.</div>';
      return h+'<div class="hint">Toque num custo para editar.</div>';
    },
    prior:function(a,L){
      var h=tag(L),f=S.ff&&S.ff.k==='pc'?S.ff:null;
      if(f)return h+finForm(f,'pc');
      var items=S.pc.slice().sort(function(p,q){return q.pr-p.pr});
      var nx=items.filter(function(x){return pcst(x)==='Sem demanda'})[0];
      if(nx)h+='<div class="kc k1"><span class="k-tag">Próxima prioridade</span><div class="k-t">'+esc(nx.n)+'</div><div class="k-line">'+fmtR(nx.v)+' · prioridade '+nx.pr+' de 10</div><button class="k-sm n" type="button" data-act="pcdem:'+nx.id+'">Transformar em demanda</button></div>';
      h+='<button class="btn primary" type="button" data-act="ffnew:pc">+ Novo item</button>';
      items.filter(function(x){return x!==nx}).forEach(function(x){var st=pcst(x);h+='<div class="kt" data-ff="pc:'+x.id+'" role="button" tabindex="0"><span class="k-lbl">Prioridade '+x.pr+' de 10</span><b>'+esc(x.n)+'</b><div class="tags"><span class="chip">'+fmtR(x.v)+'</span><span class="chip'+(st==='Sem demanda'?'':' hi')+'">'+st+'</span></div></div>'});
      if(!S.pc.length)h+='<div class="card empty">Nenhum item cadastrado.</div>';
      return h+'<div class="hint">O status acompanha a demanda em Recursos: Pesquisando, Processando ou Pago.</div>';

    },
    formcad:function(a,L){
      var h=tag(L),u=location.href.split('#')[0]+'#cadastro';
      h+='<div class="kc k1"><span class="k-tag">Link público</span><div class="k-t" style="word-break:break-all">'+esc(u.replace(/^https?:\/\//,''))+'</div><div class="k-line">Para quem quer participar. Gabriel libera o acesso depois.</div><div class="row2"><button class="k-sm n" type="button" data-copy="'+esc(u)+'">Copiar link</button><a class="k-sm n" href="'+esc(u)+'" target="_blank" rel="noopener">Abrir o formulário</a></div></div>';
      h+='<div class="kt"><span class="k-lbl">O que a pessoa preenche</span>'+qrow('Dados','Nome completo, e-mail, data de nascimento, telefone e cidade')+qrow('Catequese','Tradição prévia, objetivo, dúvidas')+qrow('Dia da catequese','Sábado 14h ou domingo 18h')+'</div>';
      var n=S.cads.filter(function(z){return z.situacao==='pend'}).length;
      if(n)h+='<button class="btn" type="button" data-go="pessoas:1">'+n+(n>1?' cadastros aguardando liberação':' cadastro aguardando liberação')+'</button>';
      return h+'<div class="hint">Cada cadastro novo aguarda liberação em Pessoas e perfis. Cada dúvida vira um item na Catequese quando o acesso é liberado.</div>';
    },
    pessoas:function(a,L){
      var h=tag(L),g=S.role==='gabriel'||S.role==='padre',back='<button class="btn sm" type="button" data-act="ppback">‹ Voltar</button>',list=people();
      if(S.cred)return h+credCard(S.cred);
      if(S.novaConta&&g)return h+back+'<div class="kt fm"><b>Nova conta</b><span class="k-lbl">Nome</span><input id="nc-n" type="text" autocomplete="off"><span class="k-lbl">E-mail (é o login)</span><input id="nc-e" type="email" autocomplete="off"><span class="k-lbl">Perfil</span><select id="nc-p">'+PERF.map(function(p){return '<option value="'+p+'">'+PAP[p]+'</option>'}).join('')+'</select><span class="k-lbl">Horário da catequese</span><select id="nc-d"><option value="s">Sábado 14h</option><option value="d">Domingo 18h</option></select><span class="ev-sub">O sistema gera uma senha provisória. A pessoa troca no perfil depois de entrar.</span></div>'+msgBox()+'<div class="row2"><button class="btn primary" type="button" data-act="ncsave">Criar conta</button><button class="btn" type="button" data-act="ppback">Cancelar</button></div>';
      if(S.psel){
        var o=list.filter(function(z){return z.id===S.psel})[0];
        if(!o)return h+back;
        h+=back+'<div class="kt pfh">'+avatar(o,o.id,'lg')+'<b>'+esc(o.nome)+'</b><div class="tags"><span class="chip'+(o.acesso==='pend'?' hi':'')+'">'+acL(o.acesso)+'</span></div></div>';
        var rows=o.cat?infoRows(o.cat,true):qrow('E-mail',esc(o.email))+qrow('Contato',esc(o.contato))+qrow('Local',esc(o.local))+(o.pend?qrow('Nascimento',o.pend.nasc?fmtD(o.pend.nasc)+' · '+ageOf(o.pend.nasc)+' anos':'—')+qrow('Tradição prévia',esc(o.pend.trad))+qrow('Objetivo',esc(o.pend.status))+qrow('Dia da catequese',o.pend.dia==='d'?'Domingo 18h':'Sábado 14h')+(o.pend.dv?qrow('Dúvida',esc(o.pend.dv)):'')+qrow('Enviado em',fmtD(String(o.pend.criado_em).slice(0,10))):'');
        h+='<div class="kt"><span class="k-lbl">Cadastro</span>'+rows+'</div>';
        var self=o.id===S.uid,cur=o.pend?(S.ppap||(o.pend.dia?'catec':'membro')):o.papel;
        h+='<div class="kt"><span class="k-lbl">Perfil</span>'+(!g||self?'<div class="tags"><span class="chip">'+(o.perfis[0]||'Nenhum perfil ainda')+'</span></div>':'<div class="fchips" role="group">'+PERF.map(function(x){var on=cur===x;return '<button type="button" class="fc'+(on?' on':'')+'" data-act="pper:'+o.id+':'+x+'" aria-pressed="'+on+'">'+PAP[x]+'</button>'}).join('')+'</div>'+(o.pend?'':'<span class="ev-sub">O perfil define o que a pessoa vê e pode fazer.</span>'))+'</div>'+msgBox();
        if(g&&!self){
          if(o.acesso==='pend')h+='<div class="kc k1"><span class="k-tag">Sua vez</span><div class="k-t">Liberar o acesso</div><div class="k-line">Escolha o perfil acima e libere. O sistema cria a conta com uma senha provisória para você enviar à pessoa.</div><div class="row2"><button class="k-sm n" type="button" data-act="ppok:'+o.id+'">Liberar acesso</button><button class="k-sm n" type="button" data-act="pprec:'+o.id+'">Recusar cadastro</button></div></div>';
          else{h+='<div class="row2"><button class="btn" type="button" data-act="ppsenha:'+o.id+'">Gerar nova senha</button>'+(o.acesso==='ativo'?'<button class="btn" type="button" data-act="ppoff:'+o.id+'">Desativar acesso</button>':'<button class="btn" type="button" data-act="ppon:'+o.id+'">Reativar acesso</button>')+'</div>'}
        }else if(!g)h+='<div class="hint">Quem atribui perfis e libera o acesso é o Gabriel.</div>';
        return h;
      }
      if(g)h+='<button class="btn primary" type="button" data-act="ncnew">+ Nova conta</button>';
      var pd=list.filter(function(z){return z.acesso==='pend'}),ot=list.filter(function(z){return z.acesso!=='pend'});
      function row(o){return '<div class="kt" data-pp="'+o.id+'" role="button" tabindex="0"><span class="k-lbl">'+(o.perfis.length?o.perfis.join(' · '):'Cadastro novo')+'</span><b>'+esc(o.nome)+'</b><span class="chip'+(o.acesso==='pend'?' hi':'')+'">'+acL(o.acesso)+'</span></div>'}
      if(pd.length)h+='<div class="k-sec">Aguardando liberação · '+pd.length+'</div>'+pd.map(row).join('');
      h+='<div class="k-sec">Todas as pessoas · '+ot.length+'</div>'+ot.map(row).join('');
      return h+'<div class="hint">Toque numa pessoa para ver o cadastro, o perfil e o acesso.</div>';
    },
    proximas:function(a,L){
      var adm=L==='E',up=EV.filter(function(z){return z.ty==='cat'&&z.hs&&upc(z)}).sort(function(p,q){return p.d<q.d?-1:1}),h=tag(L);
      if(adm)h+='<button class="btn primary" type="button" data-act="evnew:cat">+ Nova aula</button>';
      var urgent=!adm&&up[0]&&S.link[up[0].id]==='on'&&!S.pres[up[0].id];
      if(up[0]&&urgent)h+=presBlock(up[0],adm);
      if(up[0])h+=evHero(up[0],adm);
      if(up[0]&&!urgent)h+=presBlock(up[0],adm);
      h+=up.slice(1).map(function(z){return evTile(z,adm)}).join('');
      if(up.length)h+=gcalCard(adm);
      return h+(up.length?'':'<div class="card empty">Nenhuma aula marcada.</div>')+'<div class="hint">O mesmo tema nos dois horários. Você vê o link do horário que escolheu no cadastro.</div>';
    },
    historico:function(a,L){
      var adm=L==='E',past=EV.filter(function(z){return z.ty==='cat'&&!upc(z)}).sort(function(p,q){return p.d<q.d?1:-1}),h=tag(L);
      var l=S.allTemas?past:past.slice(0,6);
      h+=l.map(function(z){
        var mt=S.mats[z.id]||{},pc=presC(z.id),st=adm?'<span class="ev-sub">'+pc+(pc===1?' presente':' presentes')+(mt.video?' · gravação enviada':'')+'</span>':'<span class="chip">'+(S.pres[z.id]?'Presente':'Ausente')+'</span>';
        return '<div class="kt" data-ev="'+z.id+'" role="button" tabindex="0"><span class="k-lbl">'+dlab(z.d)+'</span><b>'+esc(z.n)+'</b>'+(z.ds?'<span class="ev-sub">'+esc(z.ds)+'</span>':'')+st+'</div>'}).join('');
      if(!past.length)h+='<div class="card empty">Nenhuma aula no histórico ainda.</div>';

      h+=(past.length>6?'<button class="btn" type="button" data-act="alltemas">'+(S.allTemas?'Mostrar menos':'Ver todas as aulas ('+past.length+')')+'</button>':'');
      return h+'<div class="hint">'+(adm?'Toque numa aula para ver a gravação e o material. A presença vem do link enviado no chat da reunião e a pessoa não consegue alterá-la.':'Toque numa aula para ver a gravação e o material. Você revê todas, inclusive as que faltou.')+'</div>';
    },
    duvidas:function(a,L){
      var adm=L==='E',h=tag(L);
      function tags(z){var pend=z.st==='wait'||z.st==='rev'||z.st==='chg';return '<div class="tags"><span class="chip'+(pend?' hi':'')+'">'+(z.st==='rev'&&adm?'Em revisão':z.st==='chg'&&adm?'Sugestões pendentes':pend?'Aguardando resposta':z.st==='ans'?'Resposta enviada':'Respondida')+'</span><span class="chip">'+(z.vis==='pub'?'Público':'Privado')+'</span>'+(z.tema&&z.vis==='pub'?'<span class="chip">'+z.tema+'</span>':'')+(z.vis==='ask'?'<span class="chip hi">Permissão pendente</span>':'')+'</div>'}
      function att(ids){return (ids||[]).map(function(i){var l=S.lib.filter(function(x){return x.id===i})[0];return l?(l.u?'<a class="att" href="'+esc(l.u)+'" target="_blank" rel="noopener">'+esc(l.ty+' · '+l.t)+'</a>':'<span class="att">'+esc(l.ty+' · '+l.t)+'</span>'):''}).join('')}
      function refs(ids){return (ids||[]).map(function(i){var e=EV.filter(function(x){return x.id===i})[0];return e?'<button class="att" type="button" data-ev="'+e.id+'">Catequese · '+esc(e.n)+'</button>':''}).join('')}
      function bundle(o){return (o.att&&o.att.length)||(o.ref&&o.ref.length)?'<div>'+att(o.att)+refs(o.ref)+'</div>':''}
      function pickers(){
        var pc=EV.filter(function(z){return z.ty==='cat'&&z.d<TODAY}).sort(function(p,q){return p.d<q.d?1:-1}).slice(0,12);

        return '<span class="k-lbl">Anexar da biblioteca</span><div class="fchips" role="group">'+S.lib.map(function(l){var on=S.attach.indexOf(l.id)>=0;return '<button type="button" class="fc'+(on?' on':'')+'" data-act="att:'+l.id+'" aria-pressed="'+on+'">'+esc(l.ty+' · '+l.t)+'</button>'}).join('')+'</div><span class="k-lbl">Referenciar uma catequese do histórico</span><div class="fchips" role="group">'+pc.map(function(e){var on=S.refs.indexOf(e.id)>=0;return '<button type="button" class="fc'+(on?' on':'')+'" data-act="ref:'+e.id+'" aria-pressed="'+on+'">'+esc(e.n)+'</button>'}).join('')+'</div>'}
      function dvAdm(z){
        var me=S.role,iscat=me==='gabriel'||me==='dionisio',dr=z.dr,x='';
        if(!dr){
          if(!iscat)return '';
          var ot=me==='gabriel'?'dionisio':'gabriel';
          return '<div class="kt fm"><span class="k-lbl">Responder</span><textarea id="f-msg" placeholder="Escreva a resposta">'+S.draft+'</textarea>'+pickers()+'<span class="ev-sub">A resposta não vai para '+z.who+' agora. Primeiro '+NM[ot]+' revisa e aprova.</span></div><button class="btn primary wide" type="button" data-act="dvsend:'+z.id+'">Enviar para revisão de '+NM[ot]+'</button>';
        }
        var au=dr.by,rv=au==='gabriel'?'dionisio':'gabriel';
        if(S.rvf&&me===rv&&z.st==='rev')return '<div class="kt fm"><b>Revisar a resposta de '+NM[au]+'</b><span class="k-lbl">Texto</span><textarea id="f-msg">'+S.draft+'</textarea>'+pickers()+'<span class="k-lbl">Comentário para '+NM[au]+'</span><input id="dv-note" type="text" placeholder="Opcional" value="'+esc(S.note)+'"></div><div class="row2"><button class="btn primary" type="button" data-act="dvsug:'+z.id+'">Enviar sugestões</button><button class="btn" type="button" data-act="dvrevx">Cancelar</button></div>';
        if(z.st==='rev'&&me===rv)x+='<div class="kc k1"><span class="k-tag">Sua vez</span><div class="k-t">Revisar a resposta de '+NM[au]+'</div><div class="k-line">Aprove para enviar a '+z.who+', ou revise para sugerir mudanças, materiais e catequeses.</div><div class="row2"><button class="k-sm n" type="button" data-act="dvok:'+z.id+'">Aprovar e enviar</button><button class="k-sm n" type="button" data-act="dvrev:'+z.id+'">Revisar</button></div></div>';
        else if(z.st==='rev')x+='<div class="kt"><span class="k-lbl">Em revisão</span><b>Aguardando '+NM[rv]+'</b><span class="ev-sub">Quando '+NM[rv]+' aprovar, a resposta vai para '+z.who+'.</span></div>';
        else if(z.st==='chg'&&me===au)x+='<div class="kc k1"><span class="k-tag">Sua vez</span><div class="k-t">Sugestões de '+NM[rv]+'</div><div class="k-line">Aceite para enviar a resposta revisada a '+z.who+'. Se não aceitar, escreva o motivo abaixo e '+NM[rv]+' decide de novo.</div><div class="row2"><button class="k-sm n" type="button" data-act="dvacc:'+z.id+'">Aceitar e enviar</button><button class="k-sm n" type="button" data-act="dvrej:'+z.id+'">Não aceitar</button></div></div>';
        else if(z.st==='chg')x+='<div class="kt"><span class="k-lbl">Sugestões enviadas</span><b>Aguardando '+NM[au]+'</b><span class="ev-sub">'+NM[au]+' aceita ou não as suas mudanças.</span></div>';
        x+='<div class="kt"><span class="k-lbl">Resposta de '+NM[au]+'</span><div style="line-height:1.5">'+esc(dr.t)+'</div>'+bundle(dr)+'</div>';
        if(dr.sug)x+='<div class="kt"><span class="k-lbl">Versão sugerida por '+NM[dr.sug.by]+'</span><div style="line-height:1.5">'+esc(dr.sug.t)+'</div>'+bundle(dr.sug)+'</div>';
        if(dr.disc.length)x+='<div class="k-sec">Conversa entre os catequistas</div><div class="msgs">'+dr.disc.map(function(m){return '<div class="msg c"><small>'+NM[m.by]+'</small>'+esc(m.t)+'</div>'}).join('')+'</div>';
        if(iscat)x+='<div class="kt fm"><span class="k-lbl">Comentar com '+NM[me===au?rv:au]+'</span><textarea id="f-msg" placeholder="Escreva um comentário">'+S.draft+'</textarea></div><button class="btn" type="button" data-act="dvcom:'+z.id+'">Enviar comentário</button>';
        else x+='<div class="hint">Só Gabriel e Dionísio respondem as dúvidas.</div>';
        return x;
      }
      if(S.dvo==='__new')return h+'<button class="btn sm" type="button" data-act="dvback">‹ Voltar</button><div class="kt fm"><b>Perguntar ao catequista</b><span class="k-lbl">Sua pergunta</span><textarea id="f-msg" placeholder="Escreva sua dúvida">'+S.draft+'</textarea><span class="ev-sub">Só você e o catequista veem a conversa.</span></div><button class="btn primary wide" type="button" data-act="dvsendq">Enviar</button>';
      if(S.dvo){
        var z=S.dv.filter(function(x){return x.id===S.dvo})[0];
        if(!z)return h;
        var mine=!adm&&z.me,can=adm||mine;
        h+='<button class="btn sm" type="button" data-act="dvback">‹ Voltar</button><div class="kt"><span class="k-lbl">'+esc(z.who)+'</span><b>'+esc(z.q)+'</b>'+tags(z)+'</div>';
        if(mine&&z.vis==='ask')h+='<div class="kc k1"><span class="k-tag">Pedido do catequista</span><div class="k-t">Tornar pública?</div><div class="k-line">O catequista quer tornar esta pergunta e a resposta públicas para os outros alunos.</div><div class="row2"><button class="k-sm n" type="button" data-act="dvallow:'+z.id+'">Permitir</button><button class="k-sm n" type="button" data-act="dvdeny:'+z.id+'">Não permitir</button></div></div>';
        var ms=z.m.slice(z.m[0]&&z.m[0].f==='a'&&z.m[0].t===z.q?1:0);
        if(ms.length)h+='<div class="msgs">'+ms.map(function(m){return '<div class="msg '+m.f+'"><small>'+esc(m.f==='c'?m.by+(m.rv?' · revisado por '+m.rv:''):(mine?'Você':z.who))+'</small>'+esc(m.t)+bundle(m)+'</div>'}).join('')+'</div>';
        if(mine&&z.st==='ans')h+='<div class="kc k1"><span class="k-tag">O catequista respondeu</span><div class="k-t">Sua dúvida foi respondida?</div><div class="k-line">Se sim, marque como respondida. Se quiser perguntar mais, é só escrever abaixo.</div><button class="k-sm n" type="button" data-act="dvres:'+z.id+'">Marcar como respondida</button></div>';
        if(adm&&z.vis==='priv'&&z.m.some(function(k){return k.f==='c'}))h+='<div class="kt fm"><span class="k-lbl">Tema na aba Respondidas</span><select id="dv-tema">'+DVT.map(function(t){return '<option'+(t===z.tema?' selected':'')+'>'+t+'</option>'}).join('')+'</select></div><button class="btn" type="button" data-act="dvpub:'+z.id+'">Tornar pública (pede permissão)</button>';
        if(adm&&z.vis==='ask')h+='<div class="hint">Aguardando '+z.who+' permitir a publicação.</div>';
        if(adm)return h+dvAdm(z);
        if(can){
          h+='<div class="kt fm"><span class="k-lbl">'+(adm?'Responder':'Nova pergunta')+'</span><textarea id="f-msg" placeholder="'+(adm?'Escreva a resposta':'Escreva sua pergunta')+'">'+S.draft+'</textarea>';
          if(adm)h+='<span class="k-lbl">Anexar da biblioteca</span><div class="fchips" role="group">'+S.lib.map(function(l){var on=S.attach.indexOf(l.id)>=0;return '<button type="button" class="fc'+(on?' on':'')+'" data-act="att:'+l.id+'" aria-pressed="'+on+'">'+l.ty+' · '+l.t+'</button>'}).join('')+'</div>';
          h+='</div><button class="btn primary wide" type="button" data-act="dvsend:'+z.id+'">Enviar</button>';
        }
        return h;
      }
      h+='<div class="crow"><div class="seg" role="group" aria-label="Dúvidas"><button type="button" class="'+(S.dvt==='p'?'on':'')+'" data-act="dvt:p" aria-pressed="'+(S.dvt==='p')+'">'+(adm?'Recebidas':'Perguntar')+'</button><button type="button" class="'+(S.dvt==='r'?'on':'')+'" data-act="dvt:r" aria-pressed="'+(S.dvt==='r')+'">Respondidas</button></div></div>';
      function card2(z){return '<div class="kt" data-dv="'+z.id+'" role="button" tabindex="0"><span class="k-lbl">'+esc(adm?z.who:(z.me?'Sua dúvida':z.who))+'</span><b>'+esc(z.q)+'</b>'+tags(z)+'</div>'}
      if(S.dvt==='r'){
        var pb=S.dv.filter(function(z){return adm?(z.st==='ans'||z.st==='done'||z.vis==='pub'):z.vis==='pub'}),used=DVT.filter(function(t){return pb.some(function(z){return z.tema===t})});
        h+='<div class="fchips" role="group" aria-label="Filtrar por tema"><button type="button" class="fc'+(S.dvf==='todos'?' on':'')+'" data-act="dvf:todos" aria-pressed="'+(S.dvf==='todos')+'">Todos os temas</button>'+DVT.map(function(t){return '<button type="button" class="fc'+(S.dvf===t?' on':'')+'" data-act="dvf:'+t+'" aria-pressed="'+(S.dvf===t)+'">'+t+'</button>'}).join('')+'</div>';
        var sh=pb.filter(function(z){return S.dvf==='todos'||z.tema===S.dvf});
        h+=sh.length?sh.map(card2).join(''):'<div class="card empty">Nenhuma dúvida pública neste tema ainda.</div>';
        return h+'<div class="hint">'+(adm?'Aqui ficam as dúvidas já respondidas. As públicas aparecem para todos, com a permissão de quem perguntou.':'Perguntas e respostas que o catequista tornou públicas, com a permissão de quem perguntou.')+'</div>';
      }
      if(!adm)h+='<button class="btn primary" type="button" data-act="dvnew">Perguntar ao catequista</button>';
      if(adm){
        var w=S.dv.filter(function(z){return z.st==='wait'}),rw=S.dv.filter(function(z){return z.st==='rev'||z.st==='chg'}),d=S.dv.filter(function(z){return z.st==='ans'||z.st==='done'});
        if(w.length)h+='<div class="k-sec">Aguardando resposta</div>'+w.map(card2).join('');
        if(rw.length)h+='<div class="k-sec">Em revisão entre os catequistas</div>'+rw.map(card2).join('');
        return h+'<div class="hint">Toque numa dúvida para responder ou revisar. As já respondidas ficam na aba Respondidas.</div>';
      }
      var own=S.dv.filter(function(z){return z.me});
      h+='<div class="k-sec">Minhas dúvidas</div>'+(own.length?own.map(card2).join(''):'<div class="card empty">Você ainda não perguntou nada.</div>');
      return h+'<div class="hint">Sua conversa com o catequista é privada, a menos que você permita torná-la pública.</div>';
    },
    biblioteca:function(a,L){
      var h=tag(L);
      if(S.libForm)return h+'<div class="kt fm"><b>Novo material</b><span class="k-lbl">Tipo</span><select id="l-ty"><option>Livro</option><option>Link</option><option>Documento</option><option>Arquivo</option></select><span class="k-lbl">Título</span><input id="l-t" type="text"><span class="k-lbl">Arquivo</span><input id="l-f" type="file"><span class="k-lbl">Ou um link</span><input id="l-u" type="url" placeholder="https://…"><span class="ev-sub">Arquivos de até 50 MB. Fontes podem ser abertas, baixadas e compartilhadas por quem tem acesso.</span></div>'+msgBox()+'<div class="row2"><button class="btn primary" type="button" data-act="libsave">Salvar</button><button class="btn" type="button" data-act="libcancel">Cancelar</button></div>';
      h+='<button class="btn primary" type="button" data-act="libnew">+ Adicionar material</button>';
      h+=S.lib.map(function(l){return '<div class="kt" data-fonte="'+l.id+'"><span class="k-lbl">'+esc(l.ty)+'</span><b>'+esc(l.t)+'</b>'+fonteBtns(l)+'<button class="link" type="button" data-act="libdel:'+l.id+'">Remover da biblioteca</button></div>'}).join('');
      if(!S.lib.length)h+='<div class="card empty">A biblioteca está vazia. Adicione livros, documentos e links.</div>';
      return h+'<div class="hint">Os materiais são anexados às respostas das dúvidas. Quem perguntou, e quem vê a dúvida se ela for pública, acessa o anexo.</div>';
    },
    demandas:function(a,L){
      var adm=L==='E',h=tag(L),back='<button class="btn sm" type="button" data-act="rdback">‹ Voltar</button>';
      if(S.rdo==='__new')return h+back+'<div class="kt fm"><b>Nova demanda</b><span class="k-lbl">Recurso</span><input id="rf-n" type="text" placeholder="O que a missão precisa"><span class="k-lbl">Motivo do pedido</span><textarea id="rf-w" placeholder="Por que a missão precisa disso"></textarea><span class="k-lbl">Contexto</span><textarea id="rf-c" placeholder="Detalhes que ajudem no orçamento"></textarea><span class="ev-sub">Gabriel analisa e aprova para orçamento.</span></div><button class="btn primary wide" type="button" data-act="rdsend">Enviar</button>';
      if(S.rdo==='__trash'){
        var tr=trashed();
        return h+back+'<div class="k-sec">Lixeira · fica por 15 dias</div>'+(tr.length?tr.map(function(z){var dd=tdays(z);return '<div class="kt"><span class="k-lbl">de '+esc(z.who)+' · excluída em '+z.del.slice(8,10)+'/'+z.del.slice(5,7)+'</span><b>'+esc(z.n)+'</b><span class="chip">Some em '+dd+(dd>1?' dias':' dia')+'</span><button class="btn sm" type="button" data-act="rdrest:'+z.id+'">Restaurar</button></div>'}).join(''):'<div class="card empty">A lixeira está vazia.</div>')+'<div class="hint">Passados 15 dias, a demanda é apagada de vez.</div>';
      }
      if(S.rdo){
        var z=dget(S.rdo);
        if(!z||!seeDm(z))return h;
        var mine=z.by===S.uid,g=S.role==='gabriel',id=z.id,t=z.s,zw=esc(z.who);
        h+=back+'<div class="kt"><span class="k-lbl">'+(mine?'Sua demanda':'de '+zw)+' · pedido em '+z.d+'</span><b>'+esc(z.n)+'</b>'+dchip(z)+(z.why?'<span class="ev-sub">Motivo: '+esc(z.why)+'</span>':'')+(z.ctx?'<span class="ev-sub">Contexto: '+esc(z.ctx)+'</span>':'')+'</div>';
        var rx=S.rdx&&S.rdx.id===id?S.rdx.m:'';
        if(rx==='edit')return h.replace(/<div class="kt">[\s\S]*$/,'')+'<div class="kt fm"><b>Editar demanda</b><span class="k-lbl">Recurso</span><input id="re-n" type="text" value="'+esc(z.n)+'"><span class="k-lbl">Motivo do pedido</span><textarea id="re-w">'+esc(z.why)+'</textarea><span class="k-lbl">Contexto</span><textarea id="re-c">'+esc(z.ctx)+'</textarea></div><div class="row2"><button class="btn primary" type="button" data-act="rdsave:'+id+'">Salvar</button><button class="btn" type="button" data-act="rdcancel">Cancelar</button></div>';
        if(g)h+=rx==='del'?'<div class="kc k1"><span class="k-tag">Excluir</span><div class="k-t">Excluir esta demanda?</div><div class="k-line">Ela vai para a lixeira e fica lá por 15 dias. Nesse prazo você pode restaurá-la.</div><div class="row2"><button class="k-sm n" type="button" data-act="rddel:'+id+'">Mover para a lixeira</button><button class="k-sm n" type="button" data-act="rdcancel">Cancelar</button></div></div>':'<div class="row2"><button class="btn sm" type="button" data-act="rdedit:'+id+'">Editar</button><button class="btn sm" type="button" data-act="rdask:'+id+'">Excluir</button></div>';
        function hero(tt,line,btns){return '<div class="kc k1"><span class="k-tag">Sua vez</span><div class="k-t">'+tt+'</div><div class="k-line">'+line+'</div>'+btns+'</div>'}
        if(t==='analise')h+=g?hero('Analisar a demanda','Para negar, leve o caso ao padre antes e depois justifique.','<div class="row2"><button class="k-sm n" type="button" data-act="rok:'+id+'">Aprovar para orçamento</button><button class="k-sm n" type="button" data-act="rno:'+id+'">Negar</button></div>'):'<div class="hint">Aguardando a análise de Gabriel.</div>';
        else if(t==='neg')h+='<div class="hint">Demanda negada por Gabriel, com a bênção do padre e justificativa.</div>';
        else if(g&&((t==='orc'&&!z.rec)||t==='cot'))h+=hero(t==='orc'?'Aceitar ou recusar a demanda':'Registrar os orçamentos','Você também é o orçamentista.','<button class="k-sm n" type="button" data-act="cqopen:'+id+'">Abrir em Cotações</button>');
        else if(t==='orc')h+='<div class="hint">'+(z.rec?'O orçamentista recusou. A demanda aguarda outro orçamentista.':'Aprovada para orçamento. Aguardando o orçamentista aceitar.')+'</div>';
        else if(t==='cot')h+='<div class="hint">O orçamentista está registrando os orçamentos.</div>';
        else if(t==='aval')h+=g?hero('Avaliar os orçamentos','Aprove um deles para seguir para a bênção do padre.','<button class="k-sm n" type="button" data-act="cqopen:'+id+'">Ver orçamentos</button>'):'<div class="hint">Aguardando Gabriel avaliar os orçamentos.</div>';
        else if(t==='bencao')h+=g?hero('Registrar a bênção','Consulte o padre pessoalmente e registre.','<div class="row2"><button class="k-sm n" type="button" data-act="bless:'+id+'">Bênção concedida</button><button class="k-sm n" type="button" data-act="deny:'+id+'">Bênção negada</button></div>'):'<div class="hint">Aguardando Gabriel registrar a bênção do padre.</div>';
        else if(t==='bneg'){h+='<div class="hint">Bênção negada. Demanda encerrada, com justificativa.</div>';if(mine)h+=z.ap?'<div class="ok">Apelação enviada para Gabriel</div>':'<button class="btn" type="button" data-act="appeal:'+id+'">Apelar</button>'}
        else if(t==='pix')h+=mine?hero('Enviar os dados de pagamento','A bênção foi concedida. Você cuida do restante da compra. Informe a chave Pix ou os dados do fornecedor, e Gabriel faz o pagamento.','<input id="rd-pix" type="text" placeholder="Chave Pix ou dados"><button class="k-sm n" type="button" data-act="pixsend:'+id+'">Enviar para Gabriel</button>'):'<div class="hint">Bênção concedida. Aguardando '+z.who+' enviar os dados de pagamento.</div>';
        else if(t==='pagar')h+=g?hero('Registrar o pagamento','Pague com os dados enviados por '+z.who+'. Isso cria uma tarefa para lançar na planilha de fluxo de caixa.','<button class="k-sm n" type="button" data-act="pay:'+id+'">Registrar pagamento</button>'):'<div class="hint">'+(mine?'Gabriel vai fazer o pagamento. Depois você envia a nota.':'Aguardando o pagamento.')+'</div>';
        else if(t==='caminho'){
          if(mine&&!z.nota)h+=hero('Cuidar da entrega e enviar a nota','O pagamento foi feito. Acompanhe a entrega com o fornecedor e registre a nota para Gabriel.','<input id="rd-nota" type="text" placeholder="Número da nota"><button class="k-sm n" type="button" data-act="notasend:'+id+'">Enviar a nota</button>');
          else if(mine&&!g)h+='<div class="ok">Nota enviada. Gabriel registra quando o recurso chegar à missão.</div>';
          if(g)h+=hero('Registrar recebimento',(z.nota?'Nota enviada por '+z.who+'. ':'A nota ainda não foi enviada por '+z.who+'. ')+'Confirme que o recurso chegou à missão.','<button class="k-sm n" type="button" data-act="recv:'+id+'">Recebido na missão</button>');
          else if(!mine)h+='<div class="hint">A caminho. Gabriel registra quando o recurso chegar à missão.</div>';
        }
        else h+='<div class="ok">Recebida na missão</div>';
        if(z.pix&&(g||mine)&&t!=='pix')h+='<div class="kt"><span class="k-lbl">Dados de pagamento · enviados por '+z.who+'</span><b>'+esc(z.pix)+'</b>'+(z.nota?'<span class="ev-sub">Nota: '+esc(z.nota)+'</span>':'')+'</div>';
        h+=tline(z);
        if(z.q.length)h+='<div class="k-sec">Orçamentos ('+z.q.length+')</div>'+z.q.map(function(x){return qCard(z,x,'')}).join('');
        return h;
      }
      var all=dms().filter(seeDm);
      if(!all.length&&adm)h+='<div class="card empty">Nenhuma demanda ainda.</div>';
      h+='<button class="btn primary" type="button" data-act="rdnew">+ Nova demanda</button>';
      var f=all.filter(myturn)[0];
      if(f)h+=dmHero(f);
      var rest=all.filter(function(z){return z!==f});
      if(adm){
        var pa=rest.filter(function(z){return z.s==='analise'}),em=rest.filter(function(z){return pa.indexOf(z)<0});
        if(pa.length)h+='<div class="k-sec">Para analisar</div>'+pa.map(function(z){return dmRow(z)}).join('');
        if(em.length)h+='<div class="k-sec">Em andamento</div>'+em.map(function(z){return dmRow(z)}).join('');
        if(S.role==='gabriel')h+='<button class="btn" type="button" data-act="rdtrash">Lixeira ('+trashed().length+')</button>';
        return h+'<div class="hint">Toque numa demanda para analisar ou acompanhar as etapas.</div>';
      }
      if(rest.length)h+='<div class="k-sec">Minhas demandas</div>'+rest.map(function(z){return dmRow(z)}).join('');
      else if(!f)h+='<div class="card empty">Você ainda não fez demandas.</div>';
      return h+'<div class="hint">Toque numa demanda para acompanhar cada etapa.</div>';
    },
    cotacoes:function(a,L){
      var r=S.role,io=r==='orc'||r==='gabriel',h=tag(L),back='<button class="btn sm" type="button" data-act="cqback">‹ Voltar</button>';
      var list=dms().filter(function(z){return (seeDm(z)||io)&&z.s!=='analise'&&z.s!=='neg'});
      if(S.cqo){
        var z=dget(S.cqo);
        if(!z||list.indexOf(z)<0)return h;
        var id=z.id,t=z.s,g=r==='gabriel';
        h+=back+'<div class="kt"><span class="k-lbl">Demanda de '+esc(z.who)+' · '+z.d+'</span><b>'+esc(z.n)+'</b>'+dchip(z)+'</div>';
        if(io&&t==='orc'){
          if(z.rec)return h+'<div class="hint">Você recusou. A demanda aguarda outro orçamentista.</div>';
          return h+'<div class="kc k1"><span class="k-tag">Demanda para você</span><div class="k-t">'+esc(z.n)+'</div><div class="k-line">Aprovada por Gabriel para orçamento.</div><div class="row2"><button class="k-sm n" type="button" data-act="qacc:'+id+'">Aceitar</button><button class="k-sm n" type="button" data-act="qdec:'+id+'">Recusar</button></div></div>';
        }
        if(z.q.length){
          h+='<div class="k-sec">Orçamentos ('+z.q.length+')</div>'+z.q.map(function(x){
            var ctl=(g&&t==='aval'&&!x.r)?'<div class="row2"><button class="k-sm n" type="button" data-act="qok:'+id+':'+x.id+'">Aprovar</button><button class="k-sm n" type="button" data-act="qno:'+id+':'+x.id+'">Não aprovar</button></div>':'';
            return qCard(z,x,ctl)}).join('');
        }
        if(io&&t==='cot'){
          if(S.qform)return h+'<div class="kt fm"><b>Novo orçamento</b><span class="k-lbl">Empresa</span><input id="q-emp" type="text"><span class="k-lbl">Site</span><input id="q-site" type="text" placeholder="https://…"><span class="k-lbl">Instagram</span><input id="q-ig" type="text" placeholder="@perfil"><span class="k-lbl">Telefone</span><input id="q-tel" type="text" placeholder="(00) 00000-0000"><span class="k-lbl">Preço total</span><input id="q-pr" type="text" placeholder="R$ 0,00"><span class="k-lbl">Descrição</span><textarea id="q-ds" placeholder="O que está incluso, condições, observações"></textarea><span class="k-lbl">Prazo de entrega</span><input id="q-pz" type="text" placeholder="Ex.: 10 dias"></div><div class="row2"><button class="btn primary" type="button" data-act="qsave:'+id+'">OK</button><button class="btn" type="button" data-act="qcancel">Cancelar</button></div>';
          h+='<button class="btn primary" type="button" data-act="qnew">+ Adicionar orçamento</button>';
          if(z.q.length)h+='<button class="btn" type="button" data-act="qdone:'+id+'">Concluir e enviar para avaliação</button>';
          return h+'<div class="hint">Cada orçamento entra na demanda quando você toca em OK. O ideal são pelo menos 3.</div>';
        }
        if(g&&t==='aval')h+='<div class="hint">Aprove um orçamento para seguir para a bênção do padre. Se não aprovar nenhum, a demanda volta ao orçamentista.</div>';
        if(t==='cot'&&!io)h+='<div class="hint">O orçamentista ainda está registrando os orçamentos.</div>';
        return h;
      }
      h+=dmList(list,r==='catec'||r==='coro'?'Nenhuma demanda sua com orçamentos.':'Nenhuma demanda em orçamento.','data-cq');
      return h+'<div class="hint">Toque numa demanda para ver os orçamentos.</div>';
    },
    aprovacao:function(a,L){
      var list=dms().filter(function(z){return seeDm(z)&&(z.s==='aval'||z.s==='bencao'||z.s==='bneg')});
      return tag(L)+dmList(list,'Nenhuma demanda nesta etapa.')+'<div class="hint">Gabriel avalia os orçamentos, consulta o padre pessoalmente e registra a bênção.</div>';
    },
    compra:function(a,L){
      var list=dms().filter(function(z){return seeDm(z)&&(z.s==='pix'||z.s==='pagar'||z.s==='caminho'||z.s==='fim')});
      return tag(L)+dmList(list,'Nenhuma demanda nesta etapa.')+'<div class="hint">Quem fez a demanda cuida da compra e da entrega: envia os dados de pagamento e a nota. Gabriel paga, lança na planilha e registra o recebimento na missão.</div>';
    },
    calendario:function(a,L){
      var adm=L==='E',h=S.view==='mes'?'':tag(L);
      function dt(i){var p=i.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]))}
      function lab(i){var d=dt(i);return WD[d.getUTCDay()]+' '+('0'+d.getUTCDate()).slice(-2)+'/'+('0'+(d.getUTCMonth()+1)).slice(-2)}
      function fi(e){return vis(e)&&(S.filter==='todos'||grp(e.ty)===S.filter)}
      function tile(e){return evTile(e,adm)}
      function hero(e){return evHero(e,adm)}
      function dayh(i){return '<div class="k-day">'+lab(i)+(i===TODAY?'<span class="chip hi">hoje</span>':'')+'</div>'}
      h+='<div class="crow"><div class="seg" role="group" aria-label="Visualização"><button type="button" data-view="mes" class="'+(S.view==='mes'?'on':'')+'" aria-pressed="'+(S.view==='mes')+'">Mês</button><button type="button" data-view="lista" class="'+(S.view==='lista'?'on':'')+'" aria-pressed="'+(S.view==='lista')+'">Lista</button></div>'+(adm?'<button class="btn primary" type="button" data-act="evnew">+ Novo evento</button>':'')+'</div>';
      h+='<div class="fchips" role="group" aria-label="Filtrar por tipo">'+FIL.map(function(f){return '<button type="button" class="fc'+(S.filter===f[0]?' on':'')+'" data-filter="'+f[0]+'" aria-pressed="'+(S.filter===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>';
      var ev=EV.filter(fi).sort(function(p,q){var a=effD(p),b=effD(q);return a<b?-1:a>b?1:p.o-q.o});
      if(S.view==='mes'){
        var y=S.cm.y,m=S.cm.m,start=new Date(Date.UTC(y,m,1)).getUTCDay(),dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(),rows=Math.ceil((start+dim)/7);
        h+='<div class="kt mcard"><div class="mh"><button type="button" data-cal="-1" aria-label="Mês anterior">‹</button><b>'+MN[m]+' '+y+'</b><button type="button" data-cal="1" aria-label="Próximo mês">›</button></div><div class="mg">'+['D','S','T','Q','Q','S','S'].map(function(w){return '<span class="mw">'+w+'</span>'}).join('');
        for(var i=0;i<rows*7;i++){
          var d=new Date(Date.UTC(y,m,1-start+i)),iso=d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2);
          var n=ev.filter(function(e){return hasDay(e,iso)}).length,dots='';
          for(var j=0;j<Math.min(n,3);j++)dots+='<i></i>';
          h+='<button type="button" class="mc'+(d.getUTCMonth()!==m?' o':'')+(iso===S.sel?' on':'')+(iso===TODAY?' td':'')+'" data-day="'+iso+'" aria-label="'+lab(iso)+'" aria-pressed="'+(iso===S.sel)+'"><span class="mn">'+d.getUTCDate()+'</span><span class="md">'+dots+'</span></button>';
        }
        var de=EV.filter(function(e){return hasDay(e,S.sel)&&fi(e)}).sort(function(p,q){return p.o-q.o});
        h+='</div></div><div id="dayp" class="dayp">'+(S.sel?dayh(S.sel)+(de.length?de.map(tile).join(''):'<div class="card empty">Nenhum evento neste dia.</div>'):'<div class="hint">Toque num dia para ver os eventos dele. Toque de novo para desmarcar.</div>')+'</div>';
        return h;
      }
      var up=ev.filter(function(e){return effD(e)>=TODAY}),past=ev.filter(function(e){return effD(e)<TODAY}).reverse();
      var hr=up[0];
      if(hr)h+=hero(hr);
      var last='';
      up.filter(function(e){return e!==hr}).forEach(function(e){var ed=effD(e);if(ed!==last){last=ed;h+=dayh(ed)}h+=tile(e)});
      if(past.length)h+='<div class="k-sec">Anteriores</div>'+past.slice(0,S.allPast?999:5).map(tile).join('')+(past.length>5?'<button class="btn" type="button" data-allpast="1">'+(S.allPast?'Mostrar menos':'Ver mais ('+(past.length-5)+')')+'</button>':'')+'<div class="hint">'+(adm?'A gestão vê o material de todas as aulas.':'Você vê o material só das aulas em que esteve presente.')+'</div>';
      if(!up.length&&!past.length)h+='<div class="card empty">Nenhum evento neste filtro.</div>';
      return h+'<div class="hint">Lembretes no app pedem a confirmação nos dias anteriores.</div>';
    },
    litur:function(a,L){
      function lab(i){var p=i.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));return WD[d.getUTCDay()]+' '+p[2]+'/'+p[1]}
      var h=tag(L);
      if(S.lcd){
        var x=LC.filter(function(e){return e.d===S.lcd})[0];
        h+='<button class="btn sm" type="button" data-act="lcback">‹ Voltar</button>';
        if(!x)return h+'<div class="card empty">O calendário ainda não tem dados para este dia.</div>';
        var o=x.x;
        h+='<div class="kc k1"><span class="k-tag">'+(x.d===TODAY?'Hoje':lab(x.d))+'</span><div class="k-t">'+esc(o.t)+'</div><div class="k-when">'+lab(x.d)+'</div>'+(o.x?'<div class="k-line">'+o.x+'</div>':'')+'</div>';
        h+='<div class="kt"><span class="k-lbl">Abstinência do dia</span><b>'+FL[o.f]+'</b></div>';
        var sl=o.s.split(';').map(function(z){return z.trim()}).filter(Boolean);
        h+='<div class="kt"><span class="k-lbl">Santos e festas</span>'+sl.map(function(z){return '<div class="lcrow">'+esc(z)+'</div>'}).join('')+'</div>';
        var rr=qrow('Evangelho do Orthros',o.m)+qrow('Antigo Testamento',o.o)+qrow('Epístola',o.e)+qrow('Evangelho',o.g);
        if(rr)h+='<div class="kt"><span class="k-lbl">Leituras</span>'+rr+'</div>';
        return h+'<div class="hint">Fonte: calendário Orthodox Feasts da Arquidiocese Grega Ortodoxa da América. Os nomes dos santos e das festas estão como no original, em inglês. As referências bíblicas estão abreviadas em português.</div>';
      }
      var t=LC.filter(function(e){return e.d===TODAY})[0];
      if(t)h+='<div class="kc k1" data-lc="'+t.d+'" role="button" tabindex="0"><span class="k-tag">Hoje</span><div class="k-t">'+esc(t.n)+'</div><div class="k-when">'+lab(t.d)+'</div><div class="k-line">'+FL[t.f]+'</div><div class="k-line">'+t.rd+'</div></div>';
      var up=LC.filter(function(e){return e.d>TODAY}),n=S.lcn||14;
      up.slice(0,n).forEach(function(e){
        h+='<div class="k-day">'+lab(e.d)+'</div><div class="kt lit" data-lc="'+e.d+'" role="button" tabindex="0"><b>'+esc(e.n)+'</b><span class="ev-sub">'+e.rd+'</span>'+(e.f?'<span class="chip">'+FL[e.f]+'</span>':'')+'</div>'});
      if(up.length>n)h+='<button class="btn" type="button" data-act="lcmore">Ver mais 30 dias</button>';
      return h+'<div class="hint">Toque num dia para ver os santos, as leituras e a abstinência. Fonte: Arquidiocese Grega Ortodoxa da América.</div>';
    },
    agenda:function(a,L){
      var il='EEEPVPP'.charAt(ri()),adm=il==='E',h=tag(il),CU=[['caixa','Caixa paga'],['cada','Cada um leva'],['misto','Misto']],cl=CU.filter(function(c){return c[0]===S.cust})[0][1];
      var list=EV.filter(function(e){return e.ty==='agape'&&e.d>=TODAY&&vis(e)}).sort(function(p,q){return p.d<q.d?-1:1});
      if(S.ago){
        var e=EV.filter(function(z){return z.id===S.ago})[0];
        if(!e||list.indexOf(e)<0)return h;
        var its=itemsOf(e.id);
        h+='<button class="btn sm" type="button" data-act="agback">‹ Voltar</button>';
        if(S.itForm&&adm)return h+'<div class="kt fm"><b>Novo item</b><span class="k-lbl">Item</span><input id="i-n" type="text" placeholder="Ex.: Água" value="'+esc(S.itName)+'"><span class="k-lbl">Quem paga</span><div class="fchips" role="group"><button type="button" class="fc'+(S.itCx?'':' on')+'" data-act="itcx" aria-pressed="'+(!S.itCx)+'">Alguém leva</button><button type="button" class="fc'+(S.itCx?' on':'')+'" data-act="itcx" aria-pressed="'+S.itCx+'">Pago pelo caixa</button></div></div><div class="row2"><button class="btn primary" type="button" data-act="isave:'+e.id+'">Salvar</button><button class="btn" type="button" data-act="icancel">Cancelar</button></div>';
        var np=provaveis(e);
        h+='<div class="kt"><span class="k-lbl">'+dlab(e.d)+'</span><b>Ágape após a Divina Liturgia</b><span class="ev-sub">'+esc(e.w)+'</span>'+(adm?'<span class="ev-sub">'+np+' pessoas prováveis</span><span class="k-lbl">Custeio</span><div class="fchips" role="group">'+CU.map(function(c){return '<button type="button" class="fc'+(S.cust===c[0]?' on':'')+'" data-act="cust:'+c[0]+'" aria-pressed="'+(S.cust===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>':'<span class="chip">Custeio: '+cl+'</span>')+'</div>';
        h+='<div class="k-sec">O que levar</div>';
        its.forEach(function(z){
          var mine=z.rb===S.uid,lb=z.fx?'Fixo · sempre o primeiro':z.cx?'Pago pelo caixa':'Item';
          var st=z.r?'<span class="chip'+(mine?' hi':'')+'">Responsável: '+(mine?'Você':esc(z.r))+'</span>':'<span class="chip'+(adm?'':' hi')+'">Sem responsável</span>';
          var bt=il==='P'?(mine?'<button class="k-sm n" type="button" data-act="idrop:'+z.id+'">Desistir</button>':(!z.r&&!z.cx?'<button class="k-sm" type="button" data-act="itake:'+z.id+'">Assumir</button>':'')):'';
          h+='<div class="kt"><span class="k-lbl">'+lb+'</span><b>'+esc(z.n)+'</b>'+st+bt+(adm&&!z.fx?'<button class="link" type="button" data-act="idel:'+e.id+':'+z.id+'">Remover item</button>':'')+'</div>';
        });
        if(adm)h+='<button class="btn primary" type="button" data-act="inew">+ Item</button>';
        return h+'<div class="hint">'+(adm?'Item pago pelo caixa gera uma tarefa para Gabriel lançar na planilha.':'Toque em Assumir para levar um item. Você pode desistir antes do ágape.')+'</div>';
      }
      if(!list.length)return h+'<div class="card empty">Nenhum ágape para você agora.</div><div class="hint">O ágape aparece quando você confirma que vai à Divina Liturgia do mesmo dia.</div>';
      list.forEach(function(e,i){
        var free=itemsOf(e.id).filter(function(z){return !z.r&&!z.cx}).length;
        if(i===0)h+='<div class="kc k1" data-ag="'+e.id+'" role="button" tabindex="0"><span class="k-tag">Próximo ágape</span><div class="k-t">Após a Divina Liturgia</div><div class="k-when">'+dlab(e.d)+'</div><div class="k-where">'+esc(e.w)+'</div><div class="k-line">Custeio: '+cl+(adm?' · '+provaveis(e)+' pessoas prováveis':'')+'</div><span class="k-sm n">Ver o que levar</span></div>';
        else h+='<div class="kt" data-ag="'+e.id+'" role="button" tabindex="0"><span class="k-lbl">'+dlab(e.d)+'</span><b>Ágape após a Divina Liturgia</b><span class="ev-sub">'+esc(e.w)+'</span><span class="chip">'+cl+'</span>'+(free?'<span class="ev-sub">'+free+(free>1?' itens sem responsável':' item sem responsável')+'</span>':'')+'</div>';
      });
      return h+'<div class="hint">Cada ágape nasce de uma Divina Liturgia. Toque no card para ver o que levar.</div>';
    },
    leitura:function(a,L){
      if(!SONGS.length)return '<div class="card empty">Nenhum canto cadastrado.</div>';
      if(S.song>=SONGS.length)S.song=0;
      var s=SONGS[S.song],v0=varsOf(S.song)[0];
      return '<div class="reader"><div class="rtop"><button class="btn sm" data-song="-1">← Anterior</button><div class="rt"><b>'+esc(s)+'</b><span>'+(S.song+1)+' de '+SONGS.length+' na Liturgia</span></div><button class="btn sm" data-song="1">Próximo →</button></div>'+
        '<div class="rtext" style="font-size:'+S.size+'px">'+(TEXT[s]||'<span class="ev-sub">Texto ainda não cadastrado.</span>')+'</div>'+
        '<div class="rtools"><button class="btn sm" data-size="-2" aria-label="Diminuir fonte">A−</button><button class="btn sm" data-size="2" aria-label="Aumentar fonte">A+</button>'+(v0&&v0.part?'<a class="btn sm" href="'+esc(v0.part)+'" target="_blank" rel="noopener">Partitura</a>':'')+(v0&&v0.audio?'<a class="btn sm" href="'+esc(v0.audio)+'" target="_blank" rel="noopener">Áudio</a>':'')+'</div></div>';
    },
    tarefas:function(a,L){
      var adm=L==='E',t=todo(S.role),h=tag(L);
      if(S.tkForm&&adm)return h+'<div class="kt fm"><b>Nova tarefa</b><span class="k-lbl">O que fazer</span><input id="tk-t" type="text"><span class="k-lbl">Para quem</span><select id="tk-to">'+['gabriel','dionisio','padre','membro','catec','coro','orc'].map(function(r){return '<option value="'+r+'">'+(r==='membro'?'Todos os membros':r==='catec'?'Todos os catecúmenos':r==='coro'?'Coro':r==='orc'?'Orçamentista':esc(NM[r]))+'</option>'}).join('')+S.perfis.filter(function(p){return p.ativo&&!admin(p.papel)}).map(function(p){return '<option value="u:'+p.id+'">'+esc(p.nome)+'</option>'}).join('')+'</select><span class="k-lbl">Prazo</span><input id="tk-pz" type="date"></div><div class="row2"><button class="btn primary" type="button" data-act="tksave">Salvar</button><button class="btn" type="button" data-act="tkcancel">Cancelar</button></div>';
      if(adm)h+='<button class="btn primary" type="button" data-act="tknew">+ Nova tarefa</button>';
      h+='<div class="k-sec">Para fazer'+(t.length?' · '+t.length:'')+'</div>';
      if(t.length){
        h+='<div class="kc k1"><span class="k-tag">Fazer agora</span><div class="k-t">'+t[0].t+'</div><div class="k-m">'+t[0].m+'</div><button class="k-go" type="button" '+tgt(t[0])+'>'+t[0].b+'</button></div>';
        h+=t.slice(1).map(function(x){return '<div class="kt"><span class="k-lbl">'+x.m+'</span><b>'+x.t+'</b><button class="k-sm n" type="button" '+tgt(x)+'>'+x.b+'</button></div>'}).join('');
      }else h+='<div class="card empty">Nenhuma tarefa para você.</div>';
      if(adm){
        var tm=[];
        dms().forEach(function(z){if((z.s==='orc'&&!z.rec)||z.s==='cot')tm.push('<div class="kt"><span class="k-lbl">Orçamentista</span><b>'+dact(z)+': '+esc(z.n.toLowerCase())+'</b></div>')});
        S.tk.filter(function(z){return !z.done&&!(z.to===S.role||z.uid===S.uid)}).forEach(function(z){var pn=z.uid?(S.perfis.filter(function(p){return p.id===z.uid})[0]||{}).nome:{gabriel:NM.gabriel,dionisio:NM.dionisio,padre:NM.padre,membro:'Membros',catec:'Catecúmenos',coro:'Coro',orc:'Orçamentista'}[z.to];tm.push('<div class="kt"><span class="k-lbl">'+esc(pn||'')+'</span><b>'+esc(z.t)+'</b>'+(z.pz?'<span class="chip">Prazo '+z.pz.slice(8,10)+'/'+z.pz.slice(5,7)+'</span>':'')+'<button class="link" type="button" data-act="tkdel:'+z.id+'">Excluir</button></div>')});
        h+='<div class="k-sec">Da equipe</div>'+(tm.length?tm.join(''):'<div class="card empty">Nada pendente na equipe.</div>');

      }
      return h+'<div class="hint">'+(adm?'Cada pessoa vê só as tarefas dela. Padre, Gabriel e Dionísio veem as da equipe.':'As tarefas aparecem aqui conforme o sistema pede algo de você.')+'</div>';
    }
  };


  function generic(a,L){
    var h=tag(L)+'<p class="sdesc">'+a.d+'</p>'+(L==='E'?'<button class="btn sm" type="button">+ Novo</button>':'');
    if(a.fl){for(var i=0;i<3;i++)h+='<div class="card">'+bar(50+i*12,'dark')+a.fl.slice(1,5).map(function(f,j){return '<div class="frow"><span>'+f+'</span>'+bar(30+((f.length*7+i*13+j*11)%55))+'</div>'}).join('')+'</div>'}
    else a.f.forEach(function(f){h+='<div class="card"><div class="cap">'+clean(f)+'</div>'+bar(90)+bar(60)+'</div>'});
    return h;
  }

  /* Sem moldura: o app ocupa a janela. Ao cruzar a largura do menu lateral, a navegação muda. */
  var WIDE=window.innerWidth>=960;
  function fit(){}
  window.addEventListener('resize',function(){var w=window.innerWidth>=960;if(w!==WIDE){WIDE=w;render()}});

  /* Gravação: o arquivo fica num depósito privado; o app busca por um link assinado e toca a partir da memória, sem link de download. */
  var VURL={};
  function attachVideo(){
    var v=document.querySelector('video.pvid');if(!v)return;var id=v.dataset.vid,p=S.mats[id]&&S.mats[id].video;if(!p)return;
    function go(u){v.src=u;if(S.vt[id])try{v.currentTime=S.vt[id]}catch(x){}v.addEventListener('timeupdate',function(){S.vt[id]=v.currentTime})}
    if(VURL[p])return go(VURL[p]);
    sb.storage.from('gravacoes').createSignedUrl(p,600).then(function(r){if(r.error)throw r.error;return fetch(r.data.signedUrl)}).then(function(r){if(!r.ok)throw new Error('vídeo');return r.blob()}).then(function(b){VURL[p]=URL.createObjectURL(b);if(v.isConnected)go(VURL[p])}).catch(function(){toast('Não foi possível carregar a gravação.')});
  }

  function render(){
    if(AUTH!=='ok'){renderFora();return}
    $('device').classList.remove('fora');

    document.querySelectorAll('#roles button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.r===S.role))});
    var mods=visMods(),m=mods.filter(function(x){return x.id===S.mod})[0]||mods[0];S.mod=m.id;
    var va=visAbas(m);if(va.indexOf(S.aba)<0)S.aba=va[0];
    var a=m.abas[S.aba],L=lvl(a),key=S.role+m.id+S.aba+(S.ev||'')+(S.prof?'P':'');
    $('apptitle').textContent=S.prof?'Perfil':S.ev?'Evento':(m.id==='liturgico'?'Litúrgico':m.id==='pessoas'?'Pessoas':m.n);$('who').innerHTML=whoHtml();
    $('tabs').hidden=va.length<2||!!S.ev||S.prof;
    $('tabs').innerHTML=va.length<2?'':va.map(function(i){return '<button class="'+(i===S.aba?'on':'')+'" data-aba="'+i+'">'+m.abas[i].n+'</button>'}).join('');
    var c=$('content'),evo=S.ev==='__new'?(S.evTy==='cat'?{id:'__new',ty:'cat',d:TODAY,t:'14h',n:'',w:'Online · reunião pelo app'}:{id:'__new',ty:'lit',d:TODAY,t:'10h30',n:'Divina Liturgia',w:'Rua Itaquaraci, 278E · Lobato'}):S.ev?EV.filter(function(z){return z.id===S.ev})[0]:null;c.innerHTML=S.prof?profPage():evo?evPage(evo,lvl(M.filter(function(z){return z.id==='cronograma'})[0].abas[0])==='E'):(CUSTOM[a.k]||generic)(a,L);
    attachVideo();
    if(key!==S.last){c.scrollTop=0;S.last=key}
    if(S.fd){S.fd=false;var dp=$('dayp');if(dp)dp.scrollIntoView({block:'nearest'})}
    $('device').classList.toggle('tablet',a.k==='leitura');
    $('device').classList.add('dk');$('device').dataset.th=S.th;if($('tema'))$('tema').value=S.th;
    $('device').classList.toggle('home',a.k==='painel'&&!S.ev&&!S.prof);
    var many=!WIDE&&mods.length>5,main=many?mods.slice(0,4):mods,rest=many?mods.slice(4):[];
    $('bottom').innerHTML=(WIDE?'<div class="side-brand"><img src="'+LOGO+'" alt="" width="40" height="40"><span><b>Missão Ortodoxa</b>da Bahia</span></div>':'')+main.map(function(x){return '<button class="'+(x.id===m.id?'on':'')+'" data-mod="'+x.id+'">'+icon(x.id)+SHORT[x.id]+'</button>'}).join('')+(rest.length?'<button class="'+(rest.some(function(x){return x.id===m.id})?'on':'')+'" data-more="1" aria-expanded="'+S.sheet+'">'+icon('mais')+'Mais</button>':'');
    $('sheet').hidden=!S.sheet;
    $('sheet').innerHTML=S.sheet?'<div class="sheet-in"><b>Mais módulos</b>'+rest.map(function(x){return '<button data-mod="'+x.id+'">'+x.n+'</button>'}).join('')+'<button class="btn sm" data-close="1">Fechar</button></div>':'';
    fit();
  }

  function act(x){
    if(x==='alltemas')S.allTemas=!S.allTemas;
    else if(x.indexOf('play:')===0){var pi=x.split(':')[1];S.play[pi]=!S.play[pi]}
    else if(x.indexOf('mat:')===0){var mp=x.split(':');S.mat=S.mat&&S.mat.k===mp[1]&&S.mat.id===mp[2]?null:{k:mp[1],id:mp[2],i:0}}
    else if(x==='matx')S.mat=null;
    else if(x.indexOf('sl:')===0){if(S.mat)S.mat.i=Math.max(0,(S.mat.i||0)+(+x.slice(3)))}
    else if(x.indexOf('genlink:')===0)S.link[x.split(':')[1]]='on';
    else if(x.indexOf('endlink:')===0)S.link[x.split(':')[1]]='off';
    else if(x.indexOf('mark:')===0){var mi=x.split(':')[1];S.now=nowBahia();if(!S.pres[mi])S.pres[mi]=S.now.slice(11,13)+'h'+S.now.slice(14,16)}
    else if(x==='dvnew'){S.dvo='__new';S.draft=''}
    else if(x==='dvback'){S.dvo=null;S.draft='';S.attach=[];S.refs=[];S.rvf=false;S.note=''}
    else if(x==='dvsendq'){if(S.draft.trim()){var nid='d'+Date.now();S.dv.unshift({id:nid,who:pnome(),me:1,q:S.draft.trim(),st:'wait',vis:'priv',m:[{f:'a',t:S.draft.trim()}]});S.dvo=nid;S.draft=''}}
    else if(x.indexOf('dvsend:')===0){var z1=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(z1&&S.draft.trim()){if(isAdm()){z1.dr={by:S.role,t:S.draft.trim(),att:S.attach.slice(),ref:S.refs.slice(),disc:[],sug:null};z1.st='rev'}else{z1.m.push({f:'a',t:S.draft.trim()});z1.st='wait'}S.draft='';S.attach=[];S.refs=[]}}
    else if(x.indexOf('att:')===0){var ai2=x.split(':')[1],ix=S.attach.indexOf(ai2);if(ix>=0)S.attach.splice(ix,1);else S.attach.push(ai2)}
    else if(x.indexOf('dvopen:')===0){S.mod='catequese';S.aba=3;S.dvt='p';S.dvo=x.split(':')[1];S.draft='';S.attach=[];S.refs=[];S.rvf=false;S.note='';S.sheet=false;S.ev=null;S.prof=false}
    else if(x.indexOf('ref:')===0){var rf_=x.slice(4),ri_=S.refs.indexOf(rf_);if(ri_>=0)S.refs.splice(ri_,1);else S.refs.push(rf_)}
    else if(x.indexOf('dvok:')===0){var q1=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q1&&q1.dr){var d1=q1.dr;q1.m.push({f:'c',by:NM[d1.by],t:d1.t,att:d1.att,ref:d1.ref,rv:NM[S.role]});q1.st='ans';q1.dr=null;S.draft=''}}
    else if(x.indexOf('dvacc:')===0){var q2=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q2&&q2.dr&&q2.dr.sug){var d2=q2.dr;q2.m.push({f:'c',by:NM[d2.by],t:d2.sug.t,att:d2.sug.att,ref:d2.sug.ref,rv:NM[d2.sug.by]});q2.st='ans';q2.dr=null;S.draft=''}}
    else if(x.indexOf('dvrej:')===0){var q3=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q3&&q3.dr){q3.dr.disc.push({by:S.role,t:S.draft.trim()||'Prefiro manter a minha versão.'});q3.dr.sug=null;q3.st='rev';S.draft=''}}
    else if(x.indexOf('dvrev:')===0){var q4=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q4&&q4.dr){S.rvf=true;S.draft=q4.dr.t;S.attach=q4.dr.att.slice();S.refs=q4.dr.ref.slice();S.note=''}}
    else if(x==='dvrevx'){S.rvf=false;S.draft='';S.attach=[];S.refs=[];S.note=''}
    else if(x.indexOf('dvsug:')===0){var q5=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q5&&q5.dr&&S.draft.trim()){q5.dr.sug={by:S.role,t:S.draft.trim(),att:S.attach.slice(),ref:S.refs.slice()};if(S.note.trim())q5.dr.disc.push({by:S.role,t:S.note.trim()});q5.st='chg';S.rvf=false;S.draft='';S.attach=[];S.refs=[];S.note=''}}
    else if(x.indexOf('dvcom:')===0){var q6=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(q6&&q6.dr&&S.draft.trim()){q6.dr.disc.push({by:S.role,t:S.draft.trim()});S.draft=''}}
    else if(x.indexOf('dvpub:')===0){var dq=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0],tl=document.getElementById('dv-tema');dq.vis='ask';if(tl)dq.tema=tl.value}
    else if(x.indexOf('dvres:')===0){var dz=S.dv.filter(function(k){return k.id===x.split(':')[1]})[0];if(dz)dz.st='done'}
    else if(x.indexOf('dvt:')===0){S.dvt=x.split(':')[1];S.dvo=null;S.rvf=false}
    else if(x.indexOf('dvf:')===0){var fv_=x.slice(4);S.dvf=(S.dvf===fv_&&fv_!=='todos')?'todos':fv_}
    else if(x.indexOf('dvallow:')===0)S.dv.filter(function(k){return k.id===x.split(':')[1]})[0].vis='pub';
    else if(x.indexOf('dvdeny:')===0)S.dv.filter(function(k){return k.id===x.split(':')[1]})[0].vis='priv';
    else if(x==='libnew')S.libForm=true;
    else if(x==='libcancel')S.libForm=false;
    else if(x==='libsave')libSave();
    else if(x.indexOf('libdel:')===0){var ld=x.slice(7);S.lib.filter(function(z){return z.id===ld}).forEach(arquivoDel);S.lib=S.lib.filter(function(z){return z.id!==ld})}

    else if(x.indexOf('alt:')===0){var ai=x.split(':')[1];S.alt[ai]=!S.alt[ai]}
    else if(x==='present')S.present=true;
    else if(x==='evback'){S.ev=null;S.editing=false;S.confirmDel=false;S.mat=null}
    else if(x.indexOf('evnew')===0){S.ev='__new';S.evTy=x.split(':')[1]||'lit';S.editing=true}
    else if(x==='evedit')S.editing=true;
    else if(x==='evcancel'){S.editing=false;if(S.ev==='__new')S.ev=null}
    else if(x==='evdelask')S.confirmDel=true;
    else if(x==='evdelno')S.confirmDel=false;
    else if(x==='evdel'){EV=EV.filter(function(z){return z.id!==S.ev});S.ev=null;S.confirmDel=false}
    else if(x==='evsave'){
      var g=function(i){return document.getElementById(i).value.trim()},ty=g('f-ty'),n=g('f-n')||TY[ty],d=g('f-d'),t=g('f-t'),isn=S.ev==='__new',e=isn?{id:'n'+Date.now(),sub:''}:EV.filter(function(z){return z.id===S.ev})[0];
      e.ty=ty;e.n=n;e.d=d||e.d||TODAY;e.t=t||'a definir';e.w=g('f-w');e.ds=g('f-ds');e.o=parseInt(e.t)||12;if(e.t==='após')e.o=12;
      /* Catequese: o mesmo tema no sábado 14h e no domingo 18h. */
      if(ty==='cat'){e.hs=1;e.t='14h';e.o=14;var dd=new Date(e.d+'T12:00:00Z');dd.setUTCDate(dd.getUTCDate()+1);e.d2=dd.toISOString().slice(0,10);if(!e.w)e.w='Online · reunião pelo app'}else{delete e.hs;delete e.d2}
      if(isn)EV.push(e);
      /* Toda Divina Liturgia tem o seu ágape. */
      if(isn&&ty==='lit'&&!EV.some(function(z){return z.ty==='agape'&&z.d===e.d}))EV.push({id:'ag'+e.d.replace(/-/g,'')+Date.now()%1000,d:e.d,o:12,t:'após',ty:'agape',n:'Ágape',sub:'a Divina Liturgia',w:e.w});
      S.ev=e.id;S.editing=false}
    else if(x==='newdem')S.newDem=!S.newDem;
    else if(x==='rdnew'){S.mod='recursos';S.aba=0;S.rdo='__new';S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='rdback'){S.rdo=null;S.rdx=null}
    else if(x.indexOf('rdedit:')===0)S.rdx={id:x.split(':')[1],m:'edit'};
    else if(x.indexOf('rdask:')===0)S.rdx={id:x.split(':')[1],m:'del'};
    else if(x==='rdcancel')S.rdx=null;
    else if(x.indexOf('agopen:')===0){S.mod='agapes';S.aba=0;S.ago=x.split(':')[1];S.itForm=false;S.rdo=null;S.cqo=null;S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='agback'){S.ago=null;S.itForm=false}
    else if(x==='profile'){S.prof=true;S.pfe=false;S.pws=false;S.sheet=false;S.ev=null}

    else if(x==='profback'){S.prof=false;S.pfe=false}
    else if(x.indexOf('th:')===0){S.th=x.split(':')[1];try{localStorage.setItem('missao-tema',S.th)}catch(e){}}
    else if(x==='pfedit')S.pfe=true;
    else if(x==='pfcancel')S.pfe=false;
    else if(x==='catback')S.cato=null;
    else if(x==='pfsave')pfSave();
    else if(x==='pwedit'){S.pws=true;S.msg=null}
    else if(x==='pwcancel'){S.pws=false;S.msg=null}
    else if(x==='pwsave')pwSave();
    else if(x==='sair')sair();
    else if(x.indexOf('etapa:')===0)etapaSave(x.slice(6));
    else if(x.indexOf('amat:')===0){S.mod='admin';S.aba=1;S.amat=x.slice(5);S.amf=((S.mats[S.amat]||{}).fontes||[]).slice();S.ev=null;S.sheet=false;S.prof=false;S.msg=null}
    else if(x==='amatx'){S.amat=null;S.msg=null}
    else if(x.indexOf('amatsave:')===0)amatSave(x.slice(9));
    else if(x.indexOf('amatvdel:')===0)amatVideoDel(x.slice(9));
    else if(x.indexOf('amatf:')===0){var af=x.slice(6);S.amf=S.amf||[];var afi=S.amf.indexOf(af);if(afi>=0)S.amf.splice(afi,1);else S.amf.push(af)}
    else if(x==='credx'){S.cred=null;S.psel=null}
    else if(x==='ncnew'){S.novaConta=true;S.msg=null}
    else if(x==='ncsave')novaConta();
    else if(x.indexOf('ppsenha:')===0)novaSenha(x.slice(8));
    else if(x.indexOf('pprec:')===0)recusar(x.slice(6));
    else if(x==='credit'){S.crEdit=true;S.msg=null}
    else if(x==='crx'){S.crEdit=false;S.msg=null}
    else if(x.indexOf('crupd:')===0){var cu=S.cant.filter(function(z){return z.id===x.slice(6)})[0],cv3=function(i){return document.getElementById(i).value.trim()};if(cu&&cv3('ce-n')){cu.n=cv3('ce-n');cu.mom=cv3('ce-m');cu.txt=document.getElementById('ce-t').value;var np_=Math.max(1,Math.min(S.cant.length,+cv3('ce-o')||1));S.cant.splice(S.cant.indexOf(cu),1);S.cant.splice(np_-1,0,cu);S.cant.forEach(function(z,k){z.ord=k+1});songs();S.cro=String(np_-1);S.crEdit=false}}
    else if(x.indexOf('crdel:')===0){S.cant=S.cant.filter(function(z){return z.id!==x.slice(6)});S.cant.forEach(function(z,k){z.ord=k+1});songs();S.cro=null;S.crEdit=false}
    else if(x.indexOf('crvadd:')===0){var ca=S.cant.filter(function(z){return z.id===x.slice(7)})[0];if(ca){ca.vars.push({id:'v'+Date.now(),t:document.getElementById('cv-t').value.trim()||'Versão '+(ca.vars.length+1),l:document.getElementById('cv-l').value})}}
    else if(x.indexOf('crvdel:')===0){var cp=x.split(':'),cd_=S.cant.filter(function(z){return z.id===cp[1]})[0];if(cd_)cd_.vars=cd_.vars.filter(function(v){return v.id!==cp[2]})}
    else if(x.indexOf('tkdel:')===0){var tkd=x.slice(6);S.tk=S.tk.filter(function(z){return z.id!==tkd})}
    else if(x.indexOf('idel:')===0){var ip=x.split(':');S.itm[ip[1]]=itemsOf(ip[1]).filter(function(z){return z.id!==ip[2]})}
    else if(x==='crback'){S.cro=null}
    else if(x==='crnew')S.cro='__new';
    else if(x.indexOf('crread:')===0){S.song=+x.split(':')[1];S.mod='coro';S.aba=1;S.cro=null}
    else if(x==='crsave'){var cn=document.getElementById('cr-n').value.trim();if(cn){S.cant.push({id:'ct'+Date.now(),n:cn,ord:S.cant.length+1,mom:'',txt:'',vars:[{id:'v1',t:'Versão 1',l:document.getElementById('cr-l').value}]});songs();S.cro=String(S.cant.length-1)}}
    else if(x.indexOf('ffnew:')===0)S.ff={k:x.split(':')[1],id:null};
    else if(x==='ffcancel')S.ff=null;
    else if(x.indexOf('ffsave:')===0){var fk=x.split(':')[1],fv=function(i){return document.getElementById(i).value.trim()},fn=fv('ff-n');if(fn){var arr=fk==='cf'?S.cf:S.pc,rec=S.ff.id?arr.filter(function(z){return z.id===S.ff.id})[0]:null;if(!rec){rec={id:'f'+Date.now(),dm:''};arr.push(rec)}rec.n=fn;rec.v=+fv('ff-v')||0;rec.pr=Math.max(1,Math.min(10,+fv('ff-pr')||5));rec.u=fv('ff-u');S.ff=null}}
    else if(x.indexOf('ffdel:')===0){var dp_=x.split(':');if(dp_[1]==='cf')S.cf=S.cf.filter(function(z){return z.id!==dp_[2]});else S.pc=S.pc.filter(function(z){return z.id!==dp_[2]});S.ff=null}
    else if(x.indexOf('pcdem:')===0){var pi=S.pc.filter(function(z){return z.id===x.split(':')[1]})[0];if(pi){var nid='dm'+Date.now();S.rd.push({id:nid,n:pi.n,who:pnome(),by:S.uid,d:hoje(),s:'analise',rec:false,ap:false,q:[],why:'Item das prioridades de compra',ctx:''});pi.dm=nid}}
    else if(x==='cadnew')S.cad=true;
    else if(x==='cadback')S.cad=false;
    else if(x==='cadsend'){var cv=function(i){return document.getElementById(i).value.trim()};if(cv('cd-nome')){S.pend.push({id:'n'+Date.now(),nome:cv('cd-nome'),email:cv('cd-email'),contato:cv('cd-tel'),local:cv('cd-local'),nasc:cv('cd-nasc'),trad:cv('cd-trad'),status:cv('cd-obj'),dia:cv('cd-dia'),dv:cv('cd-dv')});S.cad=false}}
    else if(x==='ppback')S.psel=null;
    else if(x.indexOf('ppopen:')===0){S.mod='pessoas';S.aba=1;S.psel=x.split(':')[1];S.sheet=false;S.ev=null;S.prof=false}
    else if(x.indexOf('pper:')===0){var pq=x.split(':');if(pq[1].indexOf('cad')===0)S.ppap=pq[2];else perfilSet(pq[1],{papel:pq[2]})}
    else if(x.indexOf('ppoff:')===0)perfilSet(x.slice(6),{ativo:false});
    else if(x.indexOf('ppon:')===0)perfilSet(x.slice(5),{ativo:true});
    else if(x.indexOf('ppok:')===0)liberar(x.slice(5));
    else if(x==='lcback'){var lb=S.lcb||{mod:'liturgico',aba:0,ev:null};S.lcd=null;S.mod=lb.mod;S.aba=lb.aba;S.ev=lb.ev}
    else if(x==='lcmore')S.lcn=(S.lcn||14)+30;
    else if(x==='tknew')S.tkForm=true;
    else if(x==='tkcancel')S.tkForm=false;
    else if(x==='tksave'){var tt_=document.getElementById('tk-t').value.trim(),to_=document.getElementById('tk-to').value;if(tt_){var tko={id:'t'+Date.now(),t:tt_,to:to_,pz:document.getElementById('tk-pz').value,done:false};if(to_.indexOf('u:')===0){tko.uid=to_.slice(2);tko.to=''}S.tk.push(tko);S.tkForm=false}}
    else if(x.indexOf('tkdone:')===0){var tid=x.split(':')[1];S.tk.forEach(function(z){if(z.id===tid){z.done=true;z.por=pnome()}})}
    else if(x.indexOf('itake:')===0){var ii=x.split(':')[1];itemsOf(S.ago).forEach(function(z){if(z.id===ii&&!z.r){z.r=pnome();z.rb=S.uid}})}
    else if(x.indexOf('idrop:')===0){var id2=x.split(':')[1];itemsOf(S.ago).forEach(function(z){if(z.id===id2&&z.rb===S.uid){z.r='';z.rb=''}})}
    else if(x.indexOf('cust:')===0)S.cust=x.split(':')[1];
    else if(x==='inew'){S.itForm=true;S.itCx=false;S.itName=''}
    else if(x==='icancel')S.itForm=false;
    else if(x==='itcx')S.itCx=!S.itCx;
    else if(x.indexOf('isave:')===0){var inm=document.getElementById('i-n').value.trim();if(inm){itemsOf(x.split(':')[1]).push({id:'i'+Date.now(),n:inm,r:'',cx:S.itCx?1:0});if(S.itCx)S.pl.push({id:'pl'+Date.now(),n:'ágape: '+inm,d:TODAY});S.itForm=false}}
    else if(x==='rdtrash'){S.rdo='__trash';S.rdx=null}
    else if(x.indexOf('rdrest:')===0){var ri_=x.split(':')[1],tz=S.trash.filter(function(z){return z.id===ri_})[0];if(tz){delete tz.del;S.rd.push(tz);S.trash=S.trash.filter(function(z){return z!==tz})}}
    else if(x.indexOf('rdsave:')===0){var ez=dget(x.split(':')[1]),en=document.getElementById('re-n').value.trim();if(en){ez.n=en;ez.why=document.getElementById('re-w').value.trim();ez.ctx=document.getElementById('re-c').value.trim();S.rdx=null}}
    else if(x.indexOf('rddel:')===0){var di=x.split(':')[1],dz0=dget(di);if(dz0){dz0.del=TODAY;S.trash.push(dz0)}S.rd=S.rd.filter(function(z){return z.id!==di});S.rdo=null;S.rdx=null;S.cqo=null}
    else if(x.indexOf('rdopen:')===0){S.mod='recursos';S.aba=0;S.rdo=x.split(':')[1];S.rdx=null;S.cqo=null;S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='rdsend'){var rn_=document.getElementById('rf-n').value.trim();if(rn_){S.rd.push({id:'dm'+Date.now(),n:rn_,who:pnome(),by:S.uid,d:hoje(),s:'analise',rec:false,ap:false,q:[],why:document.getElementById('rf-w').value.trim(),ctx:document.getElementById('rf-c').value.trim()});S.rdo=null}}
    else if(x.indexOf('donetask:')===0){var dtk=x.slice(9);S.pl=S.pl.filter(function(z){return z.id!==dtk})}
    else if(x.indexOf('rok:')===0)dget(x.split(':')[1]).s='orc';
    else if(x.indexOf('rno:')===0)dget(x.split(':')[1]).s='neg';
    else if(x.indexOf('bless:')===0)dget(x.split(':')[1]).s='pix';
    else if(x.indexOf('pixsend:')===0){var xz=dget(x.split(':')[1]),xv=document.getElementById('rd-pix').value.trim();if(xv){xz.pix=xv;xz.s='pagar'}}
    else if(x.indexOf('notasend:')===0){var nz=dget(x.split(':')[1]),nv=document.getElementById('rd-nota').value.trim();if(nv)nz.nota=nv}
    else if(x.indexOf('deny:')===0)dget(x.split(':')[1]).s='bneg';
    else if(x.indexOf('pay:')===0){var pz_=dget(x.split(':')[1]);pz_.s='caminho';pz_.pago=TODAY;S.pl.push({id:'pl'+Date.now(),n:pz_.n,d:TODAY,dm:pz_.id})}
    else if(x.indexOf('recv:')===0){var rz_=dget(x.split(':')[1]);rz_.s='fim';rz_.recebido=TODAY}
    else if(x.indexOf('appeal:')===0)dget(x.split(':')[1]).ap=true;
    else if(x.indexOf('qacc:')===0)dget(x.split(':')[1]).s='cot';
    else if(x.indexOf('qdec:')===0)dget(x.split(':')[1]).rec=true;
    else if(x==='qnew')S.qform=true;
    else if(x==='qcancel')S.qform=false;
    else if(x==='cqback'){S.cqo=null;S.qform=false}
    else if(x.indexOf('cqopen:')===0){S.mod='recursos';S.aba=1;S.cqo=x.split(':')[1];S.qform=false;S.rdo=null;S.sheet=false;S.ev=null;S.dvo=null}
    else if(x.indexOf('qsave:')===0){var qz=dget(x.split(':')[1]),gv=function(i){return document.getElementById(i).value.trim()},qe=gv('q-emp'),qp=gv('q-pr');if(qe&&qp){qz.q.push({id:'q'+Date.now(),emp:qe,site:gv('q-site'),ig:gv('q-ig'),tel:gv('q-tel'),pr:qp,ds:gv('q-ds'),pz:gv('q-pz'),r:''});S.qform=false}}
    else if(x.indexOf('qdone:')===0){var dz=dget(x.split(':')[1]);if(dz.q.length)dz.s='aval'}
    else if(x.indexOf('qok:')===0){var pq=x.split(':'),oz=dget(pq[1]);oz.q.forEach(function(y){y.r=y.id===pq[2]?'ok':'no'});oz.s='bencao';S.cqo=null}
    else if(x.indexOf('qno:')===0){var nq=x.split(':'),nz=dget(nq[1]);nz.q.forEach(function(y){if(y.id===nq[2])y.r='no'});if(nz.q.every(function(y){return y.r==='no'})){nz.s='cot'}}
  }

  /* Copiar e compartilhar (links de reunião e fontes). */
  function flash(b,t){var o=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=o},1600)}
  function copyTxt(t,b){
    function fb(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(x){}ta.remove()}
    try{if(navigator.clipboard)navigator.clipboard.writeText(t).catch(fb);else fb()}catch(x){fb()}
    if(b)flash(b,'Copiado');
  }
  function shareF(id,b){
    var l=S.lib.filter(function(z){return z.id===id})[0];if(!l||!l.u)return;var u=new URL(l.u,location.href).href;
    if(navigator.share){navigator.share({title:l.t,text:l.t,url:u}).catch(function(){})}else copyTxt(u,b);
  }
  /* Slides e resumo: sem copiar, sem menu de salvar, sem arrastar. */
  ['copy','cut','contextmenu','dragstart'].forEach(function(ev){document.addEventListener(ev,function(e){if(e.target.closest&&e.target.closest('[data-prot]'))e.preventDefault()})});

  document.addEventListener('click',function(e){
    var ta0=document.getElementById('f-msg');if(ta0)S.draft=ta0.value;var ni0=document.getElementById('i-n');if(ni0)S.itName=ni0.value;var nt0=document.getElementById('dv-note');if(nt0)S.note=nt0.value;
    var bm=e.target.closest('[data-meet]');if(bm){try{window.open(bm.dataset.meet,'_blank','noopener')}catch(x){}return}
    var bc=e.target.closest('[data-copy]');if(bc){copyTxt(bc.dataset.copy,bc);return}
    var bs=e.target.closest('[data-share]');if(bs){shareF(bs.dataset.share,bs);return}
    var cl_=e.target.closest('[data-lc]');if(cl_){S.lcb={mod:S.mod,aba:S.aba,ev:S.ev};S.lcd=cl_.dataset.lc;S.mod='liturgico';S.aba=0;S.ev=null;S.sheet=false;S.prof=false;S.lcn=14;render();return}
    var ce=e.target.closest('[data-ev]'),rb=e.target.closest('button[data-rsvp]');if(ce&&!rb){S.ev=ce.dataset.ev;S.fd=false;S.mat=null;render();return}
    var cco=e.target.closest('[data-co]');if(cco){S.cro=cco.dataset.co;render();return}
    var cff=e.target.closest('[data-ff]');if(cff){var pf_=cff.dataset.ff.split(':');S.ff={k:pf_[0],id:pf_[1]};render();return}
    var cpp=e.target.closest('[data-pp]');if(cpp){S.psel=cpp.dataset.pp;render();return}
    var cc=e.target.closest('[data-cat]');if(cc){S.cato=cc.dataset.cat;render();return}
    var cg=e.target.closest('[data-ag]');if(cg){S.mod='agapes';S.aba=0;S.ago=cg.dataset.ag;S.itForm=false;S.sheet=false;render();return}
    var cq=e.target.closest('[data-cq]');if(cq){S.mod='recursos';S.aba=1;S.cqo=cq.dataset.cq;S.qform=false;S.rdo=null;S.sheet=false;render();return}
    var cr=e.target.closest('[data-rd]');if(cr){S.mod='recursos';S.aba=0;S.rdo=cr.dataset.rd;S.rdx=null;S.sheet=false;render();return}
    var cd=e.target.closest('[data-dv]');if(cd){S.dvo=cd.dataset.dv;S.draft='';S.attach=[];S.refs=[];S.rvf=false;S.note='';render();return}
    var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    /* Botões de escolha dentro de formulários: o que já foi digitado continua no lugar. */
    var keep=null;if(b.classList.contains('fc')&&b.closest('.fm,#content')){keep={};document.querySelectorAll('#content input[id],#content textarea[id],#content select[id]').forEach(function(el){if(el.type!=='file'&&el.type!=='password')keep[el.id]=el.value})}
    if(d.ics!==undefined){baixarIcs(d.ics);return}
    if(d.print!==undefined){imprimir(d.print);return}
    S.msg=null;
    if(d.mod){S.crEdit=false;S.amat=null;S.cred=null;S.novaConta=false;S.pws=false;S.cro=null;S.lcd=null;S.ff=null;S.psel=null;S.cad=false;S.prof=false;S.pfe=false;S.cato=null;S.ago=null;S.tkForm=false;S.itForm=false;S.rdo=null;S.cqo=null;S.qform=false;S.dvo=null;S.libForm=false;S.ev=null;S.editing=false;S.confirmDel=false;S.mat=null;S.mod=d.mod;S.aba=-1;S.sheet=false}
    else if(d.go){S.cro=null;S.lcd=null;S.ff=null;S.psel=null;S.cad=false;S.prof=false;S.pfe=false;S.cato=null;S.ago=null;S.tkForm=false;S.itForm=false;S.rdo=null;S.cqo=null;S.dvo=null;S.ev=null;S.mat=null;var g=d.go.split(':');S.mod=g[0];S.aba=+g[1];S.sheet=false}
    else if(d.view){S.view=d.view}
    else if(d.allpast){S.allPast=!S.allPast}
    else if(d.filter){S.filter=(S.filter===d.filter&&d.filter!=='todos')?'todos':d.filter}
    else if(d.cal){var mm=S.cm.m+(+d.cal),yy=S.cm.y;if(mm<0){mm=11;yy--}if(mm>11){mm=0;yy++}S.cm={y:yy,m:mm}}
    else if(d.day&&d.day===S.sel){S.sel=null;S.fd=false}
    else if(d.day){S.fd=true;S.sel=d.day;S.cm={y:+d.day.slice(0,4),m:+d.day.slice(5,7)-1}}
    else if(d.aba){S.aba=+d.aba;S.cro=null;S.lcd=null;S.ff=null;S.psel=null;S.cad=false;S.cato=null;S.ago=null;S.tkForm=false;S.itForm=false;S.rdo=null;S.cqo=null;S.qform=false;S.dvo=null;S.libForm=false}
    else if(d.more){S.sheet=!S.sheet}
    else if(d.close){S.sheet=false}
    else if(d.rsvp){var p=d.rsvp.split(':');if(S.rsvp[p[0]]===p[1])delete S.rsvp[p[0]];else S.rsvp[p[0]]=p[1]}
    else if(d.take){S.itens[d.take]='você'}
    else if(d.song){S.song=(S.song+(+d.song)+SONGS.length)%SONGS.length}
    else if(d.size){S.size=Math.max(18,Math.min(40,S.size+(+d.size)))}
    else if(d.act){act(d.act)}
    else return;
    render();
    if(keep)Object.keys(keep).forEach(function(k){var el=document.getElementById(k);if(el&&el.type!=='file')el.value=keep[k]});
    sync();
  });
  document.addEventListener('input',function(e){if(e.target.id==='co-q'){S.coq=e.target.value;var pos=e.target.selectionStart;render();var el=document.getElementById('co-q');if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(x){}}}});
  document.addEventListener('change',function(e){
    if(e.target.id==='pf-photo'&&e.target.files&&e.target.files[0])fotoSave(e.target.files[0]);
    var up=e.target.dataset&&e.target.dataset.up;if(up&&e.target.files&&e.target.files[0])cantoArquivo(up,e.target.files[0]);
    if(e.target.id==='am-v'&&e.target.files&&e.target.files[0])videoSave(S.amat,e.target.files[0]);

  });



  /* ---------------------------------------------------------------------------
     Dados: conta, leitura do banco, gravação das mudanças e atualização ao vivo.
     --------------------------------------------------------------------------- */
  var CFG=window.__CFG||{};
  var sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'missao-sessao'}});
  var AGENDA_URL=CFG.url+'/functions/v1/agenda';
  var AUTH='carregando';/* carregando | fora | cadastro | enviado | espera | ok */
  var FORA={msg:null,busy:false};
  var SNAP={},SYNCING=0,RELOAD=false,PEND_EV=null;

  function pnome(){return ((S.me&&S.me.nome)||'').split(' ')[0]}
  function songs(){
    S.cant.sort(function(p,q){return (p.ord||0)-(q.ord||0)});
    SONGS.length=0;TEXT={};MOM={};
    S.cant.forEach(function(c){SONGS.push(c.n);if(c.txt)TEXT[c.n]=esc(c.txt).replace(/\n/g,'<br>');if(c.mom)MOM[c.n]=c.mom});
  }
  function toast(t,ok){
    var el=$('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}
    el.textContent=t;el.className=ok?'ok':'';el.hidden=false;clearTimeout(el._t);el._t=setTimeout(function(){el.hidden=true},4200);
  }
  function erro(e){var m=(e&&(e.message||e.error_description))||String(e||'');
    if(/Invalid login credentials/i.test(m))return 'E-mail ou senha incorretos.';
    if(/row-level security|permission denied|não permitida/i.test(m))return 'Você não tem permissão para esta ação.';
    if(/Failed to fetch|NetworkError|network/i.test(m))return 'Sem conexão com o servidor. Tente de novo.';
    if(/least 6|at least|weak/i.test(m))return 'A senha é muito curta.';
    return m||'Algo deu errado.';
  }
  function busy(on){document.body.classList.toggle('busy',!!on)}

  /* Leitura ----------------------------------------------------------------- */
  function todos(){
    var out=[];
    function page(i){return sb.from('registros').select('colecao,id,dono,dados').order('colecao').order('id').range(i,i+999).then(function(r){if(r.error)throw r.error;out=out.concat(r.data);return r.data.length===1000?page(i+1000):out})}
    return page(0);
  }
  var GEN=0;
  function load(){
    if(SYNCING){RELOAD=true;return Promise.resolve()}
    var uid=S.uid,gen=GEN;
    return Promise.all([
      sb.from('perfis').select('*').order('nome'),
      todos(),
      admin()?sb.from('cadastros').select('*').order('criado_em',{ascending:false}):Promise.resolve({data:[]}),
      sb.rpc('equipe')
    ]).then(function(rs){
      if(rs[0].error)throw rs[0].error;
      /* Uma gravação começou enquanto esta leitura estava a caminho: os dados lidos já estão velhos. */
      if(gen!==GEN||SYNCING)return load();
      S.perfis=rs[0].data||[];
      S.me=S.perfis.filter(function(p){return p.id===uid})[0]||null;
      if(!S.me||!S.me.ativo){AUTH='espera';return}
      var mudouPapel=S.role!==S.me.papel;S.role=S.me.papel;
      if(mudouPapel&&admin()&&!rs[2].data.length)return load();
      S.cats=S.perfis.filter(function(p){return p.ativo&&isCat(p.papel)});
      S.cads=(rs[2]&&rs[2].data)||[];
      S.eq=(rs[3]&&rs[3].data)||{};
      ['padre','gabriel','dionisio'].forEach(function(k){if(S.eq[k])NM[k]=S.eq[k]});
      AG.nomes.s=NM.gabriel;AG.nomes.d=NM.dionisio;
      aplicar(rs[1]);
      AUTH='ok';
    });
  }
  function aplicar(rows){
    EV=[];S.dv=[];S.rd=[];S.trash=[];S.tk=[];S.pl=[];S.itm={};S.lib=[];S.cf=[];S.pc=[];S.cant=[];S.rsv=[];S.prs=[];S.rsvp={};S.pres={};S.link={};S.mats={};
    var priv={};
    rows.forEach(function(r){var d=r.dados||{};
      switch(r.colecao){
        case 'evento':EV.push(d);break;
        case 'duvida':d.me=r.dono===S.uid?1:0;S.dv.push(d);break;
        case 'demanda':(d.del?S.trash:S.rd).push(d);break;
        case 'demanda_priv':priv[r.id]=d;break;
        case 'tarefa':S.tk.push(d);break;
        case 'planilha':S.pl.push(d);break;
        case 'agape_item':(S.itm[d.ag]=S.itm[d.ag]||[]).push(d);break;
        case 'biblioteca':S.lib.push(d);break;
        case 'custo':S.cf.push(d);break;
        case 'prioridade':S.pc.push(d);break;
        case 'canto':S.cant.push(d);break;
        case 'config':if(r.id==='custeio')S.cust=d.v||'misto';break;
        case 'rsvp':S.rsv.push(d);if(d.u===S.uid)S.rsvp[d.ev]=d.r;break;
        case 'presenca':S.prs.push(d);if(d.u===S.uid)S.pres[d.ev]=d.h;break;
        case 'aula_link':S.link[r.id]=d.on;break;
        case 'aula_material':S.mats[r.id]=d;break;
      }});
    S.rd.concat(S.trash).forEach(function(z){var p=priv[z.id];if(p){if(p.pix)z.pix=p.pix;if(p.nota)z.nota=p.nota}});
    S.dv.sort(function(p,q){return p.id<q.id?1:-1});
    S.rd.sort(function(p,q){return p.id<q.id?-1:1});
    Object.keys(S.itm).forEach(function(k){S.itm[k].sort(function(p,q){return (q.fx||0)-(p.fx||0)||(p.id<q.id?-1:1)})});
    S.lib.sort(function(p,q){return p.id<q.id?-1:1});
    songs();
    SNAP=serial(colecoes());
  }

  /* Gravação: compara o estado com a última leitura e grava só o que mudou. -- */
  function sem(o,ks){var c={};Object.keys(o).forEach(function(k){if(ks.indexOf(k)<0)c[k]=o[k]});return c}
  function colecoes(){
    var o={evento:{},duvida:{},demanda:{},demanda_priv:{},tarefa:{},planilha:{},agape_item:{},biblioteca:{},custo:{},prioridade:{},canto:{},config:{},rsvp:{},presenca:{},aula_link:{},aula_material:{}};
    EV.forEach(function(e){o.evento[e.id]=e});
    S.dv.forEach(function(z){o.duvida[z.id]=sem(z,['me'])});
    S.rd.concat(S.trash).forEach(function(z){o.demanda[z.id]=sem(z,['pix','nota']);if(z.pix||z.nota)o.demanda_priv[z.id]={pix:z.pix||'',nota:z.nota||''}});
    S.tk.forEach(function(z){o.tarefa[z.id]=z});
    S.pl.forEach(function(z){o.planilha[z.id]=z});
    Object.keys(S.itm).forEach(function(ag){S.itm[ag].forEach(function(z){z.ag=ag;o.agape_item[z.id]=z})});
    S.lib.forEach(function(z){o.biblioteca[z.id]=z});
    S.cf.forEach(function(z){o.custo[z.id]=z});
    S.pc.forEach(function(z){o.prioridade[z.id]=z});
    S.cant.forEach(function(z){o.canto[z.id]=z});
    o.config.custeio={v:S.cust};
    if(S.uid&&S.me){
      Object.keys(S.rsvp).forEach(function(ev){o.rsvp[ev+':'+S.uid]={ev:ev,r:S.rsvp[ev],u:S.uid,nome:S.me.nome}});
      Object.keys(S.pres).forEach(function(ev){o.presenca[ev+':'+S.uid]={ev:ev,h:S.pres[ev],u:S.uid,nome:S.me.nome,dia:S.alt[ev]?(myDay()==='s'?'d':'s'):myDay()}});
    }
    Object.keys(S.link).forEach(function(ev){o.aula_link[ev]={on:S.link[ev]}});
    Object.keys(S.mats).forEach(function(ev){o.aula_material[ev]=S.mats[ev]});
    return o;
  }
  function serial(c){var s={};Object.keys(c).forEach(function(k){s[k]={};Object.keys(c[k]).forEach(function(id){s[k][id]=JSON.stringify(c[k][id])})});return s}
  /* Quem não pode gravar numa coleção não tem o que comparar nela. */
  function gravo(c){
    var p=S.role,g=admin();
    if(['evento','biblioteca','canto','aula_link','aula_material','custo','prioridade','planilha','config'].indexOf(c)>=0)return g;
    return true;
  }
  function sync(){
    if(AUTH!=='ok'||!S.uid)return Promise.resolve();
    var cur=serial(colecoes()),ops=[];
    Object.keys(cur).forEach(function(c){if(!gravo(c))return;var a=SNAP[c]||{},b=cur[c];
      Object.keys(b).forEach(function(id){if(a[id]!==b[id])ops.push({c:c,id:id,d:JSON.parse(b[id]),novo:!(id in a)})});
      Object.keys(a).forEach(function(id){if(!(id in b))ops.push({c:c,id:id,del:true})});
    });
    if(!ops.length)return Promise.resolve();
    SNAP=cur;SYNCING++;GEN++;

    /* demanda antes de demanda_priv: os dados de pagamento só entram numa demanda que já existe */
    var first=ops.filter(function(o){return o.c!=='demanda_priv'}),second=ops.filter(function(o){return o.c==='demanda_priv'});
    function run(o){
      var t=sb.from('registros');
      if(o.del)return t.delete().eq('colecao',o.c).eq('id',o.id);
      if(o.novo)return t.insert({colecao:o.c,id:o.id,dados:o.d}).then(function(r){if(r.error&&r.error.code==='23505')return t.update({dados:o.d}).eq('colecao',o.c).eq('id',o.id);return r});
      return t.update({dados:o.d}).eq('colecao',o.c).eq('id',o.id);
    }
    function all(list){return Promise.all(list.map(function(o){return run(o).then(function(r){if(r&&r.error)throw r.error})}))}
    return all(first).then(function(){return all(second)}).then(function(){
      SYNCING--;if(RELOAD&&!SYNCING){RELOAD=false;return recarregar()}
    }).catch(function(e){SYNCING--;toast('Não foi possível salvar: '+erro(e));RELOAD=false;return recarregar(true)});
  }
  function editando(){var a=document.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='file'||document.querySelector('#content .fm')}
  var RT=null,PEND_RENDER=false;
  function recarregar(forca){return load().then(function(){if(forca||!editando())render();else PEND_RENDER=true}).catch(function(e){toast(erro(e))})}
  function aoVivo(){
    if(RT)sb.removeChannel(RT);
    var t=null;function q(){clearTimeout(t);t=setTimeout(function(){recarregar()},500)}
    RT=sb.channel('missao').on('postgres_changes',{event:'*',schema:'public',table:'registros'},q).on('postgres_changes',{event:'*',schema:'public',table:'perfis'},q).on('postgres_changes',{event:'*',schema:'public',table:'cadastros'},q).subscribe();
  }
  document.addEventListener('focusout',function(){setTimeout(function(){if(PEND_RENDER&&!editando()){PEND_RENDER=false;render()}},50)});
  /* O relógio anda: botões da reunião e "hoje" acompanham a hora de Salvador. */
  setInterval(function(){var n=nowBahia();if(n===S.now)return;S.now=n;if(TODAY!==n.slice(0,10))TODAY=n.slice(0,10);if(AUTH==='ok'&&!editando())render()},30000);

  /* Conta --------------------------------------------------------------------- */
  function entrar(){
    var e=($('lg-e')||{}).value,s=($('lg-s')||{}).value;
    if(!e||!s){FORA.msg={t:'Informe o e-mail e a senha.'};return renderFora()}
    FORA.busy=true;FORA.msg=null;renderFora();
    sb.auth.signInWithPassword({email:e.trim().toLowerCase(),password:s}).then(function(r){
      FORA.busy=false;if(r.error){FORA.msg={t:erro(r.error)};return renderFora()}
      iniciar(r.data.session);
    });
  }
  function sair(){sb.auth.signOut().then(function(){location.hash='';location.reload()})}
  function iniciar(sess){
    if(!sess){AUTH=/^#cadastro/.test(location.hash)?'cadastro':'fora';return renderFora()}
    S.uid=sess.user.id;S.email=sess.user.email;
    return load().then(function(){
      if(AUTH!=='ok')return renderFora();
      try{var th=localStorage.getItem('missao-tema');if(th)S.th=th}catch(x){}
      var m=/^#p\/(.+)$/.exec(location.hash)||(PEND_EV?[0,PEND_EV]:null);
      if(m&&EV.some(function(z){return z.id===m[1]})){S.mod='catequese';S.aba=1;S.ev=m[1]}
      if(/^#(p\/|cadastro)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
      render();sync();aoVivo();
    }).catch(function(e){AUTH='fora';FORA.msg={t:erro(e)};renderFora()});
  }
  function cadEnviar(){
    var v=function(i){var el=$(i);return el?el.value.trim():''};
    if(v('cd-nome').length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('cd-email'))){FORA.msg={t:'Preencha o nome completo e um e-mail válido.'};return renderFora()}
    var dados={nome:v('cd-nome'),email:v('cd-email').toLowerCase(),nasc:v('cd-nasc')||null,contato:v('cd-tel'),local:v('cd-local'),trad:v('cd-trad'),status:v('cd-obj'),dia:v('cd-dia')||'s',dv:v('cd-dv')};
    FORA.busy=true;FORA.msg=null;renderFora();
    sb.from('cadastros').insert(dados).then(function(r){

      FORA.busy=false;if(r.error){FORA.msg={t:erro(r.error)};return renderFora()}
      AUTH='enviado';renderFora();
    });
  }
  function renderFora(){
    var d=$('device');d.classList.add('fora');d.classList.add('dk');d.dataset.th=S.th;
    $('tabs').hidden=true;$('bottom').innerHTML='';$('sheet').hidden=true;$('apptitle').textContent='';$('who').innerHTML='';
    var top='<div class="fora-top"><img src="'+LOGO+'" alt="Brasão da Missão Ortodoxa da Bahia" width="88" height="88"><h1>Missão Ortodoxa da Bahia</h1></div>',msg=FORA.msg?'<div class="hint err" role="alert">'+esc(FORA.msg.t)+'</div>':'',dis=FORA.busy?' disabled':'',h;
    if(AUTH==='carregando')h=top+'<div class="hint">Carregando…</div>';
    else if(AUTH==='cadastro'){
      h=top+'<p class="fora-sub">Quero participar</p><form class="kt fm" id="cad-form" autocomplete="on"><b>Cadastro</b><span class="k-lbl">Nome completo</span><input id="cd-nome" type="text" autocomplete="name" required><span class="k-lbl">E-mail</span><input id="cd-email" type="email" autocomplete="email" required><span class="k-lbl">Data de nascimento</span><input id="cd-nasc" type="date" max="'+TODAY+'"><span class="k-lbl">Telefone (WhatsApp)</span><input id="cd-tel" type="tel" autocomplete="tel"><span class="k-lbl">Cidade</span><input id="cd-local" type="text" placeholder="Salvador, BA"><span class="k-lbl">Tradição prévia</span><select id="cd-trad">'+PTR.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select><span class="k-lbl">Objetivo</span><select id="cd-obj">'+PST.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select><span class="k-lbl">Dia da catequese</span><select id="cd-dia"><option value="s">Sábado 14h</option><option value="d">Domingo 18h</option></select><span class="k-lbl">Dúvidas</span><textarea id="cd-dv" placeholder="Opcional. O catequista responde dentro do sistema."></textarea></form>'+msg+'<button class="btn primary wide" type="button" data-act="cadenviar"'+dis+'>'+(FORA.busy?'Enviando…':'Enviar cadastro')+'</button><button class="link" type="button" data-act="foralogin">Já tenho acesso · entrar</button>';
    }else if(AUTH==='enviado')h=top+'<div class="kt"><span class="k-lbl">Cadastro enviado</span><b>Obrigado!</b><span class="ev-sub">Gabriel vai revisar o seu cadastro e liberar o acesso. Você recebe o e-mail de entrada e uma senha provisória pelo contato que informou.</span></div><button class="link" type="button" data-act="foralogin">Ir para a entrada</button>';
    else if(AUTH==='espera')h=top+'<div class="kt"><span class="k-lbl">Acesso</span><b>Seu acesso não está ativo</b><span class="ev-sub">Fale com o Gabriel para liberar ou reativar a sua conta.</span></div><button class="btn wide" type="button" data-act="sair">Sair</button>';
    else h=top+'<p class="fora-sub">Sistema da missão</p><form class="kt fm" id="lg-form"><b>Entrar</b><span class="k-lbl">E-mail</span><input id="lg-e" type="email" autocomplete="username" inputmode="email" required><span class="k-lbl">Senha</span><input id="lg-s" type="password" autocomplete="current-password" required></form>'+msg+'<button class="btn primary wide" type="button" data-act="entrar"'+dis+'>'+(FORA.busy?'Entrando…':'Entrar')+'</button><div class="row2 fora-links"><button class="link" type="button" data-act="esqueci">Esqueci a senha</button><button class="link" type="button" data-act="foracad">Quero participar</button></div>';
    /* O que já foi digitado continua no lugar quando a tela é redesenhada (exceto a senha). */
    var c=$('content'),keep={};c.querySelectorAll('input[id],select[id],textarea[id]').forEach(function(el){if(el.type!=='password')keep[el.id]=el.value});
    c.innerHTML=h;Object.keys(keep).forEach(function(k){var el=$(k);if(el&&keep[k])el.value=keep[k]});
  }
  document.addEventListener('keydown',function(e){if(e.key==='Enter'&&AUTH==='fora'&&(e.target.id==='lg-e'||e.target.id==='lg-s')){e.preventDefault();entrar()}});
  document.addEventListener('click',function(e){
    if(AUTH==='ok')return;var b=e.target.closest('button[data-act]');if(!b)return;var a=b.dataset.act;e.stopImmediatePropagation();
    if(a==='entrar')entrar();
    else if(a==='esqueci'){FORA.msg={t:'Peça ao Gabriel para gerar uma nova senha em Pessoas e perfis. Ele envia a senha provisória para você.'};renderFora()}
    else if(a==='foracad'){AUTH='cadastro';FORA.msg=null;location.hash='cadastro';renderFora()}
    else if(a==='foralogin'){AUTH='fora';FORA.msg=null;history.replaceState(null,'',location.pathname);renderFora()}
    else if(a==='cadenviar')cadEnviar();
    else if(a==='sair')sair();
  },true);

  /* Perfil -------------------------------------------------------------------- */
  function pfSave(){
    var g=function(i){var el=$(i);return el?el.value.trim():''},o=S.me,em=g('pf-email').toLowerCase();
    if(!g('pf-nome')){S.msg={t:'Informe o nome.'};return}
    var p={nome:g('pf-nome'),contato:g('pf-contato'),local:g('pf-local')};
    if(isCat(S.role)){p.nasc=g('pf-nasc')||null;p.status=g('pf-status');p.trad=g('pf-trad');p.atrib=g('pf-atrib')}
    busy(1);
    (em&&em!==String(S.email).toLowerCase()?sb.rpc('trocar_email',{p_email:em}).then(function(r){if(r.error)throw r.error;S.email=em}):Promise.resolve())
    .then(function(){return sb.from('perfis').update(p).eq('id',S.uid)}).then(function(r){if(r.error)throw r.error;Object.assign(o,p);S.pfe=false;S.msg={t:'Perfil salvo.',ok:1}})
    .catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);render()});
  }
  function pwSave(){
    var a=($('pw-1')||{}).value||'',b=($('pw-2')||{}).value||'';
    if(a.length<8){S.msg={t:'A senha precisa ter pelo menos 8 caracteres.'};return}
    if(a!==b){S.msg={t:'As senhas não são iguais.'};return}
    busy(1);sb.auth.updateUser({password:a}).then(function(r){if(r.error)throw r.error;S.pws=false;S.msg={t:'Senha alterada.',ok:1}}).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);render()});
  }
  function ext(f){var m=/\.([a-z0-9]{1,5})$/i.exec(f.name||'');return m?m[1].toLowerCase():'bin'}
  function nomeArq(f){return Date.now()+'-'+String(f.name||'arquivo').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9.]+/g,'-').slice(-60)}
  function enviar(bucket,path,f){if(f.size>50*1024*1024)return Promise.reject(new Error('O arquivo passa de 50 MB.'));return sb.storage.from(bucket).upload(path,f,{contentType:f.type||undefined,upsert:false}).then(function(r){if(r.error)throw r.error;return path})}
  function publico(bucket,path){return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl}
  /* Material removido da biblioteca: o arquivo enviado também sai do armazenamento. */
  function arquivoDel(l){var m=/\/object\/public\/fontes\/(.+)$/.exec(l.u||'');if(m)sb.storage.from('fontes').remove([decodeURIComponent(m[1])])}

  function fotoSave(f){
    if(f.size>5*1024*1024){toast('A foto passa de 5 MB.');return}
    busy(1);enviar('fotos',S.uid+'/'+Date.now()+'.'+ext(f),f).then(function(p){var u=publico('fotos',p);return sb.from('perfis').update({foto:u}).eq('id',S.uid).then(function(r){if(r.error)throw r.error;S.me.foto=u})})
      .catch(function(e){toast(erro(e))}).then(function(){busy(0);render()});
  }

  /* Pessoas e contas -------------------------------------------------------- */
  function credCard(c){
    var url=location.href.split('#')[0],txt='Olá, '+c.nome.split(' ')[0]+'! Seu acesso ao sistema da Missão Ortodoxa da Bahia está liberado.\n\nEntre em: '+url+'\nE-mail: '+c.email+'\nSenha provisória: '+c.senha+'\n\nDepois de entrar, troque a senha no seu perfil.',tel=String(c.tel||'').replace(/\D/g,'');
    if(tel&&tel.length<=11)tel='55'+tel;
    return '<div class="kc k1"><span class="k-tag">Acesso pronto</span><div class="k-t">'+esc(c.nome)+'</div><div class="k-line">Envie estes dados para a pessoa. A senha não aparece de novo.</div></div><div class="kt" data-prot="0"><span class="k-lbl">Dados de entrada</span>'+qrow('E-mail',esc(c.email))+qrow('Senha provisória','<span class="lnk">'+esc(c.senha)+'</span>')+'<div class="row2"><button class="btn sm" type="button" data-copy="'+esc(txt)+'">Copiar mensagem</button><a class="btn sm primary" href="https://wa.me/'+tel+'?text='+encodeURIComponent(txt)+'" target="_blank" rel="noopener">Enviar pelo WhatsApp</a></div></div><button class="btn wide" type="button" data-act="credx">Concluir</button>';
  }
  function rpc(nome,args,ok){busy(1);S.msg=null;return sb.rpc(nome,args).then(function(r){if(r.error)throw r.error;return ok(r.data)}).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);return load()}).then(function(){render()}).catch(function(e){toast(erro(e))})}
  function liberar(id){var c=S.cads.filter(function(z){return 'cad'+z.id===id})[0];if(!c)return;var p=S.ppap||(c.dia?'catec':'membro');
    rpc('liberar_cadastro',{p_cadastro:c.id,p_papel:p},function(d){S.cred={nome:d.nome,email:d.email,senha:d.senha,tel:c.contato};S.ppap=null;S.psel=null})}
  function novaConta(){var v=function(i){return ($(i)||{}).value||''};if(!v('nc-n').trim()||!v('nc-e').trim()){S.msg={t:'Informe o nome e o e-mail.'};return}
    rpc('criar_conta',{p_nome:v('nc-n'),p_email:v('nc-e'),p_papel:v('nc-p'),p_dia:v('nc-d')},function(d){S.cred={nome:d.nome,email:d.email,senha:d.senha};S.novaConta=false})}
  function novaSenha(uid){var p=S.perfis.filter(function(z){return z.id===uid})[0];if(!p)return;
    rpc('redefinir_senha',{p_usuario:uid},function(d){S.cred={nome:p.nome,email:d.email,senha:d.senha,tel:p.contato}})}
  function recusar(id){busy(1);sb.from('cadastros').update({situacao:'rec'}).eq('id',+id.replace('cad','')).then(function(r){if(r.error)throw r.error;S.psel=null}).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);return load()}).then(render)}
  function perfilSet(uid,patch){busy(1);sb.from('perfis').update(patch).eq('id',uid).then(function(r){if(r.error)throw r.error}).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);return load()}).then(render)}
  function etapaSave(uid){var v=($('cat-etapa')||{}).value;if(!v)return;busy(1);sb.from('perfis').update({etapa:v}).eq('id',uid).then(function(r){if(r.error)throw r.error;S.msg={t:'Etapa salva.',ok:1}}).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);return load()}).then(render)}

  /* Biblioteca, coro e material das aulas ------------------------------------- */
  function libSave(){
    var t=($('l-t')||{}).value,ty=($('l-ty')||{}).value,u=(($('l-u')||{}).value||'').trim(),f=$('l-f')&&$('l-f').files[0];
    if(!t||!t.trim()){S.msg={t:'Informe o título.'};return}
    if(!f&&!/^https?:\/\//.test(u)){S.msg={t:'Escolha um arquivo ou informe um link que comece com https://'};return}
    busy(1);S.msg={t:'Enviando…',ok:1};render();
    (f?enviar('fontes',nomeArq(f),f).then(function(p){return publico('fontes',p)}):Promise.resolve(u)).then(function(url){
      S.lib.push({id:'l'+Date.now(),ty:ty,t:t.trim(),u:url});S.libForm=false;S.msg=null;return sync();
    }).catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);render()});
  }
  function cantoArquivo(up,f){
    var p=up.split(':'),c=S.cant.filter(function(z){return z.id===p[1]})[0],v=c&&c.vars.filter(function(z){return z.id===p[2]})[0];if(!v)return;
    busy(1);S.msg={t:'Enviando…',ok:1};render();
    enviar('coro',c.id+'/'+p[2]+'-'+p[0]+'-'+nomeArq(f),f).then(function(path){v[p[0]]=publico('coro',path);S.msg={t:(p[0]==='part'?'Partitura':'Áudio')+' enviado.',ok:1};return sync()})
      .catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);render()});
  }
  /* Texto digitado no formulário do material, para não se perder quando a tela é redesenhada. */
  function amatRascunho(){var s=$('am-s'),r=$('am-r');return s?{s:s.value,r:r.value}:null}
  function amatSave(id){
    var m=Object.assign({},S.mats[id]||{});
    m.slides=($('am-s')||{}).value||'';m.resumo=($('am-r')||{}).value||'';m.fontes=(S.amf||[]).slice();
    S.mats[id]=m;S.msg={t:'Material salvo.',ok:1};
  }
  function videoSave(id,f){
    if(!id)return;var rs=amatRascunho();
    busy(1);S.msg={t:'Enviando a gravação… não feche esta tela.',ok:1};render();if(rs){$('am-s').value=rs.s;$('am-r').value=rs.r}
    enviar('gravacoes',id+'/'+nomeArq(f),f).then(function(p){var m=S.mats[id]=Object.assign({},S.mats[id]||{}),old=m.video;m.video=p;if(old)sb.storage.from('gravacoes').remove([old]);S.msg={t:'Gravação enviada.',ok:1};return sync()})
      .catch(function(e){S.msg={t:erro(e)}}).then(function(){busy(0);rs=amatRascunho()||rs;render();if(rs&&$('am-s')){$('am-s').value=rs.s;$('am-r').value=rs.r}});
  }
  function amatVideoDel(id){var m=S.mats[id];if(!m||!m.video)return;var p=m.video;S.mats[id]=m=Object.assign({},m);delete m.video;sb.storage.from('gravacoes').remove([p]);S.msg={t:'Gravação removida.',ok:1}}

  /* Agenda e impressão ---------------------------------------------------------- */
  function baixarIcs(t){var b=new Blob([AG.ics(EV,t||'')],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=AG.file(t||'');document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
  function imprimir(k){
    var list=k==='all'?S.cant:[S.cant[+k]];list=list.filter(Boolean);if(!list.length)return;
    var css='body{font:14pt/1.5 Georgia,serif;margin:2cm;color:#000}h1{font-size:20pt;margin:0 0 4mm}h2{font-size:15pt;margin:0 0 2mm}.m{font:10pt sans-serif;color:#555;margin-bottom:4mm}section{page-break-after:always}section:last-child{page-break-after:auto}.v{font:10pt sans-serif;color:#555;margin-top:4mm}';
    var body=(k==='all'?'<section><h1>Caderno da Divina Liturgia</h1><div class="m">Missão Ortodoxa da Bahia · '+list.length+' cantos</div><ol>'+list.map(function(c){return '<li>'+esc(c.n)+'</li>'}).join('')+'</ol></section>':'')+list.map(function(c){return '<section><div class="m">Canto '+c.ord+(c.mom?' · '+esc(c.mom):'')+'</div><h2>'+esc(c.n)+'</h2><div>'+(c.txt?esc(c.txt).replace(/\n/g,'<br>'):'<i>Texto ainda não cadastrado.</i>')+'</div><div class="v">Variações: '+c.vars.map(function(v){return esc(v.t+' ('+v.l+')')}).join(', ')+'</div></section>'}).join('');
    var fr=document.createElement('iframe');fr.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(fr);
    var dc=fr.contentDocument;dc.open();dc.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>'+(k==='all'?'Caderno da Liturgia':esc(list[0].n))+'</title><style>'+css+'</style></head><body>'+body+'</body></html>');dc.close();
    setTimeout(function(){try{fr.contentWindow.focus();fr.contentWindow.print()}catch(x){}setTimeout(function(){fr.remove()},60000)},250);
  }

  /* Administração ------------------------------------------------------------------ */
  function kpi(l,n,sub,act){return '<div class="kt kpi"'+(act?' '+act+' role="button" tabindex="0"':'')+'><span class="k-lbl">'+l+'</span><span class="k-num">'+n+'</span>'+(sub?'<span class="k-sub">'+sub+'</span>':'')+'</div>'}
  CUSTOM.admvisao=function(a,L){
    var at=S.perfis.filter(function(p){return p.ativo}),pc=S.cads.filter(function(c){return c.situacao==='pend'}).length;
    var cats=S.cats,et={};cats.forEach(function(o){var k=o.etapa||'Sem etapa';et[k]=(et[k]||0)+1});
    var past=EV.filter(function(z){return z.ty==='cat'&&!upc(z)}).sort(function(p,q){return p.d<q.d?1:-1}).slice(0,5),pm=past.length?Math.round(past.reduce(function(t,z){return t+presC(z.id)},0)/past.length):0;
    var dw=S.dv.filter(function(z){return z.st==='wait'}).length,dr=S.dv.filter(function(z){return z.st==='rev'||z.st==='chg'}).length;
    var dmA=S.rd.filter(function(z){return z.s!=='fim'&&z.s!=='neg'&&z.s!=='bneg'}).length,dmF=S.rd.filter(function(z){return z.s==='fim'}).length;
    var tk=S.tk.filter(function(z){return !z.done}).length,nl=EV.filter(function(z){return z.ty==='lit'&&z.d>=TODAY}).sort(byD)[0],nc=EV.filter(function(z){return z.ty==='cat'&&upc(z)}).sort(byD)[0];
    var tot=S.cf.reduce(function(t,x){return t+(+x.v||0)},0),cc=nl?rsvC(nl.id):null,semVideo=past.filter(function(z){return !(S.mats[z.id]&&S.mats[z.id].video)}).length;
    var h='<p class="sdesc">Números da missão, atualizados em tempo real.</p><div class="adm-grid">';
    h+=kpi('Pessoas com acesso',at.length,PERF.map(function(p){var n=at.filter(function(x){return x.papel===p}).length;return n?n+' '+{padre:'padre',gabriel:'administração',dionisio:'catequista',membro:n>1?'membros':'membro',catec:n>1?'catecúmenos':'catecúmeno',coro:'coro',orc:'orçamentista'}[p]:''}).filter(Boolean).join(' · '),'data-go="pessoas:1"');
    h+=kpi('Cadastros aguardando',pc,pc?'toque para liberar':'nenhum pendente','data-go="pessoas:1"');
    h+=kpi('Catecúmenos',cats.length,'sábado '+cats.filter(function(o){return o.dia!=='d'}).length+' · domingo '+cats.filter(function(o){return o.dia==='d'}).length,'data-go="catequese:0"');
    h+=kpi('Presença média',pm,'nas últimas '+past.length+' aulas','data-go="catequese:2"');
    h+=kpi('Dúvidas',dw,'aguardando resposta'+(dr?' · '+dr+' em revisão':''),'data-go="catequese:3"');
    h+=kpi('Demandas em andamento',dmA,dmF+' recebidas na missão','data-go="recursos:0"');
    h+=kpi('Tarefas abertas',tk,S.pl.length+' lançamentos na planilha','data-go="tarefas:0"');
    h+=kpi('Custos fixos por mês',fmtR(tot),S.cf.length+' itens','data-go="financas:0"');
    h+='</div>';
    if(nl)h+='<div class="kt" data-ev="'+nl.id+'" role="button" tabindex="0"><span class="k-lbl">Próxima Divina Liturgia · '+dlab(nl.d)+'</span>'+RK.map(function(k){return '<div class="frow"><span>'+RS[k]+'</span><b>'+cc[k]+'</b></div>'}).join('')+'</div>';
    if(nc)h+='<div class="kt" data-ev="'+nc.id+'" role="button" tabindex="0"><span class="k-lbl">Próxima catequese · '+dlab(nc.d)+'</span><b>'+esc(nc.n)+'</b><span class="ev-sub">Link de presença: '+(S.link[nc.id]==='on'?'ativo':S.link[nc.id]==='off'?'encerrado':'ainda não gerado')+'</span></div>';
    if(Object.keys(et).length)h+='<div class="kt"><span class="k-lbl">Catecúmenos por etapa</span>'+ETAPAS.concat(['Sem etapa']).filter(function(k){return et[k]}).map(function(k){return '<div class="frow"><span>'+k+'</span><b>'+et[k]+'</b></div>'}).join('')+'</div>';
    if(semVideo)h+='<div class="kt" data-go="admin:1" role="button" tabindex="0"><span class="k-lbl">Material das aulas</span><b>'+semVideo+(semVideo>1?' aulas recentes sem gravação':' aula recente sem gravação')+'</b><span class="ev-sub">Toque para enviar</span></div>';
    return h;
  };
  CUSTOM.admaulas=function(a,L){
    var h='',back='<button class="btn sm" type="button" data-act="amatx">‹ Voltar</button>';
    if(S.amat){
      var e=EV.filter(function(z){return z.id===S.amat})[0];if(!e)return back;var m=S.mats[e.id]||{};
      h+=back+'<div class="kt"><span class="k-lbl">'+dlab(e.d)+(e.hs?' e '+dlab(e.d2):'')+'</span><b>'+esc(e.n)+'</b>'+(e.ds?'<span class="ev-sub">'+esc(e.ds)+'</span>':'')+'</div>';
      h+='<div class="kt fm"><span class="k-lbl">Gravação</span>'+(m.video?'<b>Gravação enviada</b><span class="ev-sub">Os alunos assistem no app, sem baixar.</span><button class="btn sm" type="button" data-act="amatvdel:'+e.id+'">Remover gravação</button><span class="k-lbl">Trocar por outra</span>':'<span class="ev-sub">Nenhuma gravação ainda.</span>')+'<input id="am-v" type="file" accept="video/*"><span class="ev-sub">O envio começa assim que você escolhe o arquivo. Até 50 MB; para aulas longas, exporte em 480p.</span></div>';

      h+='<div class="kt fm"><span class="k-lbl">Slides · só leitura no app</span><textarea id="am-s" rows="10" placeholder="Título do primeiro slide&#10;Um tópico por linha&#10;---&#10;Título do segundo slide&#10;…">'+esc(m.slides||'')+'</textarea><span class="ev-sub">Separe os slides com uma linha contendo ---. A primeira linha de cada slide é o título.</span></div>';
      h+='<div class="kt fm"><span class="k-lbl">Resumo · só leitura no app</span><textarea id="am-r" rows="8" placeholder="Os pontos principais da aula. Deixe uma linha em branco entre os parágrafos.">'+esc(m.resumo||'')+'</textarea></div>';
      h+='<div class="kt fm"><span class="k-lbl">Fontes da aula · podem ser baixadas e compartilhadas</span>'+(S.lib.length?'<div class="fchips" role="group">'+S.lib.map(function(l){var on=(S.amf||[]).indexOf(l.id)>=0;return '<button type="button" class="fc'+(on?' on':'')+'" data-act="amatf:'+l.id+'" aria-pressed="'+on+'">'+esc(l.ty+' · '+l.t)+'</button>'}).join('')+'</div>':'<span class="ev-sub">A biblioteca está vazia. Adicione materiais em Catequese › Biblioteca.</span>')+'</div>';
      return h+msgBox()+'<button class="btn primary wide" type="button" data-act="amatsave:'+e.id+'">Salvar material</button>';
    }
    var list=EV.filter(function(z){return z.ty==='cat'}).sort(function(p,q){return p.d<q.d?1:-1}),up=list.filter(upc),past=list.filter(function(z){return !upc(z)});
    function row(z){var m=S.mats[z.id]||{},ok=function(b,t){return '<span class="chip'+(b?' hi':'')+'">'+(b?'✓ ':'')+t+'</span>'};return '<div class="kt" data-act="amat:'+z.id+'" role="button" tabindex="0"><span class="k-lbl">'+dlab(z.d)+'</span><b>'+esc(z.n)+'</b><div class="tags">'+ok(m.video,'Gravação')+ok(m.slides,'Slides')+ok(m.resumo,'Resumo')+ok(m.fontes&&m.fontes.length,'Fontes')+'</div></div>'}
    h+='<p class="sdesc">Toque numa aula para enviar a gravação e publicar slides, resumo e fontes.</p>';
    if(up.length)h+='<div class="k-sec">Próximas</div>'+up.reverse().map(row).join('');
    if(past.length)h+='<div class="k-sec">Já aconteceram</div>'+past.map(row).join('');
    return h;
  };
  /* Linhas clicáveis com data-act fora de botões (lista de aulas). */
  document.addEventListener('click',function(e){var r=e.target.closest('div[data-act]');if(!r||AUTH!=='ok'||e.target.closest('button,a,input,select,textarea'))return;
    var x=r.dataset.act;if(x.indexOf('amat:')===0){S.amf=((S.mats[x.slice(5)]||{}).fontes||[]).slice()}act(x);render();sync()});
  document.addEventListener('click',function(e){var g=e.target.closest('div[data-go]');if(!g||AUTH!=='ok'||e.target.closest('button,a'))return;var p=g.dataset.go.split(':');S.mod=p[0];S.aba=+p[1];S.ev=null;S.amat=null;S.prof=false;S.sheet=false;render()});

  /* Início ------------------------------------------------------------------------ */
  $('logo').src=LOGO;
  if(/^#p\//.test(location.hash))PEND_EV=location.hash.slice(3);
  renderFora();
  sb.auth.getSession().then(function(r){iniciar(r.data&&r.data.session)});
  sb.auth.onAuthStateChange(function(ev){if(ev==='SIGNED_OUT'&&AUTH==='ok'){location.reload()}});
  window.addEventListener('hashchange',function(){if(AUTH==='fora'&&location.hash==='#cadastro'){AUTH='cadastro';renderFora()}else if(AUTH==='ok'){var m=/^#p\/(.+)$/.exec(location.hash);if(m){S.mod='catequese';S.aba=1;S.ev=m[1];history.replaceState(null,'',location.pathname);render()}}});
})();
