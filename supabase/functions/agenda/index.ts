// Agenda da catequese para o Google Calendar (assinatura): gerada a partir dos encontros cadastrados.
// Endereço: /functions/v1/agenda  ·  ?t=s (sábado 14h)  ·  ?t=d (domingo 18h)
// @ts-nocheck
const URL_DB = Deno.env.get('SUPABASE_URL');
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

function montar(NOMES_DB) {

  var SALT='missao-ortodoxa-bahia';
  /* Catequista de cada turma, com os nomes cadastrados. */
  var NOMES={s:NOMES_DB.gabriel||'Gabriel',d:NOMES_DB.dionisio||'Dionísio'};
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
  function p2(n){return (n<10?'0':'')+n}
  /* Salvador fica em UTC-3 o ano todo. */
  function utc(d,hh){var t=Date.parse(d+'T00:00:00Z')+(hh+3)*3600000;var x=new Date(t);return x.getUTCFullYear()+p2(x.getUTCMonth()+1)+p2(x.getUTCDate())+'T'+p2(x.getUTCHours())+p2(x.getUTCMinutes())+'00Z'}
  function slot(e,s){var d=s==='s'?e.d:e.d2,h=s==='s'?14:18;return {d:d,h:h,cat:NOMES[s],lab:s==='s'?'Sábado 14h':'Domingo 18h',ini:utc(d,h),fim:utc(d,h+1.5)}}
  function meet(e,s){var x=slot(e,s);return 'https://meet.jit.si/MissaoOrtodoxaBahia-'+x.d.replace(/-/g,'')+'-'+(s==='s'?'Sab14h':'Dom18h')+'-'+hash(SALT+e.id+s)}
  function desc(e,s){var x=slot(e,s);return 'Catequese da Missão Ortodoxa da Bahia.\nTema: '+e.n+(e.ds?' ('+e.ds+')':'')+'\nTurma: '+x.lab+' · com '+x.cat+'\n\nEntrar na reunião: '+meet(e,s)}
  function gcal(e,s){var x=slot(e,s);return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Catequese: '+e.n)+'&dates='+x.ini+'/'+x.fim+'&details='+encodeURIComponent(desc(e,s))+'&location='+encodeURIComponent(meet(e,s))+'&ctz=America%2FBahia'}
  function esc(t){return String(t).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1')}
  function fold(l){var out=[],cur='',n=0;for(var i=0;i<l.length;i++){var ch=l[i],b=unescape(encodeURIComponent(ch)).length;if(n+b>73){out.push(cur);cur=' ';n=1}cur+=ch;n+=b}out.push(cur);return out.join('\r\n')}
  function ics(evs,turma){
    var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Missao Ortodoxa da Bahia//Catequese//PT','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+esc('Catequese · Missão Ortodoxa da Bahia'+(turma==='s'?' · Sábado 14h':turma==='d'?' · Domingo 18h':'')),'X-WR-TIMEZONE:America/Bahia'];
    evs.filter(function(e){return e.ty==='cat'&&e.hs}).forEach(function(e){['s','d'].forEach(function(s){if(turma&&turma!==s)return;var x=slot(e,s);
      L.push('BEGIN:VEVENT','UID:'+e.id+'-'+s+'@missao-ortodoxa-bahia','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+x.ini,'DTEND:'+x.fim,'SUMMARY:'+esc('Catequese: '+e.n),'DESCRIPTION:'+esc(desc(e,s)),'LOCATION:'+esc(meet(e,s)),'URL:'+meet(e,s),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Catequese em 30 minutos','TRIGGER:-PT30M','END:VALARM','END:VEVENT')})});
    L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n';
  }
  return { ics };
}

async function rest(path) {
  const r = await fetch(URL_DB + '/rest/v1/' + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
  if (!r.ok) throw new Error('banco ' + r.status);
  return r.json();
}

Deno.serve(async (req) => {
  try {
    const t = new URL(req.url).searchParams.get('t');
    const turma = t === 's' || t === 'd' ? t : '';
    const [evs, pf] = await Promise.all([
      rest('registros?select=dados&colecao=eq.evento'),
      rest("perfis?select=papel,nome&ativo=eq.true&papel=in.(gabriel,dionisio)&order=criado_em"),
    ]);
    const nomes = {};
    for (const p of pf) if (!nomes[p.papel]) nomes[p.papel] = p.nome;
    const body = montar(nomes).ics(evs.map((r) => r.dados), turma);
    return new Response(body, { headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="agenda-catequese' + (turma ? '-' + (turma === 's' ? 'sabado' : 'domingo') : '') + '.ics"',
      'Cache-Control': 'public, max-age=900',
      'Access-Control-Allow-Origin': '*',
    } });
  } catch (e) {
    return new Response('Agenda indisponível no momento.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
});
