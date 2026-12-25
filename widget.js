(()=>{const base=new URL('.',document.currentScript.src).href;
const b=document.createElement('button'),f=document.createElement('iframe');
b.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 5h16v11H9l-5 4z"/></svg>';
b.setAttribute('aria-label','Buka chat');
b.style.cssText='position:fixed;right:16px;bottom:16px;width:56px;height:56px;border-radius:50%;border:0;background:#0b6e5f;cursor:pointer;z-index:99999';
f.title='LokaWeb Chat';f.allow='microphone';f.hidden=true;
f.style.cssText='position:fixed;right:16px;bottom:84px;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100dvh - 110px));border:1px solid #cfdcd8;border-radius:16px;z-index:99999;background:#fff';
b.onclick=()=>{if(!f.src)f.src=base+'index.html';f.hidden=!f.hidden;};
document.body.append(f,b);})();
