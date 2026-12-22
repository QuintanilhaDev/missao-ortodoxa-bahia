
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
