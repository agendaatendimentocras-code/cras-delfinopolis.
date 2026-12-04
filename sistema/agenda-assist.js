(() => {
  'use strict';
  const BASE = 'https://tizruuquhhpmykkjsmpn.supabase.co';
  const KEY = 'sb_publishable_l-COxHSUAoiOf7PMXAb3SQ_ZWZk1v1w';
  const states = new WeakMap();
  let queued = false;
  const watchedHeaders = new WeakSet();
  const headerResize = new ResizeObserver(() => schedule());
  function token() {
    try {
      for (let i=0;i<localStorage.length;i++) {
        const key=localStorage.key(i);
        if (!key || !key.includes('-auth-token')) continue;
        const value=JSON.parse(localStorage.getItem(key)||'null');
        const session=value?.access_token?value:value?.currentSession;
        if(session?.access_token) return session.access_token;
      }
    } catch (_) {}
    return null;
  }
  function node(tag,text,className) {
    const e=document.createElement(tag);
    if(text!==undefined) e.textContent=text;
    if(className) e.className=className;
    return e;
  }
  function message(state,text,retry=false) {
    const p=node('div',text,'cras-reschedule-message');
    if(retry){const button=node('button','Tentar novamente');button.type='button';button.addEventListener('click',()=>load(state,true));p.append(document.createElement('br'),button);}
    state.list.replaceChildren(p);
  }
  async function load(state,force=false) {
    const date=state.input.value;
    if(!force && state.date===date)return;
    state.date=date;
    state.abort?.abort();
    const generation=++state.generation;
    state.title.textContent='Atendimentos de '+(/^\d{4}-\d{2}-\d{2}$/.test(date)?date.split('-').reverse().join('/'):'nova data');
    state.count.textContent='';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){message(state,'Escolha a nova data para consultar os atendimentos.');return;}
    const access=token();
    if(!access){message(state,'Sua sessão não está disponível. Entre novamente para consultar os atendimentos.');return;}
    message(state,'Carregando atendimentos…');
    const controller=new AbortController();state.abort=controller;
    const deadline=setTimeout(()=>controller.abort(),15000);
    try {
      const select='id,data,horario,status,usuario:usuarios!atendimentos_usuario_id_fkey(nome),tipo:tipos_atendimento(nome),profissional:profissionais(nome)';
      const response=await fetch(BASE+'/rest/v1/atendimentos?select='+encodeURIComponent(select)+'&data=eq.'+encodeURIComponent(date)+'&order=horario.asc&limit=1000',{signal:controller.signal,headers:{apikey:KEY,Authorization:'Bearer '+access,Accept:'application/json'}});
      if(!response.ok)throw new Error('Consulta indisponível ('+response.status+').');
      const rows=await response.json();
      if(generation!==state.generation||!state.panel.isConnected)return;
      if(!Array.isArray(rows))throw new Error('Resposta inválida.');
      const labels={agendado:'Agendado',realizado:'Atendido',em_atendimento:'Em atendimento',faltou:'Faltou',cancelado:'Cancelado'};
      state.count.textContent=rows.length+' atendimento'+(rows.length===1?'':'s')+' nesta data'+(rows.length===1000?' (limite da consulta)':'');
      if(!rows.length){message(state,'Nenhum atendimento encontrado para esta data.');return;}
      state.list.replaceChildren(...rows.map(row=>{
        const item=node('div',undefined,'cras-reschedule-row');
        const time=node('time',String(row.horario||'—').slice(0,5));
        const info=node('div');info.append(node('strong',row.usuario?.nome||'Cidadão não informado'),node('small',[row.tipo?.nome,row.profissional?.nome].filter(Boolean).join(' · ')||'Serviço não informado'),node('em',labels[row.status]||row.status||'Situação não informada'));
        item.append(time,info);return item;
      }));
    } catch(error){
      if(generation===state.generation&&state.panel.isConnected)message(state,'Não foi possível consultar os atendimentos. Verifique a conexão e tente novamente.',true);
    } finally {clearTimeout(deadline);}
  }
  function scan() {
    document.querySelectorAll('main.cras-workspace').forEach(main => {
      const header = main.querySelector('header');
      if (header && !watchedHeaders.has(header)) { watchedHeaders.add(header); headerResize.observe(header); }
      const offset = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().height : 0;
      const value = offset + 'px';
      if (main.style.getPropertyValue('--cras-agenda-sticky-top') !== value) main.style.setProperty('--cras-agenda-sticky-top', value);
    });
    document.querySelectorAll('[role="dialog"]').forEach(dialog=>{
      const heading=dialog.querySelector('h2');
      if(heading?.textContent.trim()!=='Remarcar Atendimento')return;
      const input=dialog.querySelector('input[type="date"]');
      if(!input)return;
      let state=states.get(dialog);
      if(!state){
        const form=input.closest('.space-y-4');
        if(!form)return;
        const modal=dialog.firstElementChild;modal.classList.add('cras-reschedule-modal');
        const columns=node('div',undefined,'cras-reschedule-columns');form.before(columns);columns.append(form);
        const panel=node('section',undefined,'cras-reschedule-appointments');panel.setAttribute('aria-label','Atendimentos na nova data');
        const title=node('h3','Atendimentos na nova data');const count=node('p','', 'cras-reschedule-count');
        const list=node('div',undefined,'cras-reschedule-rows');list.setAttribute('role','status');list.setAttribute('aria-live','polite');
        panel.append(title,count,list);columns.append(panel);
        state={input,panel,title,count,list,date:null,generation:0,abort:null};states.set(dialog,state);
        window.CRASAgendaDates?.validate(input);
        const changed=()=>load(state);input.addEventListener('input',changed);input.addEventListener('change',changed);
      }
      load(state);
    });
  }
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});}
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  schedule();
})();
