let S=null;try{S=JSON.parse(localStorage.getItem('loka'));}catch{}
const forget=()=>{try{localStorage.removeItem('loka');}catch{}location.reload();};
async function open(){
  $('start').hidden=true;$('chat').hidden=false;$('reset').hidden=false;
  const load=async()=>{try{(await call('/api/messages',S.token)).forEach(m=>bubble(m,'customer'));}catch(e){if(e.status===401)forget();else note(e.message);}};
  composer(()=>S.token,()=>null,'customer');await load();live(S.token,m=>bubble(m,'customer'),load);
}
$('start').onsubmit=async e=>{e.preventDefault();
  try{S=await call('/api/session',null,{method:'POST',body:JSON.stringify({name:$('name').value})});
    try{localStorage.setItem('loka',JSON.stringify(S));}catch{}open();}
  catch(err){alert(err.message);}};
$('reset').onclick=forget;
if(S)open();
