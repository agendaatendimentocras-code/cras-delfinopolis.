(() => {
  'use strict';
  const BASE='https://tizruuquhhpmykkjsmpn.supabase.co';
  const KEY='sb_publishable_l-COxHSUAoiOf7PMXAb3SQ_ZWZk1v1w';
  const cache=new WeakMap(), replay=new WeakSet();
  function dialogOf(input){const d=input?.closest('[role="dialog"]');return d?.querySelector('h2')?.textContent.trim()==='Remarcar Atendimento'?d:null;}
  function access(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.includes('-auth-token'))continue;const v=JSON.parse(localStorage.getItem(k));const s=v?.access_token?v:v?.currentSession;if(s?.access_token)return s.access_token;}}catch(_){}throw Error('Sessão indisponível.');}
  async function rows(path,token){const c=new AbortController(),timer=setTimeout(()=>c.abort(),12000);try{const r=await fetch(BASE+'/rest/v1/'+path,{signal:c.signal,headers:{apikey:KEY,Authorization:'Bearer '+token,Accept:'application/json'}});if(!r.ok)throw Error('Consulta indisponível.');const a=await r.json();if(!Array.isArray(a))throw Error('Resposta inválida.');return a;}finally{clearTimeout(timer);}}
  function map(raw){const v=JSON.parse(raw||'{}');if(!v||Array.isArray(v)||typeof v!=='object')throw Error('Configuração inválida.');return v;}
  function snapshot(input,year,fresh=false){
    const old=cache.get(input);if(!fresh&&old?.year===year&&Date.now()-old.at<15000)return old.promise;
    const promise=(async()=>{const t=access();const [configs,holidays,limits]=await Promise.all([
      rows('configuracoes?select=chave,valor',t),
      rows('feriados?select=data,nome,fechado&data=gte.'+(year-1)+'-12-01&data=lte.'+(year+1)+'-01-31&limit=1000',t),
      rows('limites_diarios?select=limite',t)
    ]);const cfg=Object.fromEntries(configs.map(r=>[r.chave,r.valor]));return {cfg,days:map(cfg.agenda_dia_vagas),district:map(cfg.agenda_dia_distrito),holidays:new Map(holidays.filter(r=>r.fechado===true).map(r=>[r.data,r.nome])),total:limits.reduce((n,r)=>n+(Number(r.limite)||0),0)};})();
    cache.set(input,{year,at:Date.now(),promise});promise.catch(()=>{if(cache.get(input)?.promise===promise)cache.delete(input);});return promise;
  }
  function reason(date,data){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return 'Escolha uma nova data.';
    const d=new Date(date+'T12:00:00');if(isNaN(d)||d.getFullYear()!==Number(date.slice(0,4))||d.getMonth()+1!==Number(date.slice(5,7))||d.getDate()!==Number(date.slice(8)))return 'Data inválida.';
    const wd=d.getDay();if(wd===0||wd===6)return 'Sábados e domingos estão fechados para remarcar.';
    if(data.holidays.has(date))return 'Data fechada na Agenda: '+(data.holidays.get(date)||'feriado')+'.';
    let capacity;
    if(Object.hasOwn(data.days,date))capacity=Number(data.days[date]);
    else if(data.district[date]||(data.cfg.dias_distrito||'').split(',').map(s=>s.trim()).includes(String(wd)))capacity=parseInt(data.cfg.vagas_distrito,10)||15;
    else if(data.cfg['vagas_dia_'+wd]!==undefined&&data.cfg['vagas_dia_'+wd]!=='')capacity=parseInt(data.cfg['vagas_dia_'+wd],10)||0;
    else capacity=data.total>0?data.total:parseInt(data.cfg.vagas_padrao,10)||20;
    return capacity===0?'Esta data está fechada na Agenda.':'';
  }
  function note(input,text){const d=dialogOf(input);if(!d)return;let n=d.querySelector('.cras-reschedule-date-notice');if(!n){n=document.createElement('p');n.className='cras-reschedule-date-notice';n.setAttribute('role','status');input.closest('.cras-dp-wrap')?.after(n);}if(n&&n.textContent!==text)n.textContent=text;input.setCustomValidity(text);}
  async function validate(input,fresh=false){const date=input.value;note(input,'Consultando os dias de funcionamento da Agenda…');try{const data=await snapshot(input,Number(date.slice(0,4))||new Date().getFullYear(),fresh);if(!input.isConnected||input.value!==date)return false;const text=reason(date,data);note(input,text);return !text;}catch(_){if(input.isConnected&&input.value===date)note(input,'Não foi possível verificar os dias fechados. Verifique a conexão e tente novamente.');return false;}}
  async function decorate(pop,input){
    if(!dialogOf(input))return;
    const days=[...pop.querySelectorAll('[data-dia]')],stamp=days.map(e=>e.dataset.dia).join();
    const title=pop.querySelector('.cras-dp-limite');if(title)title.textContent='Consultando a Agenda…';
    days.forEach(b=>{b.disabled=true;b.classList.remove('has-vagas');});const today=pop.querySelector('[data-hoje]');if(today)today.disabled=true;
    try{const middle=days[Math.floor(days.length/2)]?.dataset.dia||input.value;const data=await snapshot(input,Number(middle.slice(0,4)));
      if(!pop.isConnected||stamp!==[...pop.querySelectorAll('[data-dia]')].map(e=>e.dataset.dia).join())return;
      days.forEach(b=>{const date=b.dataset.dia;const msg=reason(date,data)||(input.min&&date<input.min?'Antes da data mínima.':'')||(input.max&&date>input.max?'Depois da data máxima.':'');b.disabled=!!msg;b.classList.toggle('is-closed',!!msg);b.classList.remove('has-vagas');b.title=msg||'Dia aberto na Agenda';b.setAttribute('aria-label',date.split('-').reverse().join('/')+' — '+(msg||'Dia aberto'));});
      if(today){const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');today.disabled=!!reason(date,data)||!!(input.min&&date<input.min)||!!(input.max&&date>input.max);}
      if(title)title.textContent='Dias fechados não podem ser selecionados.';
    }catch(_){if(title&&pop.isConnected)title.textContent='Consulta indisponível. Feche e abra para tentar novamente.';}
  }
  document.addEventListener('input',e=>{if(e.target.matches?.('input[type="date"]')&&dialogOf(e.target))validate(e.target);},true);
  document.addEventListener('change',e=>{if(e.target.matches?.('input[type="date"]')&&dialogOf(e.target))validate(e.target);},true);
  document.addEventListener('click',async e=>{
    const b=e.target.closest?.('button');if(!b||b.textContent.trim()!=='Remarcar')return;
    const d=b.closest('[role="dialog"]'),input=d?.querySelector('input[type="date"]');if(!dialogOf(input))return;
    if(replay.has(b)){replay.delete(b);return;}
    e.preventDefault();e.stopImmediatePropagation();if(b.dataset.agendaChecking==='1')return;b.dataset.agendaChecking='1';
    try{if(await validate(input,true)){if(b.isConnected&&!b.disabled){replay.add(b);b.click();}}else input.focus();}finally{delete b.dataset.agendaChecking;}
  },true);
  window.CRASAgendaDates={isRemarcar:input=>!!dialogOf(input),decorate,validate};
})();
