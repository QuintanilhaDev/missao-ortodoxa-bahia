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
