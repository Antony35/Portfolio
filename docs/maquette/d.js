const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* écriture rapide : le texte reste entier dans la page, seule sa couleur est masquée */
if(window.Highlight&&CSS.highlights&&!calm){const wait=new Highlight,caret=new Highlight;CSS.highlights.set('wait',wait);CSS.highlights.set('caret',caret);
 const els=$$('h1,h2,h3,main .hero p,.say p,.pj p,#cv p,#contact .l p').filter(e=>!e.closest('.frame'));
 const st=new Map(els.map(e=>{const n=e.firstChild,r=new Range;r.selectNodeContents(e);wait.add(r);return[e,{n,r,len:n.data.length}]}));
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);const s=st.get(x.target),head=/^H/.test(x.target.tagName),cps=head?60:260,delay=head?0:350;let t0;
  const c=new Range;const step=t=>{t0??=t+delay;const i=Math.min(s.len,Math.max(0,Math.floor((t-t0)/1000*cps)));s.r.setStart(s.n,i);
   if(i>=s.len){wait.delete(s.r);caret.delete(c);return}
   if(t>=t0){c.setStart(s.n,i);c.setEnd(s.n,i+1);caret.add(c)}requestAnimationFrame(step)};requestAnimationFrame(step)}),{rootMargin:'0px 0px -12% 0px'});
 els.forEach(e=>io.observe(e))}
/* le fil */
const main=$('main'),svg=$('#wire'),off=$('.off',svg),on=$('.on',svg);let knots=[],total=0,cur=0,target=0;
const box=e=>{const a=e.getBoundingClientRect(),m=main.getBoundingClientRect();return{l:a.left-m.left,r:a.right-m.left,t:a.top-m.top,b:a.bottom-m.top}};
function layout(){const h=box($('.sw svg')),W=box($('.hero')),s=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--x')),L=W.l+s,R=W.r-s,x0=h.l+(h.r-h.l)*20/480,y0=h.b,pr=box($('#projets')),cv=box($('#cv')),end=box($('#end')),wide=innerWidth>820;
 const yA=W.b+10,p=[[x0,y0],[x0,yA],[L,yA]];if(wide)p.push([L,pr.t+40],[R,pr.t+40],[R,cv.t+10],[L,cv.t+10]);const ye=(end.t+end.b)/2;p.push([L,ye],[end.l+(end.r-end.l)*.17,ye]);
 const d='M'+p.map(q=>q.join(' ')).join('L');off.setAttribute('d',d);on.setAttribute('d',d);
 const D=130;knots=[[p[0][1],0]];let len=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],seg=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);len+=seg;knots.push([b[1]+(a[1]==b[1]?D:0),len])}
 for(let i=1;i<knots.length;i++)if(knots[i][0]<=knots[i-1][0])knots[i][0]=knots[i-1][0]+1;
 total=len;on.style.strokeDasharray=total+' '+total;scroll()}
function lenAt(y){if(y<=knots[0][0])return 0;for(let i=1;i<knots.length;i++){const[a,la]=knots[i-1],[b,lb]=knots[i];if(y<=b)return la+(lb-la)*(y-a)/(b-a)}return total}
let line=0,busy=false;
function scroll(){const m=document.documentElement.scrollHeight-innerHeight,k=m>0?scrollY/m:0,view=innerHeight*(.6+.4*k**6);line=view;target=lenAt(scrollY+view-(main.getBoundingClientRect().top+scrollY));
 $$('.lightable').forEach(a=>{const n=$('.node',a).getBoundingClientRect();a.classList.toggle('lit',n.top+16<view)});
 $$('.panel').forEach(e=>{const r=e.getBoundingClientRect();let p=(innerHeight*.62-r.top)/(innerHeight*.5);p=calm?1:Math.min(1,Math.max(0,p));e.style.setProperty('--p',p.toFixed(3))});
 if(!busy){busy=true;requestAnimationFrame(tick)}}
function tick(){cur+=calm?target-cur:(target-cur)*.16;if(Math.abs(target-cur)<.5)cur=target;on.style.strokeDashoffset=total-cur;if(cur!=target)requestAnimationFrame(tick);else busy=false}
addEventListener('scroll',scroll,{passive:true});new ResizeObserver(layout).observe(main);addEventListener('load',layout);document.fonts.ready.then(layout);
$('form').onsubmit=e=>{e.preventDefault();document.body.classList.add('sent');$('#ok').textContent='Message envoyé. Je vous réponds par email. (Maquette : rien n’est parti.)'};
$('#hb').onclick=e=>{const v=document.body.classList.toggle('halo-on');e.target.setAttribute('aria-pressed',v)};
