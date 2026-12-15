
  function generic(a,L){
    var h=tag(L)+'<p class="sdesc">'+a.d+'</p>'+(L==='E'?'<button class="btn sm" type="button">+ Novo</button>':'');
    if(a.fl){for(var i=0;i<3;i++)h+='<div class="card">'+bar(50+i*12,'dark')+a.fl.slice(1,5).map(function(f,j){return '<div class="frow"><span>'+f+'</span>'+bar(30+((f.length*7+i*13+j*11)%55))+'</div>'}).join('')+'</div>'}
    else a.f.forEach(function(f){h+='<div class="card"><div class="cap">'+clean(f)+'</div>'+bar(90)+bar(60)+'</div>'});
    return h;
  }

  /* No celular e no app, o aparelho ocupa a tela inteira; no computador, aparece como no protótipo. */
  function fit(){
    var tab=$('device').classList.contains('tablet');
    if(window.innerWidth<700){
      var hh=document.querySelector('header.top').offsetHeight,H=window.innerHeight-hh;
      $('device').classList.add('full');$('device').style.transform='';$('device').style.width='100%';$('device').style.height=H+'px';
      $('fit').style.width='100%';$('fit').style.height=H+'px';
      return;
    }
    $('device').classList.remove('full');$('device').style.width='';$('device').style.height='';
    var nw=tab?860:390,nh=tab?560:760;
    var availH=window.innerHeight-document.querySelector('header.top').offsetHeight-24,availW=document.documentElement.clientWidth-32;
    var k=Math.max(.5,Math.min(availH/nh,availW/nw,2));
    $('fit').style.width=nw*k+'px';$('fit').style.height=nh*k+'px';$('device').style.transform='scale('+k+')';
  }
  window.addEventListener('resize',fit);

  /* Gravação: o vídeo chega ao player por um endereço temporário do próprio app, sem link de download. */
  var VURL='';
  function attachVideo(){
    var v=document.querySelector('video.pvid');if(!v)return;var id=v.dataset.vid;
    function go(u){v.src=u;if(S.vt[id])try{v.currentTime=S.vt[id]}catch(x){}v.addEventListener('timeupdate',function(){S.vt[id]=v.currentTime})}
    if(VURL)go(VURL);
    else fetch('media/catequese-exemplo.mp4').then(function(r){if(!r.ok)throw new Error('vídeo');return r.blob()}).then(function(b){VURL=URL.createObjectURL(b);if(v.isConnected)go(VURL)}).catch(function(){});
  }

  function render(){
    document.querySelectorAll('#roles button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.r===S.role))});
    var mods=visMods(),m=mods.filter(function(x){return x.id===S.mod})[0]||mods[0];S.mod=m.id;
    var va=visAbas(m);if(va.indexOf(S.aba)<0)S.aba=va[0];
    var a=m.abas[S.aba],L=lvl(a),key=S.role+m.id+S.aba+(S.ev||'')+(S.prof?'P':'');
    $('apptitle').textContent=S.prof?'Perfil':S.ev?'Evento':(m.id==='liturgico'?'Litúrgico':m.id==='pessoas'?'Pessoas':m.n);$('who').innerHTML=whoHtml();
    $('tabs').hidden=va.length<2||!!S.ev||S.prof;
    $('tabs').innerHTML=va.length<2?'':va.map(function(i){return '<button class="'+(i===S.aba?'on':'')+'" data-aba="'+i+'">'+m.abas[i].n+'</button>'}).join('');
    var c=$('content'),evo=S.ev==='__new'?{id:'__new',ty:'lit',d:TODAY,t:'10h30',n:'Divina Liturgia',w:'Rua Itaquaraci, 278E · Lobato'}:S.ev?EV.filter(function(z){return z.id===S.ev})[0]:null;c.innerHTML=S.prof?profPage():evo?evPage(evo,lvl(M.filter(function(z){return z.id==='cronograma'})[0].abas[0])==='E'):(CUSTOM[a.k]||generic)(a,L);
    attachVideo();
    if(key!==S.last){c.scrollTop=0;S.last=key}
    if(S.fd){S.fd=false;var dp=$('dayp');if(dp)dp.scrollIntoView({block:'nearest'})}
    $('device').classList.toggle('tablet',a.k==='leitura');
    $('device').classList.add('dk');$('device').dataset.th=S.th;if($('tema'))$('tema').value=S.th;
    $('device').classList.toggle('home',a.k==='painel'&&!S.ev&&!S.prof);
    var many=mods.length>5,main=many?mods.slice(0,4):mods,rest=many?mods.slice(4):[];
    $('bottom').innerHTML=main.map(function(x){return '<button class="'+(x.id===m.id?'on':'')+'" data-mod="'+x.id+'"><span class="ic" aria-hidden="true"></span>'+SHORT[x.id]+'</button>'}).join('')+(rest.length?'<button class="'+(rest.some(function(x){return x.id===m.id})?'on':'')+'" data-more="1" aria-expanded="'+S.sheet+'"><span class="ic" aria-hidden="true"></span>Mais</button>':'');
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
    else if(x.indexOf('mark:')===0){var mi=x.split(':')[1],dy=S.alt[mi]?(myDay()==='s'?'d':'s'):myDay();S.pres[mi]=dy==='d'?'18h12':'14h12'}
    else if(x==='dvnew'){S.dvo='__new';S.draft=''}
    else if(x==='dvback'){S.dvo=null;S.draft='';S.attach=[];S.refs=[];S.rvf=false;S.note=''}
    else if(x==='dvsendq'){if(S.draft.trim()){var nid='d'+Date.now();S.dv.unshift({id:nid,who:'Ana',me:1,q:S.draft.trim(),st:'wait',vis:'priv',m:[{f:'a',t:S.draft.trim()}]});S.dvo=nid;S.draft=''}}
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
    else if(x==='libsave'){var lt=document.getElementById('l-t').value.trim(),lu=document.getElementById('l-u').value.trim();if(lt)S.lib.push({id:'l'+Date.now(),ty:document.getElementById('l-ty').value,t:lt,u:/^https?:\/\//.test(lu)?lu:''});S.libForm=false}
    else if(x.indexOf('alt:')===0){var ai=x.split(':')[1];S.alt[ai]=!S.alt[ai]}
    else if(x==='present')S.present=true;
    else if(x==='evback'){S.ev=null;S.editing=false;S.confirmDel=false;S.mat=null}
    else if(x==='evnew'){S.ev='__new';S.editing=true}
    else if(x==='evedit')S.editing=true;
    else if(x==='evcancel'){S.editing=false;if(S.ev==='__new')S.ev=null}
    else if(x==='evdelask')S.confirmDel=true;
    else if(x==='evdelno')S.confirmDel=false;
    else if(x==='evdel'){EV=EV.filter(function(z){return z.id!==S.ev});S.ev=null;S.confirmDel=false}
    else if(x==='evsave'){
      var g=function(i){return document.getElementById(i).value.trim()},ty=g('f-ty'),n=g('f-n')||TY[ty],d=g('f-d'),t=g('f-t'),isn=S.ev==='__new',e=isn?{id:'n'+Date.now(),sub:ty==='cat'?'Turma sábado 14h':''}:EV.filter(function(z){return z.id===S.ev})[0];
      e.ty=ty;e.n=n;e.d=d||e.d||TODAY;e.t=t||'a definir';e.w=g('f-w');e.ds=g('f-ds');e.o=parseInt(e.t)||12;if(e.t==='após')e.o=12;
      if(isn)EV.push(e);S.ev=e.id;S.editing=false}
    else if(x==='newdem')S.newDem=!S.newDem;
    else if(x==='rdnew'){S.mod='recursos';S.aba=0;S.rdo='__new';S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='rdback'){S.rdo=null;S.rdx=null}
    else if(x.indexOf('rdedit:')===0)S.rdx={id:x.split(':')[1],m:'edit'};
    else if(x.indexOf('rdask:')===0)S.rdx={id:x.split(':')[1],m:'del'};
    else if(x==='rdcancel')S.rdx=null;
    else if(x.indexOf('agopen:')===0){S.mod='agapes';S.aba=0;S.ago=x.split(':')[1];S.itForm=false;S.rdo=null;S.cqo=null;S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='agback'){S.ago=null;S.itForm=false}
    else if(x==='profile'){S.prof=true;S.pfe=false;S.sheet=false;S.ev=null}
    else if(x==='profback'){S.prof=false;S.pfe=false}
    else if(x.indexOf('th:')===0)S.th=x.split(':')[1];
    else if(x==='pfedit')S.pfe=true;
    else if(x==='pfcancel')S.pfe=false;
    else if(x==='catback')S.cato=null;
    else if(x==='pfsave'){var po=pfOf(S.role),gv2=function(i){var el=document.getElementById(i);return el?el.value.trim():''};if(gv2('pf-nome')){po.nome=gv2('pf-nome');po.email=gv2('pf-email');po.contato=gv2('pf-contato');po.local=gv2('pf-local');if(isCat(S.role)){po.nasc=gv2('pf-nasc')||po.nasc;po.status=gv2('pf-status');po.trad=gv2('pf-trad');po.atrib=gv2('pf-atrib')}S.pfe=false}}
    else if(x==='crback'){S.cro=null}
    else if(x==='crnew')S.cro='__new';
    else if(x.indexOf('crread:')===0){S.song=+x.split(':')[1];S.mod='coro';S.aba=1;S.cro=null}
    else if(x==='crsave'){var cn=document.getElementById('cr-n').value.trim();if(cn){SONGS.push(cn);S.rep=S.rep||{};S.rep[cn]=[{id:'v1',t:'Versão 1',l:document.getElementById('cr-l').value}];S.cro=null}}
    else if(x.indexOf('ffnew:')===0)S.ff={k:x.split(':')[1],id:null};
    else if(x==='ffcancel')S.ff=null;
    else if(x.indexOf('ffsave:')===0){var fk=x.split(':')[1],fv=function(i){return document.getElementById(i).value.trim()},fn=fv('ff-n');if(fn){var arr=fk==='cf'?S.cf:S.pc,rec=S.ff.id?arr.filter(function(z){return z.id===S.ff.id})[0]:null;if(!rec){rec={id:'f'+Date.now(),dm:''};arr.push(rec)}rec.n=fn;rec.v=+fv('ff-v')||0;rec.pr=Math.max(1,Math.min(10,+fv('ff-pr')||5));rec.u=fv('ff-u');S.ff=null}}
    else if(x.indexOf('ffdel:')===0){var dp_=x.split(':');if(dp_[1]==='cf')S.cf=S.cf.filter(function(z){return z.id!==dp_[2]});else S.pc=S.pc.filter(function(z){return z.id!==dp_[2]});S.ff=null}
    else if(x.indexOf('pcdem:')===0){var pi=S.pc.filter(function(z){return z.id===x.split(':')[1]})[0];if(pi){var nid='dm'+Date.now();S.rd.push({id:nid,n:pi.n,who:rn(),by:S.role,d:'11/12',s:'analise',rec:false,ap:false,q:[],why:'Item das prioridades de compra',ctx:''});pi.dm=nid}}
    else if(x==='cadnew')S.cad=true;
    else if(x==='cadback')S.cad=false;
    else if(x==='cadsend'){var cv=function(i){return document.getElementById(i).value.trim()};if(cv('cd-nome')){S.pend.push({id:'n'+Date.now(),nome:cv('cd-nome'),email:cv('cd-email'),contato:cv('cd-tel'),local:cv('cd-local'),nasc:cv('cd-nasc'),trad:cv('cd-trad'),status:cv('cd-obj'),dia:cv('cd-dia'),dv:cv('cd-dv')});S.cad=false}}
    else if(x==='ppback')S.psel=null;
    else if(x.indexOf('ppopen:')===0){S.mod='pessoas';S.aba=1;S.psel=x.split(':')[1];S.sheet=false;S.ev=null;S.prof=false}
    else if(x.indexOf('pper:')===0){var pq=x.split(':'),pl=people().filter(function(z){return z.id===pq[1]})[0];if(pl){var cur=(S.pper[pq[1]]||pl.perfis).slice(),ix=cur.indexOf(pq[2]);if(ix>=0)cur.splice(ix,1);else cur.push(pq[2]);S.pper[pq[1]]=cur}}
    else if(x.indexOf('ppoff:')===0)S.pacc[x.split(':')[1]]='off';
    else if(x.indexOf('ppon:')===0)S.pacc[x.split(':')[1]]='ativo';
    else if(x.indexOf('ppok:')===0){var pid=x.split(':')[1],pn=S.pend.filter(function(z){return z.id===pid})[0];if(pn){var per=S.pper[pid]||(pn.dia?['Catecúmeno']:['Membro']);S.pper[pid]=per;S.pacc[pid]='ativo';if(per.indexOf('Catecúmeno')>=0){S.cats.push({id:'c'+(S.cats.length+1)+Date.now()%1000,nome:pn.nome,email:pn.email,contato:pn.contato,local:pn.local,status:pn.status,trad:pn.trad,nasc:pn.nasc||'',atrib:'Site',entrada:TODAY,dia:pn.dia,etapa:'Triagem pendente'});if(pn.dv)S.dv.push({id:'d'+Date.now(),who:pn.nome.split(' ')[0],q:pn.dv,st:'wait',vis:'priv',m:[{f:'a',t:pn.dv}]})}S.pend=S.pend.filter(function(z){return z!==pn});S.psel=null}}
    else if(x==='lcback'){var lb=S.lcb||{mod:'liturgico',aba:0,ev:null};S.lcd=null;S.mod=lb.mod;S.aba=lb.aba;S.ev=lb.ev}
    else if(x==='lcmore')S.lcn=(S.lcn||14)+30;
    else if(x==='tknew')S.tkForm=true;
    else if(x==='tkcancel')S.tkForm=false;
    else if(x==='tksave'){var tt_=document.getElementById('tk-t').value.trim();if(tt_){S.tk.push({id:'t'+Date.now(),t:tt_,to:document.getElementById('tk-to').value,pz:document.getElementById('tk-pz').value,done:false});S.tkForm=false}}
    else if(x.indexOf('tkdone:')===0){var tid=x.split(':')[1];S.tk.forEach(function(z){if(z.id===tid)z.done=true})}
    else if(x.indexOf('itake:')===0){var ii=x.split(':')[1];itemsOf('ag').forEach(function(z){if(z.id===ii){z.r=NM[S.role];z.rb=S.role}})}
    else if(x.indexOf('idrop:')===0){var id2=x.split(':')[1];itemsOf('ag').forEach(function(z){if(z.id===id2){z.r='';z.rb=''}})}
    else if(x.indexOf('cust:')===0)S.cust=x.split(':')[1];
    else if(x==='inew'){S.itForm=true;S.itCx=false;S.itName=''}
    else if(x==='icancel')S.itForm=false;
    else if(x==='itcx')S.itCx=!S.itCx;
    else if(x.indexOf('isave:')===0){var inm=document.getElementById('i-n').value.trim();if(inm){itemsOf(x.split(':')[1]).push({id:'i'+Date.now(),n:inm,r:'',cx:S.itCx?1:0});if(S.itCx)S.pl.push('ágape: '+inm);S.itForm=false}}
    else if(x==='rdtrash'){S.rdo='__trash';S.rdx=null}
    else if(x.indexOf('rdrest:')===0){var ri_=x.split(':')[1],tz=S.trash.filter(function(z){return z.id===ri_})[0];if(tz){delete tz.del;S.rd.push(tz);S.trash=S.trash.filter(function(z){return z!==tz})}}
    else if(x.indexOf('rdsave:')===0){var ez=dget(x.split(':')[1]),en=document.getElementById('re-n').value.trim();if(en){ez.n=en;ez.why=document.getElementById('re-w').value.trim();ez.ctx=document.getElementById('re-c').value.trim();S.rdx=null}}
    else if(x.indexOf('rddel:')===0){var di=x.split(':')[1],dz0=dget(di);if(dz0){dz0.del=TODAY;S.trash.push(dz0)}S.rd=S.rd.filter(function(z){return z.id!==di});S.rdo=null;S.rdx=null;S.cqo=null}
    else if(x.indexOf('rdopen:')===0){S.mod='recursos';S.aba=0;S.rdo=x.split(':')[1];S.rdx=null;S.cqo=null;S.sheet=false;S.ev=null;S.dvo=null}
    else if(x==='rdsend'){var rn_=document.getElementById('rf-n').value.trim();if(rn_){S.rd.push({id:'dm'+Date.now(),n:rn_,who:S.role==='membro'?'Ana':rn(),by:S.role,d:'11/12',s:'analise',rec:false,ap:false,q:[],why:document.getElementById('rf-w').value.trim(),ctx:document.getElementById('rf-c').value.trim()});S.rdo=null}}
    else if(x.indexOf('donetask:')===0)S.pl.splice(+x.split(':')[1],1);
    else if(x==='reset'){S.rd=seedDm();S.trash=[];S.pl=[];S.rdo=null;S.cqo=null;S.qform=false}
    else if(x.indexOf('rok:')===0)dget(x.split(':')[1]).s='orc';
    else if(x.indexOf('rno:')===0)dget(x.split(':')[1]).s='neg';
    else if(x.indexOf('bless:')===0)dget(x.split(':')[1]).s='pix';
    else if(x.indexOf('pixsend:')===0){var xz=dget(x.split(':')[1]),xv=document.getElementById('rd-pix').value.trim();if(xv){xz.pix=xv;xz.s='pagar'}}
    else if(x.indexOf('notasend:')===0){var nz=dget(x.split(':')[1]),nv=document.getElementById('rd-nota').value.trim();if(nv)nz.nota=nv}
    else if(x.indexOf('deny:')===0)dget(x.split(':')[1]).s='bneg';
    else if(x.indexOf('pay:')===0){var pz_=dget(x.split(':')[1]);pz_.s='caminho';S.pl.push(pz_.n)}
    else if(x.indexOf('recv:')===0)dget(x.split(':')[1]).s='fim';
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

  $('roles').insertAdjacentHTML('beforeend',ROLES.map(function(r){return '<button type="button" data-r="'+r.id+'" aria-pressed="false">'+r.n+'</button>'}).join(''));
  var CLK=[['2026-12-11T10:00','Sex 11/12 · 10h'],['2026-12-12T13:40','Sáb 12/12 · 13h40'],['2026-12-12T16:30','Sáb 12/12 · 16h30'],['2026-12-13T17:40','Dom 13/12 · 17h40']];
  $('roles').insertAdjacentHTML('beforeend','<span class="lbl" style="margin-left:10px">Agora</span><select id="clk" aria-label="Horário simulado">'+CLK.map(function(c){return '<option value="'+c[0]+'">'+c[1]+'</option>'}).join('')+'</select>');
  $('roles').insertAdjacentHTML('beforeend','<span class="lbl" style="margin-left:10px">Tema</span><select id="tema" aria-label="Tema"><option value="dark">Escuro</option><option value="light">Claro</option></select>');
  $('tema').addEventListener('change',function(e){S.th=e.target.value;render()});
  $('clk').addEventListener('change',function(e){S.now=e.target.value;TODAY=S.now.slice(0,10);S.sel=TODAY;S.cm={y:+TODAY.slice(0,4),m:+TODAY.slice(5,7)-1};S.ev=null;render()});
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
    if(d.r){S.role=d.r;S.cro=null;S.lcd=null;S.ff=null;S.psel=null;S.cad=false;S.prof=false;S.pfe=false;S.cato=null;S.sheet=false;S.ev=null;S.rdo=null;S.cqo=null;S.ago=null;S.mat=null}
    else if(d.mod){S.cro=null;S.lcd=null;S.ff=null;S.psel=null;S.cad=false;S.prof=false;S.pfe=false;S.cato=null;S.ago=null;S.tkForm=false;S.itForm=false;S.rdo=null;S.cqo=null;S.qform=false;S.dvo=null;S.libForm=false;S.ev=null;S.editing=false;S.confirmDel=false;S.mat=null;S.mod=d.mod;S.aba=-1;S.sheet=false}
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
  });
  document.addEventListener('input',function(e){if(e.target.id==='co-q'){S.coq=e.target.value;var pos=e.target.selectionStart;render();var el=document.getElementById('co-q');if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(x){}}}});
  document.addEventListener('change',function(e){if(e.target.id==='pf-photo'&&e.target.files&&e.target.files[0]){var fr=new FileReader();fr.onload=function(){S.photo[pfKey(S.role)]=fr.result;render()};fr.readAsDataURL(e.target.files[0])}});
  $('logo').src=LOGO;
  render();
})();
