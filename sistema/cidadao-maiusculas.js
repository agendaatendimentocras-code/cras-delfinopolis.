(() => {
  'use strict';
  const fields=new Set(['nome','nome_mae','endereco','bairro','cidade']);
  const labels=new Set(['nome','nome do cidadão','nome do cidadao','nome da mãe','nome da mae','endereço','endereco','bairro','cidade']);
  const upper=v=>v.toLocaleUpperCase('pt-BR');
  function applicable(input){
    if(!(input instanceof HTMLInputElement)||!['text','search'].includes(input.type))return false;
    if(!location.pathname.startsWith('/cidadaos'))return false;
    const dialog=input.closest('[role="dialog"]');
    if(dialog&&!/^(Novo|Editar) Cidadão$/.test(dialog.querySelector('h2')?.textContent.trim()||''))return false;
    if(!dialog&&location.pathname!=='/cidadaos/importar')return false;
    const label=input.id?document.querySelector('label[for="'+CSS.escape(input.id)+'"]'):null;
    const text=(label?.textContent||input.parentElement?.querySelector('label')?.textContent||'').replace(/\*/g,'').trim().toLocaleLowerCase('pt-BR');
    return labels.has(text);
  }
  function convert(input){
    if(!applicable(input))return false;
    const old=input.value,value=upper(old);if(old===value)return false;
    const start=input.selectionStart,end=input.selectionEnd,direction=input.selectionDirection;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,value);
    if(start!==null&&end!==null)try{input.setSelectionRange(upper(old.slice(0,start)).length,upper(old.slice(0,end)).length,direction||'none');}catch(_){}
    return true;
  }
  document.addEventListener('input',e=>{if(!e.isComposing)convert(e.target);},true);
  document.addEventListener('compositionend',e=>{if(convert(e.target))e.target.dispatchEvent(new Event('input',{bubbles:true}));},true);
  document.addEventListener('change',e=>convert(e.target),true);
  document.addEventListener('focusout',e=>{if(convert(e.target))e.target.dispatchEvent(new Event('input',{bubbles:true}));},true);
  function normalize(row){
    if(!row||typeof row!=='object'||Array.isArray(row))return row;
    const copy={...row};for(const key of fields)if(typeof copy[key]==='string')copy[key]=upper(copy[key]);return copy;
  }
  const original=window.fetch;
  window.fetch=async function(input,init){
    const url=typeof input==='string'?input:input instanceof URL?input.href:input?.url;
    const method=(init?.method||input?.method||'GET').toUpperCase();
    let target=false;try{const u=new URL(url,location.href);target=u.hostname==='tizruuquhhpmykkjsmpn.supabase.co'&&u.pathname==='/rest/v1/usuarios'&&['POST','PATCH'].includes(method);}catch(_){}
    if(!target)return original.call(this,input,init);
    const options={...init};let body=options.body;
    if(body===undefined&&input instanceof Request)body=await input.clone().text();
    if(typeof body==='string'){
      try{const data=JSON.parse(body);options.body=JSON.stringify(Array.isArray(data)?data.map(normalize):normalize(data));}catch(_){}
    }
    return original.call(this,input,options);
  };
})();
