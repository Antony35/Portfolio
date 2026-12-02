const r=document.documentElement,q=new URLSearchParams(location.search).get('theme');
let t=q;try{t=q||localStorage.theme}catch{}
r.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
addEventListener('DOMContentLoaded',()=>{
 const sync=()=>document.querySelectorAll('[data-toggle]').forEach(b=>{b.setAttribute('aria-pressed',r.dataset.theme=='dark');b.setAttribute('aria-label',r.dataset.theme=='dark'?'Passer en thème clair':'Passer en thème sombre')});
 document.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{r.dataset.theme=r.dataset.theme=='dark'?'light':'dark';try{localStorage.theme=r.dataset.theme}catch{}sync()});sync()})
