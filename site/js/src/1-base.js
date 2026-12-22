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
      {n:'Calendário',k:'calendario',a:'EEEVVVV',d:'Todos os eventos num só lugar.',f:['Lista (principal) e mês, com filtro por tipo de evento','Confirmação de presença em cada evento: provável, improvável ou não vou poder ir','Contagem de confirmações para o padre, Gabriel e Dionísio; a da Liturgia vira o número do ágape','Material das aulas (slides e fontes) só para quem esteve presente','Calendário juliano revisado, com dados da Arquidiocese Grega Ortodoxa da América']}]},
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
      {n:'Calendário litúrgico',k:'litur',a:'VVVVVVV',d:'Dia a dia do calendário da Igreja, com leituras e abstinência.',f:['Consulta apenas, fora do fluxo principal do app','Cada dia abre os detalhes: santos e festas, leituras e abstinência','Dados do calendário da Arquidiocese Grega Ortodoxa da América, em português']}]}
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
