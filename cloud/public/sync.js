(() => {
  'use strict';
  const KEY='packlist:v1', META='packlist:cloud:v1';
  let meta;try{meta=JSON.parse(localStorage.getItem(META)||'null');}catch{}
  if(!meta||!Number.isSafeInteger(meta.revision)||meta.revision<0)meta={revision:0,pending:!!localStorage.getItem(KEY)};
  let initialized=false, loading, sending=false, timer, conflict=false;
  const bar=document.createElement('div');
  bar.style='position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147483646;background:#a6442b;color:white;border-radius:10px;padding:8px 12px;font:12px system-ui;display:flex;gap:8px;align-items:center;max-width:90vw;box-shadow:0 2px 8px #38292122';
  const label=document.createElement('span'),button=document.createElement('button');
  button.textContent='Retry';button.style='border:0;border-radius:8px;padding:5px 8px;font:inherit';button.hidden=true;
  bar.append(label,button);document.addEventListener('DOMContentLoaded',()=>document.body.append(bar));
  const status=(text,retry=false)=>{label.textContent=text;button.hidden=!retry;bar.className='packwell-sync'+(['Cloud sync connected','Saved to cloud'].includes(text)?' packwell-sync-quiet':'');};
  const persist=()=>localStorage.setItem(META,JSON.stringify(meta));
  async function api(method='GET',body) {
    const response=await fetch('/api/state',{method,credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
    if(response.status===409){conflict=true;showConflict();throw Error('conflict');}
    if(!response.ok || !response.headers.get('content-type')?.includes('application/json'))throw Error('unavailable');
    return response.json();
  }
  function download(value,name) {
    const blob=new Blob([value],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  function showConflict() {
    status('Sync paused: newer changes on another device.');
    if(document.querySelector('#packlist-conflict'))return;
    const dialog=document.createElement('dialog');dialog.id='packlist-conflict';dialog.style='max-width:360px;border:1px solid #dee6dc;border-radius:18px;padding:24px;font:16px system-ui;color:#16372d';
    const heading=document.createElement('h2');heading.textContent='Choose which changes to keep';
    const text=document.createElement('p');text.textContent='Another device saved a newer version. Download this device’s backup before switching to the cloud version.';
    dialog.append(heading,text);
    function action(text,fn){const b=document.createElement('button');b.textContent=text;b.style='padding:10px;margin:4px;border-radius:8px;border:1px solid #dee6dc';b.onclick=fn;dialog.append(b);}
    action('Download this device’s backup',()=>download(JSON.stringify({format:'packlist-backup',version:1,state:JSON.parse(localStorage.getItem(KEY))}),'packlist-device-backup.json'));
    action('Use cloud version',async()=>{try{const remote=await api();localStorage.setItem('packlist:before-cloud-replace',localStorage.getItem(KEY)||'null');localStorage.setItem(KEY,JSON.stringify(remote.state));meta={revision:remote.revision,pending:false};persist();location.reload();}catch{status('Could not reach cloud. Your changes are on this device.',true);}});
    action('Keep this device’s version',async()=>{if(!confirm('Replace the cloud version with this device’s changes?'))return;try{const remote=await api();meta.revision=remote.revision;meta.pending=true;persist();conflict=false;dialog.remove();await flush();}catch{status('Could not reach cloud. Your changes are on this device.',true);}});
    document.body.append(dialog);dialog.showModal();
  }
  async function load() {
    status('Connecting to private sync…');
    try {
      const remote=await api();
      const local=localStorage.getItem(KEY);
      if(meta.pending && local){
        if(meta.revision!==remote.revision){conflict=true;queueMicrotask(showConflict);}
      }else if(remote.state){localStorage.setItem(KEY,JSON.stringify(remote.state));meta={revision:remote.revision,pending:false};persist();}
      else {meta.revision=0;persist();}
      initialized=true;
      if(!conflict)status(meta.pending?'Changes waiting to sync':'Cloud sync connected');
      return localStorage.getItem(KEY);
    }catch {status('Offline — changes stay on this device',true);return localStorage.getItem(KEY);}
  }
  async function flush() {
    if(sending||conflict||!meta.pending)return;
    if(!initialized){status('Saved on this device — reload to reconnect',true);return;}
    sending=true;status('Saving to cloud…');
    const snapshot=localStorage.getItem(KEY);
    try{
      const result=await api('PUT',{revision:meta.revision,state:JSON.parse(snapshot)});
      meta.revision=result.revision;meta.pending=localStorage.getItem(KEY)!==snapshot;persist();status(meta.pending?'Saving changes…':'Saved to cloud');
    }catch {if(!conflict)status('Saved on this device — cloud sync pending',true);}
    finally{sending=false;}
    if(meta.pending&&!conflict){clearTimeout(timer);timer=setTimeout(flush,10000);}
  }
  globalThis.packlistSync={
    getItem(){return loading ||= load();},
    async setItem(value){
      if(localStorage.getItem(KEY)!==value){localStorage.setItem(KEY,value);meta.pending=true;persist();}
      if(meta.pending){clearTimeout(timer);timer=setTimeout(flush,750);}
    }
  };
  button.onclick=()=>{if(!initialized)location.reload();else flush();};
  window.addEventListener('online',()=>{if(!initialized){status('Connection restored — reload to sync');button.hidden=false;button.textContent='Reload';button.onclick=()=>location.reload();}else flush();});
  // Foreground checks avoid overwriting changes saved on another device.
  window.addEventListener('focus',async()=>{
    if(!initialized||sending||conflict)return;
    if(meta.pending){flush();return;}
    try{const remote=await api();if(remote.revision!==meta.revision){status('New cloud changes — reload to see them');button.textContent='Reload';button.hidden=false;button.onclick=()=>location.reload();}}catch{}
  });
})();
