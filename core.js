const API=(window.API_BASE||'').replace(/\/$/,'');
const $=id=>document.getElementById(id);
const I={clip:'M8 12l6-6a3 3 0 014 4l-8 8a5 5 0 01-7-7l8-8',mic:'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3',send:'M4 12l16-8-6 16-3-6z'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
function note(t){$('note').textContent=t||'';}
async function call(path,token,opt={}){
  const h={...(token&&{Authorization:'Bearer '+token}),...opt.headers};
  const r=await fetch(API+path,{...opt,headers:h});const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(d.error||'Server tidak bisa dihubungi'),{status:r.status});return d;
}
function bubble(m,me){
  if($('m'+m.id))return;
  const d=document.createElement('div');d.id='m'+m.id;d.className='msg'+(m.sender===me?' mine':'');
  if(m.media){const t=m.mime.split('/')[0],tag={image:'img',video:'video',audio:'audio'}[t]||'a',el=document.createElement(tag);
    if(tag==='a'){el.href=API+'/media/'+m.media;el.target='_blank';el.textContent=m.body;}
    else{el.src=API+'/media/'+m.media;el.alt=m.body;if(tag!=='img')el.controls=true;}
    d.append(el);}else d.append(m.body);
  const s=document.createElement('small');s.textContent=(m.sender===me?'':m.name+', ')+new Date(m.created).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
  d.append(s);$('log').append(d);$('log').scrollTop=$('log').scrollHeight;
}
function live(token,onMsg,onOpen){
  let ws,stop=false,ping;
  (function go(){ws=new WebSocket(API.replace(/^http/,'ws')+'/ws?token='+token);
    ws.onopen=()=>{note('');onOpen();ping=setInterval(()=>ws.send('p'),30000);};
    ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)onMsg(m);};
    ws.onclose=()=>{clearInterval(ping);if(!stop){note('Menyambungkan ulang…');setTimeout(go,3000);}};})();
  return()=>{stop=true;ws.close();};
}
function composer(getToken,getConv,me){
  $('clip').innerHTML=icon('clip');$('mic').innerHTML=icon('mic');$('send').innerHTML=icon('send');
  const path=p=>p+(getConv()?'?conv='+getConv():'');
  const run=async f=>{try{note('Mengirim…');bubble(await f(),me);note('');return true;}catch(e){note(e.message);return false;}};
  const upload=(blob,name)=>run(()=>call(path('/api/media'),getToken(),{method:'POST',body:blob,headers:{'Content-Type':blob.type,'X-File-Name':encodeURIComponent(name)}}));
  const send=async()=>{const t=$('text').value.trim();if(!t)return;
    $('send').disabled=true;if(await run(()=>call(path('/api/messages'),getToken(),{method:'POST',body:JSON.stringify({body:t})})))$('text').value='';$('send').disabled=false;};
  $('send').onclick=send;$('text').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}};
  $('clip').onclick=()=>$('file').click();
  $('file').onchange=()=>{const f=$('file').files[0];if(f)upload(f,f.name);$('file').value='';};
  let rec;
  $('mic').onclick=async()=>{
    if(rec){rec.stop();return;}
    try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];
      rec=new MediaRecorder(stream);rec.ondataavailable=e=>parts.push(e.data);
      rec.onstop=()=>{const type=rec.mimeType.split(';')[0];rec=null;$('mic').classList.remove('rec');stream.getTracks().forEach(t=>t.stop());upload(new Blob(parts,{type}),'Pesan suara');};
      rec.start();$('mic').classList.add('rec');note('Merekam. Ketuk mikrofon lagi untuk mengirim.');
    }catch{note('Mikrofon tidak bisa dipakai. Periksa izin mikrofon.');}
  };
}
