/* NibbleNotch: het app-paneel voor de website. Uitleg in LEESMIJ.md. Eén globaal: NN. */
(function(){
'use strict';

/* ---------- gereedschap ---------- */
const $=(s,r)=>r.querySelector(s),$$=(s,r)=>[...r.querySelectorAll(s)],f1=n=>+n.toFixed(1),f2=n=>+n.toFixed(2),f3=n=>+n.toFixed(3);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const still=matchMedia('(prefers-reduced-motion:reduce)');
const nl=n=>String(f1(n)),punt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,','),pad=n=>String(n).padStart(2,'0');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const zeg=(el,t)=>{if(el.textContent!==t)el.textContent=t};

/* veren; de lus stopt als er niets beweegt */
const live=new Set(),vuil=new Set();let raf=0,last=0;
const spoel=()=>{for(const p of [...vuil]){vuil.delete(p);p.paint()}};
const start=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tik)}};
function tik(t){const dt=clamp((t-last)/1000,0,.032);last=t;
  for(const s of [...live]){for(let n=0;n<6;n++){s.v+=(s.K*(s.to-s.x)-s.C*s.v)*dt/6;s.x+=s.v*dt/6}if(Math.abs(s.to-s.x)<s.eps&&Math.abs(s.v)<s.eps*20){s.x=s.to;s.v=0;live.delete(s)}s.cb(s.x)}
  spoel();raf=live.size?requestAnimationFrame(tik):0}
const veer=(x,cb,K=360,C=28,eps=.002)=>({x,to:x,v:0,eps,cb,K,C,
  go(to){this.to=to;if(still.matches){this.x=to;this.v=0;live.delete(this);cb(to);spoel();return}live.add(this);start()},
  set(x){this.x=this.to=x;this.v=0;live.delete(this);cb(x)}});

/* ---------- rollende cijfers ---------- */
let BR={};const cx2=document.createElement('canvas').getContext('2d'),GROOT='900 100px "Sofia Sans Extra Condensed","Arial Narrow",Impact,sans-serif';
const breed=(c,font,ls=0)=>c?(BR[font+c]??=(cx2.font=font,cx2.measureText(c).width/100))+ls:0;
// één vak: van teken a naar teken b, f van 0 tot 1
function vak(s,a,b,f,el){if(!a!==!b){const c=a||b;vak(s,c,c,0,el);s.style.opacity=f2(b?f:1-f);if(el._f)s.style.width=f3(breed(c,el._f,el._ls)*(b?f:1-f))+'em';return}
  s.style.opacity='';const d=/\d/.test(a)&&/\d/.test(b),k=d?'d':a===b?'c'+a:'x'+a+'\n'+b;
  if(s._k!==k){const was=s._k;s._k=k;s.innerHTML='<i></i>';s.firstChild.textContent=d?'0\n1\n2\n3\n4\n5\n6\n7\n8\n9':a===b?a:(a||' ')+'\n'+(b||' ');if(d&&was===undefined){s.firstChild.style.transform='translateY(0)';s.offsetWidth}}
  s.firstChild.style.transform=d?`translateY(${f2(-mix(+a,+b,f)*10)}%)`:a===b?'':`translateY(${f2(-f*50)}%)`;
  if(el._f)s.style.width=f3(mix(breed(a,el._f,el._ls),breed(b,el._f,el._ls),f))+'em'}
function rolbak(el){if(!el._w){el.innerHTML='<span class="nn-rl" aria-hidden="true"></span><span class="nn-sr"></span>';el._w=el.firstChild;el.classList.add('nn-rol');el.classList.toggle('nn-ml',!!el._f)}return el._w}
function rol(el,txt,fast){txt=String(txt);const eerst=!el._w,w=rolbak(el),cs=[...txt];el._t=txt;zeg(el.lastChild,el._stil?'':txt);el.classList.toggle('nn-fast',!!fast);el.classList.remove('nn-strak');
  while(w.children.length>cs.length)w.firstChild.remove();
  while(w.children.length<cs.length){const s=document.createElement('span');if(el._f&&!eerst)s.style.width='0';w.prepend(s);if(el._f&&!eerst)s.offsetWidth}
  cs.forEach((c,i)=>vak(w.children[i],c,c,0,el))}
// traploos: van de ene tekst naar de andere, rechts uitgelijnd
function tussen(el,van,naar,f){van=[...String(van)];naar=[...String(naar)];f=clamp(f,0,1);const w=rolbak(el),n=Math.max(van.length,naar.length);el.classList.add('nn-strak');el._t='';zeg(el.lastChild,el._stil?'':(f<.5?van:naar).join(''));
  while(w.children.length>n)w.firstChild.remove();while(w.children.length<n)w.prepend(document.createElement('span'));
  f=f*f*(3-2*f);for(let i=0;i<n;i++)vak(w.children[i],van[i-n+van.length]||'',naar[i-n+naar.length]||'',f,el)}
function letter(el){if(el._f)return;const c=getComputedStyle(el);el._f=`${c.fontStyle} ${c.fontWeight} 100px ${c.fontFamily}`;el._ls=(parseFloat(c.letterSpacing)||0)/parseFloat(c.fontSize)}

/* ---------- de getallen ---------- */
// Nul is maandag 7 december, 22:57. Alle minuten tellen vanaf daar.
const NU=22*60+57,TW=['15 min','1 hr','5 hr','24 hr'],SG=['Off','15 min','30 min','1 hr'],SGM=[0,15,30,60],DAY=['Mo','Tu','We','Th','Fr','Sa','Su'],DAYA=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DAYF=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// naam, % gebruikt, minuten tot de reset, % per uur voor elk tempo, lengte van de limiet
const LM={c5:{n:'Claude 5h',u:62,r:133,t:[52,31,14,7],w:300},cw:{n:'Claude week',u:48,r:5343,t:[3.1,1.9,1.1,.62],w:10080},x5:{n:'Codex 5h',u:4,r:263,t:[0,0,2,1.5],w:300},xw:{n:'Codex week',u:8,r:6545,t:[0,0,.05,.17],w:10080}};
const COST=[['Today','today',214,[131,68,15]],['7 days','last 7 days',2076,[1310,612,154]],['30 days','last 30 days',7940,[4980,2310,650]]],MOD=['Opus 5.5','Fable 5.2','Sonnet 5.5'];
const KOERS=1.08,FREE=74,GROW=3.4,PROV={an:'Anthropic',oa:'OpenAI',or:'OpenRouter'},EX={an:[9,50],oa:[18,60],or:[12,20]};
const SLEUTELS=()=>[{id:1,p:'an',n:'website',u:41,l:100,k:'7F2k'},{id:2,p:'oa',n:'scripts',u:4,l:25,k:'Qx81'}];
// naam, GB, wat er gebeurt, losse onderdelen
const DK=[['Safe',[['Docker cache',22.6,'Docker makes this again on the next build.'],['Xcode builds',14.1,'Xcode makes this again by itself.'],['Simulators',9.8,'Not started since September.',[['iPhone 16, iOS 25',4.1],['iPad Air, iOS 25',3.2],['Apple Watch, watchOS 25',2.5]]],['npm and pip',7.4,'Downloaded again when you need it.'],['Worktrees',6.1,'All merged into main.',[['feature/login',1.4],['chore/deps',1.2],['feature/export',1.1],['bug/safari',.9],['spike/cache',.8],['feature/mail',.7]]]]],
 ['Check these first',[['Docker images',18.3,'No container uses them now.',[['ml-notebook',11.2],['old-website',4.6],['postgres:15',2.5]]],['Unity',16.4,'App, not opened since April.'],['Android emulator',11.2,'Pixel 6, not started since July.'],['Downloads',8.9,'Three installers.',[['Unity-Installer.dmg',4.2],['Xcode-26.xip',3.1],['Android-Studio.dmg',1.6]]]]]];

const dagNr=m=>Math.floor((NU+Math.round(m))/1440),dagI=m=>(dagNr(m)%7+7)%7;
const hm=m=>{const t=((NU+Math.round(m))%1440+1440)%1440;return pad(Math.floor(t/60))+':'+pad(t%60)};
// like the app: '1 hr, 13 min', or narrow '1h 13m'
const dur=(m,s)=>{m=Math.max(0,Math.round(m));const u=s?['m','h','d','d']:[' min',' hr',' day',' days'],j=s?' ':', ';if(m<60)return m+u[0];if(m<1440)return Math.floor(m/60)+u[1]+(m%60?j+m%60+u[0]:'');if(m<2880)return '1'+u[2]+(m>=1500?j+Math.floor((m-1440)/60)+u[1]:'');return Math.floor(m/1440)+u[3]};
// '23:25' of minuten
const min=t=>{if(typeof t!=='string')return +t||0;const[h,m]=t.split(':').map(Number);let d=h*60+(m||0)-NU;if(d<-720)d+=1440;return d};

const N='<svg class="nn-n" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M4 0H23.8V10A9.2 9.2 0 0 0 38.2 17.6A9.2 9.2 0 0 0 55.8 17.6A9.2 9.2 0 0 0 70.2 10V.3A34 34 0 0 1 100 34V96a4 4 0 0 1-4 4H65V69a15 15 0 0 0-30 0v31H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z"/></svg>';
const CHEV='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5l4.500 4.500L6 12.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICK='<span class="nn-tk"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const se=(t,r='')=>`<div class="nn-se"><div role="heading" aria-level="4">${t}</div>${r}</div>`;
const combo=e=>{const k=/^Key[A-Z]$|^Digit\d$/.test(e.code||'')?e.code.slice(-1):e.code==='Space'?'Space':'';return k&&(e.ctrlKey||e.altKey||e.metaKey)?(e.ctrlKey?'⌃':'')+(e.altKey?'⌥':'')+(e.shiftKey?'⇧':'')+(e.metaKey?'⌘':'')+k:''};
const binnen=el=>el.contains(document.activeElement);

/* ---------- Verbruik ---------- */
const row=(k,c)=>`<div class="nn-rw" data-l="${k}" style="--c:${c}"><div class="nn-af"></div><div class="nn-gp"></div><div class="nn-bn"></div><div class="nn-fl"></div><span class="nn-rs"></span><button type="button" class="nn-hd" role="slider" aria-valuemin="0" aria-valuemax="100"></button></div><div class="nn-ln nn-sy"><span></span><span></span></div>`;
const usage=()=>({big:1,html:`${se('5 hours')}<div class="nn-tl" data-m="300"><div class="nn-ax" aria-hidden="true"></div>${row('c5','#FF5A1F')}${row('x5','#E9D8FF')}</div>${se('Week')}<div class="nn-tl" data-m="6720"><div class="nn-ax" aria-hidden="true"></div>${row('cw','#FF5A1F')}${row('xw','#E9D8FF')}</div>`,
 init(el,B){let drag=null;
  const how=(f,t)=>{const x=Math.round((1-(100-f.u)/((t-B.t)/60)/f.rate)*100);return x>0?x+'% slower':x<0?-x+'% faster':'same pace'};
  this.head=()=>{if(drag){const{k,t}=drag,f=B.lim(k);return{l:`${f.n} lasts until${B.later(t,' ')}`,r:how(f,t),n:hm(t),wt:1,fast:1}}
   const a=B.first();if(!a){const f=B.lim('c5');return{l:'Claude 5h resets at',r:"you'll make it",n:hm(f.r)}}
   if(a.leeg)return{l:`${a.n} is back${B.later(a.r,' ')} at`,r:'in '+dur(Math.floor(a.r-B.t)),n:hm(a.r)};
   return{l:`${a.n} runs out${B.later(a.t,' ')} at`,r:'in '+dur(Math.floor(a.t-B.t)),n:hm(a.t)}};
  const lead=()=>{if(B.tab===1||B.x!==null)B.head()};
  const rows=$$('.nn-rw',el).map(r=>{const k=r.dataset.l,max=+r.closest('.nn-tl').dataset.m,o={k,hold:0,x:0},pc=x=>clamp(x/max*100,0,100),hd=$('.nn-hd',r),bn=$('.nn-bn',r),gp=$('.nn-gp',r),fl=$('.nn-fl',r),af=$('.nn-af',r),rs=$('.nn-rs',r),[a,b]=r.nextElementSibling.children;
   const held=()=>drag&&drag.k===k;
   // x is hoeveel minuten je nog door kunt
   const put=x=>{o.x=x;const R=B.lim(k).r-B.t,e=pc(Math.min(x,R)*(held()?1:B.vul)),q=pc(R);bn.style.width=f2(e)+'%';gp.style.left=f2(e)+'%';gp.style.width=f2(B.lim(k).ok?0:Math.max(0,q-e))+'%';hd.style.left=f2(e)+'%'};
   const end=()=>{const f=B.lim(k);return Math.max(0,Math.min(f.r,f.t)-B.t)};
   o.s=B.veer(0,put,220,26,.5);
   o.say=()=>{const f=B.lim(k),t=held()?drag.t:undefined,q=pc(f.r-B.t),room=(B.T-40)*(1-q/100),idle=!f.rate;
    af.style.left=f2(q)+'%';fl.style.left=`calc(${f2(q)}% - 1px)`;rs.style.left=`calc(${f2(q)}% + 10px)`;zeg(rs,room>105?'reset '+B.clock(f.r):room>72?B.clock(f.r):'');
    r.classList.toggle('nn-dim',idle);const u=`<b>${f.n.split(' ')[0]}</b> ${Math.floor(f.u+1e-6)}% used`;if(o.u!==u)a.innerHTML=o.u=u;
    zeg(b,t!==undefined?`until ${B.clock(t)}`:f.leeg?`out, back ${B.clock(f.r)}`:f.ok?(idle?'not in use now':`lasts until the reset, ${B.clock(f.r)}`):B.T<420?`out ${B.clock(f.t)}`:`out ${B.clock(f.t)}, then ${dur(f.r-f.t,1)} without`);b.className=f.ok?'nn-q':'';
    hd.hidden=f.ok||f.leeg;hd.setAttribute('aria-label',f.n+': how long it should last');hd.setAttribute('aria-valuetext',t!==undefined?`until ${B.when(t).replace('at ','')}, ${how(f,t)}`:'runs out '+B.when(f.t));hd.setAttribute('aria-valuenow',Math.round(pc((t??Math.min(f.t,f.r))-B.t)))};
   // de tijd loopt: alles schuift mee, zonder veer
   o.loop=()=>{const f=B.lim(k);if(held()){if(f.leeg||f.ok)drag=null;else drag.t=clamp(drag.t,B.t+max*.03,f.r)}o.say();const e=held()?drag.t-B.t:end();if(live.has(o.s)){o.s.to=e;put(o.s.x)}else o.s.set(e)};
   o.los=hard=>{const was=held();o.hold=0;if(was)drag=null;o.say();hard?o.s.set(end()):o.s.go(end());if(was){lead();B.meld('sleep',null)}};
   o.naar=(t,jump)=>{const f=B.lim(k);if(f.ok||f.leeg)return;t=clamp(t,B.t+max*.03,f.r);drag={k,t};jump?o.s.set(t-B.t):o.s.go(t-B.t);o.say();lead();B.meld('sleep',t)};
   hd.onpointerdown=e=>{B.los();o.hold=1;hd.setPointerCapture(e.pointerId)};hd.onpointermove=e=>{if(o.hold){const q=r.getBoundingClientRect();o.naar(B.t+(e.clientX-q.left)/q.width*max,1)}};
   hd.onpointerup=hd.onpointercancel=()=>{if(o.hold)o.los()};hd.onblur=()=>{if(held()&&B.hand===k){B.hand='';o.los()}};
   hd.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();e.stopPropagation();B.los();B.hand=k;o.naar((held()?drag.t:B.t+o.s.to)+d*max/60)}};return o});
  // de uren en dagen boven de balken
  const as=$$('.nn-tl',el).map((t,i)=>{const ax=$('.nn-ax',t),max=+t.dataset.m,stap=i?1440:60;let had='';return()=>{const now=NU+B.t,ks=[];for(let k=Math.ceil((now+.01)/stap)*stap;k-now<max;k+=stap)ks.push(k);
   if(ks.join()!==had){had=ks.join();ax.innerHTML=ks.map(k=>`<span>${i?DAY[(k/1440%7+7)%7]:pad(((k/60)%24+24)%24)+':00'}</span>`).join('')}
   ks.forEach((k,n)=>{const p=k-now,s=ax.children[n].style;s.left=f2(i?Math.max(2,p/max*100):p/max*100)+'%';s.opacity=f2(i?clamp(p/40,0,1)*clamp((max-100-p)/300,0,1):clamp((p-12)/16,0,1)*clamp((max-14-p)/16,0,1))})}});
  const oor=()=>{const a=B.first(),v=B.veilig?Math.round(B.veilig()):0,urgent=a&&(a.leeg||a.t-B.t<=60);B.oor(urgent||(a&&!v)?a.leeg?'out':B.clock(a.t):v?v+' GB':Math.floor(B.lim('c5').u)+'%');B.auto=a?a.leeg?`${a.n} is out`:`${a.n} runs out ${B.when(a.t)}`:'Everything lasts until the reset';B.sein()};
  B.loop=()=>{for(const f of as)f();for(const o of rows)o.loop();oor();lead()};
  B.trek=(m,hard)=>{const o=rows[0];if(m===null){for(const x of rows)x.los(hard)}else o.naar(m,1)};
  B.balken=()=>{for(const o of rows)o.s.cb(o.s.x)};
  B.groei=()=>{for(const o of rows){const x=o.s.x*B.vul;o.x=x;o.s.x=x;o.s.go(o.s.to)}};
  const draw=()=>{for(const f of as)f();for(const o of rows){if(!drag||drag.k!==o.k)o.los()}oor();lead()};
  for(const o of rows)o.s.set(0);B.loop();B.subs.push(draw);
  this.enter=()=>{if(drag)return;for(const o of rows)o.s.set(0);draw()}}});

/* ---------- Kosten ---------- */
const cost=()=>({big:1,html:`<div class="nn-tw"></div><div class="nn-md"></div>${se('API keys','<span class="nn-tt"></span>')}<div class="nn-ap"></div>`,
 init(el,B){this.head=()=>({l:"On the API, you'd have paid",r:COST[B.pi][1],n:B.geld(COST[B.pi][2])});
  $('.nn-md',el).innerHTML=MOD.map(m=>`<div class="nn-ln"><span>${m}</span><span class="nn-q"></span></div><div class="nn-br"><i></i></div>`).join('');
  const tw=$('.nn-tw',el),qs=$$('.nn-md .nn-q',el),is=$$('.nn-md .nn-br i',el),ap=$('.nn-ap',el),tt=$('.nn-tt',el);
  B.kiesrij(tw,COST.map(c=>c[0]),()=>B.pi,i=>B.periode(i),'Period');
  const draw=()=>{const p=COST[B.pi][3];p.forEach((x,n)=>{zeg(qs[n],B.geld(x));is[n].style.setProperty('--w',x/p[0]*100+'%')});
   tt.hidden=!B.keys.length;zeg(tt,`${B.geld(B.keys.reduce((s,k)=>s+Math.max(0,k.l-k.u),0))} left`);for(const x of [...ap.children])if(!B.keys.some(k=>k.id==x.dataset.k))x.remove();
   if(!B.keys.length){ap.innerHTML='<p class="nn-q">No keys yet. <button type="button" class="nn-lk">Add one in Settings</button></p>';$('.nn-lk',ap).onclick=()=>{B.go(3);B.panes[3].add()};return}
   B.keys.forEach(({id,p,n,u,l})=>{let e=$(`[data-k="${id}"]`,ap);if(!e){e=document.createElement('div');e.className='nn-ky';e.dataset.k=id;e.innerHTML=`<div class="nn-ln"><span><b class="nn-nn"></b> <span class="nn-q">${PROV[p]}</span></span><b class="nn-ov"><span></span> left</b></div><div class="nn-br"><i style="--w:0%"></i></div><div class="nn-ln nn-q"><span class="nn-us"></span><span class="nn-wh"></span></div>`;ap.append(e);e.offsetWidth}
    const d=Math.floor(l/(u/7)),low=d<31;zeg($('.nn-nn',e),n);rol($('.nn-ov span',e),B.geld(Math.max(0,l-u)));$('.nn-br',e).classList.toggle('nn-w',low);$('.nn-br i',e).style.setProperty('--w',Math.min(100,u/l*100)+'%');zeg($('.nn-us',e),`${B.geld(u)} ${B.T<350?'':'used '}of ${B.geld(l)}`);zeg($('.nn-wh',e),u>=l?'limit reached':low?`runs out around December ${d}`:'enough for December')})};
  draw();B.subs.push(draw)}});

/* ---------- Schijf ---------- */
const disk=()=>({big:1,cls:'nn-dk',html:`<div class="nn-ls"></div><p class="nn-in" aria-live="polite"></p><div class="nn-ft"><button type="button" class="nn-no" hidden>Cancel</button><button type="button" class="nn-go"></button></div>`,
 init(el,B){const ls=$('.nn-ls',el),go=$('.nn-go',el),no=$('.nn-no',el),inn=$('.nn-in',el);let L=[],base=FREE,busy=0,ask=0,hit=null,ronde=0;
  const full=x=>{const d=7+dagNr(Math.floor(B.t))+Math.round((FREE+x)/GROW);return d<=31?'December '+d:d<=62?'January '+(d-31):'February '+(d-62)};
  const leaf=x=>!x.kids&&!x.gone,gb=()=>L.filter(x=>leaf(x)&&x.on).reduce((s,x)=>s+x.gb,0),info=x=>{if(!ask&&!busy)inn.innerHTML=`<b>${x.n}.</b> <span class="nn-q">${x.t}</span>`},size=s=>(Math.round(s)<1?nl(s):Math.round(s))+' GB';
  this.head=()=>{const s=gb();if(s)return{l:'You free',r:Math.round(base+s)+' GB free after this',n:s<10?nl(Math.round(s*10)/10):String(Math.round(s)),u:'GB',wt:true};const v=B.veilig();return{l:'Can go',r:Math.round(base)+' GB free · full by '+full(base-FREE),n:v<10?nl(Math.round(v*10)/10):String(Math.round(v)),u:'GB'}};
  B.veilig=()=>L.filter(x=>leaf(x)&&x.safe).reduce((s,x)=>s+x.gb,0);
  B.schijf=()=>({gekozen:f1(gb()),vrij:Math.round(base),straks:Math.round(base+gb())});
  const mk=(n,g,t,safe,par)=>{const x={n,gb:g,t,safe,par,on:0},e=x.e=document.createElement('div');e.className='nn-it'+(par?' nn-sub':'');e.innerHTML=`<div class="nn-r" role="checkbox" tabindex="0" aria-label="${n}, ${nl(g)} GB. ${t}"><i style="--w:${par?100:f1(Math.max(30,g/22.6*100))}%"></i>${TICK}<span class="nn-nm">${n}</span><span class="nn-g">${nl(g)} GB</span></div>`;x.r=$('.nn-r',e);x.r._x=x;L.push(x);return x};
  const up=x=>{if(x.kids)x.on=x.kids.every(k=>k.gone||k.on)?1:0},put=(x,on)=>{if(x.kids)x.kids.forEach(k=>{if(!k.gone)k.on=on});x.on=on;if(x.par)up(x.par)},set=(x,on)=>{if(busy||x.gone)return;ask=0;put(x,on);info(x);draw()};
  const tops=()=>L.filter(x=>!x.gone&&x.on&&!(x.par&&x.par.on)),risk=()=>tops().filter(x=>!x.safe).map(x=>x.n);
  let wasGb=0;
  const draw=()=>{for(const x of L){const part=x.kids&&!x.on&&x.kids.some(k=>k.on&&!k.gone);x.r.classList.toggle('nn-y',!!x.on);x.r.classList.toggle('nn-pt',!!part);x.r.setAttribute('aria-checked',part?'mixed':!!x.on)}
   const s=gb(),sf=$('.nn-sf',ls),safe=L.filter(x=>x.safe&&leaf(x));if(sf)zeg(sf,safe.length&&safe.every(x=>x.on)?'Select none':'Select all');no.hidden=!ask;go.disabled=!!busy||!s;zeg(go,s?`Delete ${size(s)}`:'Nothing selected');if(B.tab===0||B.x!==null)B.head();if(s!==wasGb){wasGb=s;B.meld('kies',f1(s))}};
  const hint=t=>inn.innerHTML=`<span class="nn-q">${t}</span>`;
  const build=B.bouw=()=>{ronde++;ls.innerHTML='';ls.scrollTop=0;L=[];base=FREE;busy=ask=0;DK.forEach(([h,its],gi)=>{const g=document.createElement('div');g.className='nn-gr';g.setAttribute('role','group');g.setAttribute('aria-label',h);g.innerHTML=se(h,gi?'':'<button type="button" class="nn-lk nn-sf"></button>');ls.append(g);
    its.forEach(([n,w,t,kids])=>{const x=mk(n,w,t,!gi);g.append(x.e);if(kids){const c=x.c=document.createElement('button');c.type='button';c.className='nn-cv';c.setAttribute('aria-label','Items in '+n);c.setAttribute('aria-expanded',false);c.innerHTML=CHEV;const bx=document.createElement('div');bx.className='nn-kids';bx.hidden=true;x.kids=kids.map(([kn,kg])=>{const k=mk(kn,kg,t,!gi,x);bx.append(k.e);return k});
     c.onclick=()=>{const o=bx.hidden;bx.hidden=!o;c.setAttribute('aria-expanded',o);B.fit();if(o)ls.scrollTop=Math.max(ls.scrollTop,x.e.offsetTop+x.e.offsetHeight-ls.offsetTop-ls.clientHeight+4)};x.e.prepend(c);x.e.append(bx)}})});
   $('.nn-sf',ls).onclick=()=>{if(busy)return;ask=0;const on=L.filter(x=>x.safe&&leaf(x)).every(x=>x.on)?0:1;L.forEach(x=>{if(x.safe&&!x.par&&!x.gone)put(x,on)});draw()};hint(`Growing ${nl(GROW)} GB a day. Tick what can go.`);draw()};
  // klik er een aan, of houd vast en ga over meerdere regels
  let sw=null;ls.addEventListener('pointerdown',e=>{const r=e.target.closest('.nn-r');if(!r||e.pointerType==='touch'||e.button)return;hit=r;sw={on:r._x.on?0:1,seen:new Set([r])};set(r._x,sw.on);e.preventDefault();r.focus({preventScroll:true});try{ls.setPointerCapture(e.pointerId)}catch(_){}});
  ls.addEventListener('pointermove',e=>{if(!sw)return;const t=document.elementFromPoint(e.clientX,e.clientY),r=t&&t.closest&&t.closest('.nn-r');if(r&&ls.contains(r)&&!sw.seen.has(r)){sw.seen.add(r);set(r._x,sw.on)}});for(const t of ['pointerup','pointercancel'])ls.addEventListener(t,()=>sw=null);
  ls.addEventListener('click',e=>{const r=e.target.closest('.nn-r'),h=hit;hit=null;if(r&&!h)set(r._x,r._x.on?0:1)});
  ls.addEventListener('keydown',e=>{const r=e.target.closest('.nn-r');if(!r)return;const x=r._x,k=e.key;if(k===' '||k==='Enter'){e.preventDefault();set(x,x.on?0:1)}else if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();const a=$$('.nn-r',ls).filter(y=>y.offsetParent),n=a[a.indexOf(r)+(k==='ArrowDown'?1:-1)];n&&n.focus()}else if((k==='ArrowRight'||k==='ArrowLeft')&&x.c&&(x.c.getAttribute('aria-expanded')==='true')===(k==='ArrowLeft')){e.preventDefault();x.c.click()}});
  for(const t of ['pointerover','focusin'])ls.addEventListener(t,e=>{const r=e.target.closest('.nn-r');if(r)info(r._x)});
  const cancel=()=>{ask=0;hint('Tick what can go.');draw();go.focus({preventScroll:true})};no.onclick=cancel;$('.nn-ft',el).onkeydown=e=>{if(e.key==='Escape'&&ask){e.stopPropagation();cancel()}};
  const weg=B.weg=()=>{const s=gb();if(busy||!s)return;const t=tops(),wait=still.matches?0:130,r=ronde,had=binnen(el);ask=0;busy=1;draw();t.forEach((x,n)=>B.wacht(()=>x.e.classList.add('nn-bye'),n*wait));
   const klaar=()=>{if(r!==ronde)return;t.forEach(x=>{x.e.style.display='none';x.gone=1;x.on=0;(x.kids||[]).forEach(k=>{k.gone=1;k.on=0})});for(const x of L)if(x.kids&&!x.gone){x.on=0;zeg($('.nn-g',x.r),nl(x.kids.filter(k=>!k.gone).reduce((a,k)=>a+k.gb,0))+' GB')}$$('.nn-gr',ls).forEach((g,i)=>{g.hidden=!L.some(x=>!x.par&&!x.gone&&x.safe===!i)});busy=0;base+=s;inn.innerHTML=`<b>${size(s)} deleted.</b> <span class="nn-q">${L.some(leaf)?'You can pick more right away.':'Nothing left to clean up.'}</span>`;draw();B.fit();
    const f=$$('.nn-r',ls).find(y=>y.offsetParent);if(f&&had){const keep=inn.innerHTML;f.focus({preventScroll:true});inn.innerHTML=keep}B.meld('verwijderd',f1(s))};
   still.matches?klaar():B.wacht(klaar,t.length*wait+420)};
  go.onclick=()=>{if(busy)return;const s=gb(),rk=risk();if(!s)return;
   if(rk.length&&!ask){ask=1;const t=rk.length>3?`${rk.slice(0,2).join(', ')} and ${rk.length-2} more`:rk.length>1?rk.slice(0,-1).join(', ')+' and '+rk.at(-1):rk[0];inn.innerHTML=`<b>This won't come back on its own: ${t}.</b>`;draw();no.focus({preventScroll:true});return}weg()};
  B.kies=wat=>{if(busy)return;const namen=wat==='alles'?L.filter(x=>!x.par).map(x=>x.n):wat==='veilig'?L.filter(x=>x.safe&&!x.par).map(x=>x.n):[].concat(wat||[]),wil=new Set(namen.map(n=>String(n).toLowerCase())),oud=new Set(L.filter(x=>x.on));
   for(const x of L)x.on=0;for(const x of L)if(!x.gone&&wil.has(x.n.toLowerCase()))put(x,1);
   const nieuw=L.filter(x=>x.on&&!oud.has(x)&&wil.has(x.n.toLowerCase())).pop();if(nieuw)ask=0,info(nieuw);else if([...oud].every(x=>x.on))return;else ask=0;if(!L.some(x=>x.on))hint('Tick what can go.');draw()};
  build()}});

/* ---------- Instellingen ---------- */
const prefs=()=>({html:`<div class="nn-v1">${se('Forecast with the pace of the last')}<div class="nn-s1"></div><p class="nn-q nn-out" aria-live="polite"></p>${se('Heads-up when this much time is left')}<div class="nn-s2"></div>${se('Place on your screen')}<div class="nn-s3"></div>${se('Show costs in')}<div class="nn-s4"></div><p class="nn-q nn-out nn-ko" aria-live="polite" hidden>€1 is $1.08, the rate of December 8.</p>${se('API keys','<button type="button" class="nn-lk nn-ad">Add key</button>')}<div class="nn-kl"></div>${se('App')}<div class="nn-op"><span>Shortcut to open</span><button type="button" class="nn-hk"></button></div><div class="nn-op"><span>Open at login</span><button type="button" class="nn-swt" role="switch" aria-label="Open at login"></button></div><div class="nn-op"><span>NibbleNotch</span><button type="button" class="nn-hk nn-qt" aria-label="Quit NibbleNotch">Quit</button></div></div>
<div class="nn-v2" hidden><p class="nn-lbl">Key</p><div class="nn-fld nn-kf"></div><p class="nn-st" aria-live="polite"></p><div class="nn-ex"><p class="nn-q">This is an example. Pick a key to paste:</p><div class="nn-sg"><button type="button">Anthropic</button><button type="button">OpenAI</button><button type="button">OpenRouter</button><button type="button">Regular key</button></div></div><label class="nn-lbl nn-l2">Name<input class="nn-fld nn-nm2" maxlength="24" placeholder="For example: website" autocomplete="off" spellcheck="false"></label><div class="nn-own"><div class="nn-op"><b>Monthly limit</b><span class="nn-stp"><button type="button" aria-label="Lower limit">−</button><b></b><button type="button" aria-label="Raise limit">+</button></span></div><p class="nn-q nn-od"></p></div><div class="nn-sv"><button type="button" class="nn-go"></button><button type="button" class="nn-del">Delete this key</button></div><div class="nn-cf" hidden><p></p><div class="nn-ft"><button type="button" class="nn-no">Cancel</button><button type="button" class="nn-go">Delete</button></div></div></div>`,
 init(el,B){const c=B.cf;B.kiesrij($('.nn-s1',el),TW,()=>c.w,i=>B.tempo(i),'Pace');B.kiesrij($('.nn-s2',el),SG,()=>c.sig,i=>{c.sig=i},'Heads-up');B.kiesrij($('.nn-s3',el),['Automatic','Notch','Menu bar'],()=>c.m,i=>B.plek(i),'Place');B.kiesrij($('.nn-s4',el),['Dollars','Euros'],()=>c.eur,i=>B.valuta(i),'Currency');
  const v1=$('.nn-v1',el),v2=$('.nn-v2',el),nm=$('.nn-nm2',el),kf=$('.nn-kf',el),st=$('.nn-st',el),go=$('.nn-sv .nn-go',el),own=$('.nn-own',el),cf=$('.nn-cf',el),sv0=$('.nn-sv',el),[sa,sv,sb]=$('.nn-stp',el).children;let cur=null,busy=0,kid=2;
  const upd=()=>{if(B.tab===3)B.head();B.fit()};
  const ok=()=>{go.disabled=!!busy||!cur.p||!nm.value.trim();zeg(go,!cur.p?'Paste your key first':!nm.value.trim()?'Give the key a name':'Save');own.hidden=cur.p!=='an';zeg(sv,'$'+cur.l);zeg($('.nn-od',el),`Anthropic doesn't share your limit. Enter it yourself${c.eur?', in dollars':''}.`);upd()};
  const form=k=>{cur=k?{...k}:{id:0,p:'',n:'',l:50};busy=0;v1.hidden=true;v2.hidden=false;cf.hidden=true;sv0.hidden=false;nm.value=cur.n;kf.className='nn-fld nn-kf'+(k?' nn-on':'');kf.textContent=k?'••••••••••••••••'+k.k:'Paste your key here';st.textContent=k?PROV[k.p]:'';$('.nn-ex',el).hidden=!!k;$('.nn-del',el).hidden=!k;ok();B.wacht(()=>{if(B.tab===3&&cur&&B.bed)(k?nm:$('.nn-ex button',el)).focus({preventScroll:true})},still.matches?0:260)};
  const back=()=>{const id=cur&&cur.id,had=binnen(el)||binnen(B.kop);cur=null;v2.hidden=true;v1.hidden=false;upd();if(had)($(`.nn-kr[data-k="${id}"]`,el)||$('.nn-ad',el)).focus({preventScroll:true})};
  this.head=()=>cur?{l:cur.id?'Edit key':'Add key',back}:{l:'Settings'};this.add=()=>form();this.dicht=()=>{cur=null;busy=0;v2.hidden=true;v1.hidden=false};
  $('.nn-ad',el).onclick=()=>form();nm.oninput=ok;nm.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();if(!go.disabled)go.click()}if(e.key==='Escape')back()};v2.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur){e.stopPropagation();cf.hidden?back():$('.nn-no',cf).click()}});
  const mv=d=>{cur.l=clamp(cur.l+d,25,500);ok()};sa.onclick=()=>mv(-25);sb.onclick=()=>mv(25);
  $$('.nn-ex .nn-sg button',el).forEach((b,n)=>b.onclick=()=>{if(busy)return;const me=cur,p=['an','oa','or'][n];busy=1;cur.p='';kf.className='nn-fld nn-kf nn-on';st.textContent='';ok();let i=0;
   const end=()=>{busy=0;if(cur!==me)return;if(!p){kf.className='nn-fld nn-kf nn-on nn-bad';st.innerHTML="This key can't read usage. <b>Paste an Admin key.</b>";ok();return}cur.p=p;[cur.u,cur.l]=EX[p];cur.k=['a9Kd','T4wz','c20P','m30d','Vb7x'][kid%5];kf.textContent='••••••••••••••••'+cur.k;st.textContent=PROV[p]+' key recognized.';ok();if(!nm.value.trim())nm.focus({preventScroll:true})};
   if(still.matches){end();return}const stap=()=>{i+=2;if(cur!==me){busy=0;return}kf.textContent='•'.repeat(i);B.wacht(i>=20?end:stap,i>=20?350:26)};B.wacht(stap,26)});
  go.onclick=()=>{const n=nm.value.trim();if(!cur.p||!n)return;if(cur.id){const k=B.keys.find(k=>k.id===cur.id);k.n=n;k.l=cur.l}else B.keys.push({...cur,id:++kid,n});B.chg();back();B.fit()};
  $('.nn-del',el).onclick=()=>{$('p',cf).textContent=`Delete ${cur.n}? To get it back, you'll have to paste the key again.`;sv0.hidden=true;cf.hidden=false;upd();$('.nn-no',cf).focus({preventScroll:true})};$('.nn-no',cf).onclick=()=>{cf.hidden=true;sv0.hidden=false;upd();$('.nn-del',el).focus({preventScroll:true})};$('.nn-go',cf).onclick=()=>{B.keys=B.keys.filter(k=>k.id!==cur.id);B.chg();back();B.fit()};
  const hk=$('.nn-hk',el),swt=$('.nn-swt',el);let rec=0;hk.onclick=()=>{rec=1;hk.textContent='Press keys'};hk.onblur=()=>{rec=0;hk.textContent=c.hk};hk.onkeydown=e=>{if(!rec)return;e.stopPropagation();if(e.key==='Tab')return;e.preventDefault();if(e.key==='Escape'){rec=0;hk.textContent=c.hk;return}const k=combo(e);if(k){rec=0;c.hk=k;B.chg()}};swt.onclick=()=>{c.log=c.log?0:1;B.chg()};$('.nn-qt',el).onclick=()=>B.quit(true);
  let hadKl='';
  const draw=()=>{if(!rec)hk.textContent=c.hk;hk.setAttribute('aria-label','Change shortcut, now '+c.hk);swt.setAttribute('aria-checked',!!c.log);this.loop();$('.nn-ko',el).hidden=!c.eur;
   const kl=$('.nn-kl',el),h=B.keys.map(k=>`<button type="button" class="nn-kr" data-k="${k.id}" aria-label="Edit ${esc(k.n)}"><span><b>${esc(k.n)}</b> <span class="nn-q">${PROV[k.p]} ••••${k.k}</span></span>${CHEV}</button>`).join('')||'<p class="nn-q nn-ek">No keys yet.</p>';if(h!==hadKl){hadKl=h;kl.innerHTML=h;$$('.nn-kr',kl).forEach(b=>b.onclick=()=>form(B.keys.find(k=>k.id==b.dataset.k)))}};
  this.loop=()=>{const a=B.first();zeg($('.nn-out',el),a?a.leeg?`${a.n} is out now.`:`Then ${a.n} runs out ${B.when(a.t)}.`:'Then everything lasts until the reset.')};
  draw();B.subs.push(draw)}});

/* ---------- het scherm: notch of menubalk, één icoon, drie tabs en instellingen ---------- */
const TABS=40,KOP=[56,152],NAAM=['schijf','verbruik','kosten','instellingen'],TITEL=['Disk','Usage','Costs','Settings'],ALLE=new Set();let teller=0;
const BG={lila:['#E9D8FF','#F8F2FF'],oranje:['#FF5A1F','#FFB595']};
const tabNr=t=>{if(typeof t!=='string')return clamp(Math.round(+t||0),0,3);const i=NAAM.indexOf(t.toLowerCase());return i<0?0:i};

class Paneel{
  constructor(host,o){
    this.o_=o;this.subs=[];this.springs=[];this.timers=new Set();this.cf={w:0,sig:1,m:0,log:1,hk:'⌃⌥N',eur:0};this.keys=SLEUTELS();this.pi=1;this.t=0;this.vul=1;this.x=null;this.ew=66;this.sw=270;this.tc=[];
    const id='nn'+ ++teller,bg=o.achtergrond,R=this.root=document.createElement('div');R.className='nn'+(bg?'':' nn-los');
    this.panes=[disk(),usage(),cost(),prefs()];
    R.innerHTML=`<div class="nn-mac${bg?' nn-bg':''}"><div class="nn-mb"${o.menubalk?'':' hidden'}><span><b>${esc(o.programma||'')}</b></span><span><button type="button" class="nn-mi" aria-label="NibbleNotch">${N}</button><span class="nn-klok"></span></span></div><div class="nn-nt"></div><div class="nn-isle"><div class="nn-cl"><button type="button" class="nn-strip" aria-label="NibbleNotch">${N}<span class="nn-ear"></span></button><button type="button" class="nn-sig" tabindex="-1"><span></span></button><div class="nn-body"><div class="nn-tabs" role="tablist" aria-label="NibbleNotch"><span class="nn-pill"></span>${TITEL.slice(0,3).map((t,i)=>`<button type="button" role="tab" id="${id}t${i}" aria-controls="${id}p${i}">${t}</button>`).join('')}</div><button type="button" class="nn-gear" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3.2"/><path stroke-linejoin="round" d="M10.3 2.8h3.4l.6 2.7 1.9 1.1 2.6-.8 1.7 2.9-2 1.9v2.2l2 1.9-1.7 2.9-2.6-.8-1.9 1.1-.6 2.7h-3.4l-.6-2.7-1.9-1.1-2.6.8-1.7-2.9 2-1.9v-2.2l-2-1.9 1.7-2.9 2.6.8 1.9-1.1z"/></svg></button>
<div class="nn-kop"><div class="nn-sr nn-kt" role="heading" aria-level="3"></div><div class="nn-k1"><button type="button" class="nn-bk" aria-label="Back to Settings" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span aria-hidden="true"></span></button><b aria-hidden="true"></b><span class="nn-kf1" aria-hidden="true"></span></div><div class="nn-num" aria-hidden="true"><span class="nn-big"></span><em></em></div></div>
<div class="nn-vp">${this.panes.map((p,i)=>`<div class="nn-pn ${p.cls||''}" id="${id}p${i}" ${i<3?`role="tabpanel" aria-labelledby="${id}t${i}"`:'role="region" aria-label="Settings"'}>${p.html}</div>`).join('')}</div></div></div></div><button type="button" class="nn-re" hidden>Open NibbleNotch</button></div>`;
    if(bg){const[a,b]=BG[bg===true?'lila':bg]||[bg,`color-mix(in srgb,${bg} 45%,#fff)`];R.style.setProperty('--nn-bg',a);R.style.setProperty('--nn-balk',o.menubalkKleur||b)}else if(o.menubalkKleur)R.style.setProperty('--nn-balk',o.menubalkKleur);
    this.host=host;this.oud=[...host.childNodes];host.replaceChildren(R);
    const g=s=>$('.nn-'+s,R);Object.assign(this,{mac:g('mac'),mb:g('mb'),mi:g('mi'),isle:g('isle'),cl:g('cl'),body:g('body'),vp:g('vp'),kop:g('kop'),k1:g('k1'),num:g('num'),big:g('big'),em:$('.nn-num em',R),gear:g('gear'),pill:g('pill'),ear:g('ear'),sig:g('sig'),strip:g('strip'),re:g('re'),klok:g('klok'),bk:g('bk'),kt:g('kt'),pn:$$('.nn-pn',R),tb:$$('.nn-tabs button',R)});
    this.sigT=this.sig.firstChild;this.big._f=GROOT;this.big._ls=0;this.big._stil=1;this.isOpen=false;this.tab=this.from=this.to=this.prev=0;
    const dirty=()=>vuil.add(this);
    this.o=this.veer(0,dirty,300,25);this.q=this.veer(0,dirty,420,24);this.p=this.veer(1,dirty,360,36);this.pl=this.veer(0,dirty,400,32);this.kn=this.veer(1,dirty,360,36);this.hh=this.veer(300,dirty,400,34,.2);
    this.tb.forEach((b,i)=>{b.onclick=()=>this.go(i);b.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();const n=clamp(i+d,0,2);this.go(n);this.tb[n].focus({preventScroll:true})}}});
    this.gear.onclick=()=>this.go(this.tab===3?this.prev:3);this.strip.onclick=this.mi.onclick=()=>this.show(!this.isOpen);this.sig.onclick=()=>this.show(true);this.bk.onclick=()=>this.back&&this.back();this.re.onclick=()=>this.show(true);
    // zijwaarts vegen tussen de tabs; op en neer scrollen blijft van de pagina
    let acc=0,lock=0,wt=0;this.vp.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();const n=performance.now(),a=clamp(acc+e.deltaX/this.T,-1,1),to=this.tab+Math.sign(a);if(n<lock||this.tab===3||to<0||to>2||!a)return;this.los();acc=a;this.from=this.tab;this.to=to;this.p.set(Math.abs(a));this.paint();clearTimeout(wt);
      if(Math.abs(a)>.35){lock=n+450;acc=0;this.go(to,true)}else wt=this.wacht(()=>{acc=0;this.from=to;this.to=this.tab;this.p.set(1-this.p.x);this.p.go(1)},90)},{passive:false});
    this.beginwaarden();
    this.maat();this.panes.forEach((p,i)=>p.init(this.pn[i],this));this.ready=1;this.zetTijd(min(o.klok));this.bedien(o.bedienbaar);
    this.tab=this.from=this.to=tabNr(o.tab);this.isOpen=!!o.open;this.maat();this.head();this.aim(true);
    let rw=R.clientWidth,rh=R.clientHeight;this.ro=new ResizeObserver(()=>{const w=R.clientWidth,h=R.clientHeight;if(w===rw&&(o.hoogte!=='vul'||h===rh))return;rw=w;rh=h;this.passend()});this.ro.observe(R);
    ALLE.add(this)}
  beginwaarden(){const o=this.o_;Object.assign(this.cf,{w:clamp(+o.tempo||0,0,3),sig:1,m:o.plek==='menu'?2:0,log:1,hk:'⌃⌥N',eur:o.valuta==='eur'?1:0});this.pi=clamp(o.periode??1,0,2);this.eigen=o.seintje||''}
  veer(...a){const s=veer(...a);this.springs.push(s);return s}
  wacht(f,ms){const id=setTimeout(()=>{this.timers.delete(id);f()},ms);this.timers.add(id);return id}
  meld(n,w){if(this.ready&&this.o_.bij&&!this.stilte)this.o_.bij(n,w)}
  get menu(){return this.cf.m===2}

  /* de voorspelling, voor de kop, de notch, het seintje en de instellingen */
  lim(k){const l=LM[k];let u=l.u+l.t[0]*this.t/60,r=l.r;if(this.t>=r){const n=Math.floor((this.t-r)/l.w),s=r+n*l.w;u=l.t[0]*(this.t-s)/60;r=s+l.w}u=clamp(u,0,100);
    const rate=l.t[this.cf.w],leeg=u>=99.999,t=leeg?this.t:rate>0?this.t+(100-u)/rate*60:1e9;return{n:l.n,u,r,rate,leeg,t,ok:!leeg&&t>=r}}
  first(){return Object.keys(LM).map(k=>this.lim(k)).filter(a=>!a.ok).sort((a,b)=>a.t-b.t)[0]}
  ver(m){return m-this.t>=360&&dagNr(m)!==dagNr(Math.floor(this.t))}
  later(m,voor){return this.ver(m)?voor+DAYF[dagI(m)]:''}
  clock(m){return(this.ver(m)?DAYA[dagI(m)]+' ':'')+hm(m)}
  when(m){return(this.ver(m)?DAYF[dagI(m)]+' ':'')+'at '+hm(m)}
  geld(n){return this.cf.eur?'€'+punt(n/KOERS):'$'+punt(n)}
  chg(){for(const f of this.subs)f();this.head();this.fit()}
  kiesrij(el,opts,get,set,naam){el.classList.add('nn-sg');el.setAttribute('role','group');el.setAttribute('aria-label',naam);el.innerHTML=opts.map(o=>`<button type="button">${o}</button>`).join('');const bs=[...el.children],mark=()=>bs.forEach((b,n)=>b.setAttribute('aria-pressed',n===get()));bs.forEach((b,n)=>b.onclick=()=>{set(n);this.chg()});this.subs.push(mark);mark()}

  /* maten; worden onthouden zodat een beeldje tekenen niets hoeft op te meten */
  maat(){const R=this.root,o=this.o_,ow=R.clientWidth;if(!ow)return;const menu=this.menu,bg=!!o.achtergrond,s=o.schaal==='vul'?ow/440:+o.schaal||1,W=ow/s,mac=this.mac,mb=!!o.menubalk;
    this.s=s;this.W=W;mac.style.width=f2(W)+'px';mac.style.transform=s===1?'':`scale(${s})`;mac.classList.toggle('nn-menu',menu);
    const T=this.T=Math.floor(Math.min(440,W-(bg?16:menu?0:20)));R.style.setProperty('--pw',T+'px');mac.classList.toggle('nn-nar',T<400);mac.classList.toggle('nn-nar2',T<320);
    this.y=menu?14:48;this.top=menu&&mb?46:0;this.body.style.top=this.y+'px';this.ix=menu&&mb?this.mi.offsetLeft+18:W/2;
    // op een smal scherm mag de notch niet over het icoon vallen, en niet over de klok of het programma
    const eerst=this.eerst=this.mb.firstChild;this.eb=16+eerst.offsetWidth;this.kb=16+this.klok.offsetWidth;$('.nn-nt',R).hidden=!o.notch||!(mb||bg)||menu&&mb&&this.ix-18<W/2+97;
    let H;if(typeof o.hoogte==='number')H=o.hoogte;else if(o.hoogte==='vul'){R.style.height='100%';H=R.clientHeight/s}else if(bg)H=840;
    if(H===undefined){for(const p of this.pn)p.style.maxHeight='none';this.tc=[];H=Math.ceil(this.top+this.y+Math.max(...(this.bed===false?[0,1,2]:[0,1,2,3]).map(i=>this.tall(i))))}
    this.H=H;mac.style.height=f2(H)+'px';if(o.hoogte!=='vul')R.style.height=f2(H*s)+'px';
    this.pn.forEach((p,i)=>p.style.maxHeight=Math.max(80,H-this.top-this.y-TABS-this.kh(i)-(bg?10:-6))+'px');this.tc=[];this.oor(this.ear.textContent);this.sein(true)}
  passend(){if(!this.ready)return;this.maat();for(const f of this.subs)f();this.loop();this.head();this.doelHoogte(true);this.kn.set(this.panes[this.tab].big?1:0);this.p.set(this.x===null?1:this.p.x);this.paint()}
  kh(i){return KOP[this.panes[i].big?1:0]}
  tall(i){return this.tc[i]??=TABS+this.kh(i)-6+this.pn[i].offsetHeight}
  fit(){this.tc=[];if(this.ready)this.doelHoogte(this.x!==null);if(this.x!==null)this.paint()}
  doelHoogte(hard){let h;if(this.x!==null){const a=Math.floor(this.x);h=mix(this.tall(a),this.tall(Math.min(2,a+1)),this.x-a)}else h=this.tall(this.tab);hard?this.hh.set(h):this.hh.go(h)}

  /* de kop */
  head(){if(!this.ready)return;
    if(this.x!==null&&this.x%1){this.mengKop();return}
    const h=this.panes[this.tab].head(),b=this.bk,t=$('.nn-k1>b',this.kop),r=$('.nn-kf1',this.kop),vast=this.x!==null;this.back=h.back;const hadf=binnen(b);b.hidden=!h.back;t.hidden=!!h.back;zeg($('span',b),h.l);zeg(t,h.l);zeg(r,h.r||'');this.k1.style.opacity='';
    if(this.seen!==this.tab&&this.seen!==undefined&&!still.matches&&!vast&&this.isOpen)this.k1.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});this.seen=this.tab;
    if(h.n!==undefined){rol(this.big,h.n,h.fast);if(vast&&!h.fast)this.big.classList.add('nn-strak');zeg(this.em,h.u||'');this.em.style.opacity='';this.num.style.color='';this.num.classList.toggle('nn-wt',!!h.wt);this.num.style.left=this.inspring(h)+'px'}
    this.leesKop(h);if(hadf&&!h.back)this.gear.focus({preventScroll:true})}
  inspring(h){return h.n[0]==='$'?16:20}
  // tussen twee tabs in: het getal rolt van het een naar het ander
  mengKop(){const a=Math.floor(this.x),f=this.x-a,A=this.panes[a].head(),B=this.panes[a+1].head(),h=f<.5?A:B;this.bk.hidden=true;const t=$('.nn-k1>b',this.kop);t.hidden=false;zeg(t,h.l);zeg($('.nn-kf1',this.kop),h.r||'');this.k1.style.opacity=f2(clamp(Math.abs(2*f-1)*1.5-.3,0,1));this.seen=this.tab;
    tussen(this.big,A.n,B.n,f);zeg(this.em,A.u||B.u||'');this.em.style.opacity=f2(A.u&&B.u?1:clamp((A.u?1-f:f)*2-1,0,1));this.num.style.left=f1(mix(this.inspring(A),this.inspring(B),f))+'px';
    const w=mix(A.wt?1:0,B.wt?1:0,f);this.num.style.color=`color-mix(in srgb,#fff ${Math.round(w*100)}%,#FF5A1F)`;this.leesKop(h)}
  leesKop(h){const s=h.n===undefined?h.l:`${h.l} ${h.n}${h.u?' '+h.u:''}${h.r?', '+h.r:''}`;zeg(this.kt,s);this.lees=s;this.label()}
  label(){const R=this.root,o=this.o_,l=o.label||(this.bed?'NibbleNotch, working example':this.isOpen?`NibbleNotch example, ${TITEL[this.tab]} tab: ${this.lees||''}`:`NibbleNotch example: ${this.eigen||this.auto||''}`);if(R.getAttribute('aria-label')!==l)R.setAttribute('aria-label',l)}

  /* dicht: het oor en het seintje */
  oor(t){if(this.oorT===t&&this.oorW===this.W)return;this.oorT=t;this.oorW=this.W;this.ear.textContent=t;const w=this.ear.offsetWidth;this.ew=w?w+30:66;vuil.add(this);if(this.ready&&!raf)spoel()}
  sein(hard){const t=this.eigen||this.auto||'';if(!hard&&this.sigT.textContent===t)return;zeg(this.sigT,t);this.sw=clamp(this.sigT.offsetWidth+40,270,Math.max(270,(this.W||0)-16));if(!this.isOpen)this.label()}

  /* toestand */
  go(i,keep){this.los();i=clamp(i,0,3);const was=this.tab;if(was!==i){if(i===3)this.prev=was;this.from=was;this.to=this.tab=i;if(!keep)this.p.set(0)}this.aim();if(was!==i){this.head();const p=this.panes[i];p.enter&&p.enter();this.meld('tab',NAAM[i])}}
  quit(on){this.mac.classList.toggle('nn-quit',on);this.re.hidden=!on;if(on){this.isOpen=false;this.q.go(0);this.aim();this.re.focus({preventScroll:true});this.meld('open',false)}}
  show(on){this.los();clearTimeout(this.st);if(!this.re.hidden)this.quit(false);const was=this.isOpen;this.isOpen=on;this.q.go(0);this.aim();if(on&&!was)this.wacht(()=>{const p=this.panes[this.tab];if(this.x===null&&this.isOpen&&p.enter)p.enter()},80);if(was!==on){this.label();this.meld('open',on)}}
  waarschuw(tekst,sec=10){this.los();clearTimeout(this.st);if(tekst===false||tekst===null){this.q.go(0);this.aria();return}
    this.eigen=typeof tekst==='string'&&tekst?tekst:'';this.sein(true);const was=this.isOpen;if(was)this.show(false);const aan=()=>{this.q.go(1);this.aria();if(sec)this.st=this.wacht(()=>{this.q.go(0);this.aria()},sec*1000)};was&&!still.matches?this.st=this.wacht(aan,420):aan()}
  plek(i){const was=this.menu;this.cf.m=i;if(was===this.menu)return;const o=this.isOpen;this.isOpen=false;this.q.set(0);this.maat();this.loop();this.aim(true);if(o)this.show(true);this.meld('plek',this.menu?'menu':'notch')}
  tempo(i){if(this.cf.w===i)return;this.cf.w=i;this.meld('tempo',i)}
  periode(i){if(this.pi===i)return;this.pi=i;this.meld('periode',i)}
  valuta(i){if(this.cf.eur===i)return;this.cf.eur=i;this.meld('valuta',i?'eur':'usd')}
  zetTijd(m){this.t=m;zeg(this.klok,hm(Math.floor(m)));this.loop();this.panes[3].loop();if(this.tab===0)this.head();
    const a=this.first(),g=SGM[this.cf.sig],bijna=!!(a&&!a.leeg&&g&&a.t-m<=g);if(bijna&&!this.bijna&&this.bijna!==undefined)this.meld('bijnaOp',a.n);this.bijna=bijna}
  bedien(aan){this.bed=!!aan;const R=this.root;this.mac.inert=!aan;R.classList.toggle('nn-kijk',!aan);R.setAttribute('role',aan?'group':'img');this.label()}
  aria(){const k=[this.tab,this.isOpen,this.q.to>0].join();if(k===this.ak)return;this.ak=k;this.body.inert=!this.isOpen;this.tb.forEach((b,i)=>{b.setAttribute('aria-selected',i===this.tab);b.tabIndex=i===Math.min(this.tab,2)?0:-1});this.pn.forEach((p,i)=>p.inert=i!==this.tab);for(const b of [this.strip,this.mi])b.setAttribute('aria-expanded',this.isOpen);this.gear.setAttribute('aria-pressed',this.tab===3);this.sig.tabIndex=this.q.to&&!this.isOpen?0:-1}
  aim(jump){this.aria();const s=(x,v)=>jump?x.set(v):x.go(v);s(this.hh,this.tall(this.tab));s(this.kn,this.panes[this.tab].big?1:0);s(this.o,this.isOpen?1:0);s(this.p,1);s(this.pl,this.tab);this.paint()}

  /* traploos, van buiten bestuurd */
  vast(){if(this.x!==null)return;this.root.classList.add('nn-vast');clearTimeout(this.st);this.o.set(this.o.to);this.q.set(this.q.to);this.x=this.tab>2?this.prev:this.tab;this.kn.set(1);if(this.tab>2)this.panes[3].dicht();this.loop&&this.springs.forEach(s=>s.set(s.to))}
  los(){if(this.x===null)return;const x=this.x,a=Math.floor(x),f=x-a;this.x=null;this.root.classList.remove('nn-vast');this.big.classList.remove('nn-strak');for(const b of this.tb)b.style.color='';
    if(f){if(this.tab===a){this.from=a+1;this.to=a;this.p.set(1-f)}else{this.from=a;this.to=a+1;this.p.set(f)}this.p.go(1);this.pl.go(this.tab)}
    if(this.o.x!==(this.isOpen?1:0))this.o.go(this.isOpen?1:0);if(this.vul<1){this.groei();this.vul=1;this.root.style.setProperty('--vul',1)}this.head();this.doelHoogte()}
  zet(z){this.vast();if(!this.re.hidden)this.quit(false);
    if(z.vulling!=null){this.vul=clamp(z.vulling,0,1);this.root.style.setProperty('--vul',f3(this.vul));this.balken()}
    if(z.tijd!=null)this.zetTijd(min(z.tijd));
    if(z.sleep!==undefined){const m=z.sleep;this.stilte=1;this.trek(m===null?null:min(m),true);this.stilte=0}
    if(z.seintje!=null)this.q.set(clamp(z.seintje,0,1));
    if(z.open!=null){const v=clamp(z.open,0,1),on=v>.5;this.o.set(v);if(on!==this.isOpen){this.isOpen=on;this.label()}}
    if(z.tab!=null){const x=clamp(typeof z.tab==='string'?tabNr(z.tab):+z.tab,0,2);this.x=x}
    const x=this.x,a=Math.floor(x),f=x-a;this.tab=Math.round(x);this.from=a;this.to=f?a+1:a;this.p.set(f||1);this.pl.set(x);this.kn.set(1);this.doelHoogte(true);
    this.tb.forEach((b,i)=>b.style.color=f?`color-mix(in srgb,#000 ${Math.round(clamp(1-Math.abs(x-i)*1.6,0,1)*100)}%,#ffffffbd)`:'');
    if(z.tab!=null||this.kz!==x)this.head();this.kz=x;this.aria();vuil.delete(this);this.paint()}

  paint(){const W=this.W;if(!W)return;const menu=this.menu,T=this.T,op=this.o.x,q=this.q.x,ix=this.ix,cx=menu?clamp(ix,Math.min(8+T/2,W/2),Math.max(W-8-T/2,W/2)):W/2,H=this.y+this.hh.x,sw=this.sw;
    let L,R,h;if(menu){const w=Math.min(sw,W),sx=clamp(ix,Math.min(8+w/2,W/2),Math.max(W-8-w/2,W/2));L=mix(ix-4,sx-w/2,q);R=mix(ix+4,sx+w/2,q);h=q*44}else{L=W/2-95-42-q*6;R=W/2+95+this.ew;h=38+q*40;if(sw>R-L){const e=(sw-R+L)/2*clamp(q,0,1);L-=e;R+=e}}
    L=mix(L,cx-T/2,op);R=mix(R,cx+T/2,op);h=Math.max(0,mix(h,H,op));
    if(this.eerst){this.eerst.style.opacity=menu?1:f2(clamp((L-10-this.eb)/12+1,0,1));this.klok.style.opacity=menu?1:f2(clamp((W-R-10-this.kb)/12+1,0,1))}
    const s=this.isle.style;s.left=f1(L)+'px';s.top=this.top+'px';s.width=f1(Math.max(0,R-L))+'px';s.height=f1(h)+'px';s.visibility=h<1?'hidden':'inherit';const rd=f1(mix(14,26,clamp(op,0,1)));this.cl.style.borderRadius=menu?'20px':`0 0 ${rd}px ${rd}px`;
    const b=this.body.style;b.opacity=f2(clamp((op-.3)/.5,0,1));b.visibility=op<.08?'hidden':'inherit';b.transform=op===1?'':`translateY(${f1((1-op)*-16)}px) scale(${f3(mix(.94,1,op))})`;b.transformOrigin='50% 0';
    this.sig.style.opacity=f2(clamp((q-.3)/.5,0,1)*(1-clamp(op*3,0,1)));this.sig.style.visibility=q<.1||op>.4?'hidden':'inherit';this.ear.style.opacity=f2(1-clamp(op*3,0,1));
    const n=this.kn.x,m=this.num.style;m.opacity=f2(clamp(n*1.6-.6,0,1));m.transform=n===1?'':`translateY(${f1((1-n)*-14)}px) scale(${f3(mix(.8,1,n))})`;m.visibility=n<.02?'hidden':'inherit';this.vp.style.transform=`translateY(${f1(mix(KOP[0],KOP[1],n)-6)}px)`;
    const p=this.p.x,d=Math.sign(this.to-this.from);this.pn.forEach((e,i)=>{const on=i===this.to,off=i===this.from&&d&&p<.995;e.style.visibility=on||off?'inherit':'hidden';if(on){e.style.transform=d&&p!==1?`translateX(${f1(d*(1-p)*T)}px)`:'';e.style.opacity=f2(d?clamp(p*1.3-.3,0,1):1)}else if(off){e.style.transform=`translateX(${f1(-d*p*T)}px)`;e.style.opacity=f2(clamp(1-p*1.3,0,1))}});
    const k=this.pl.x,kk=clamp(k,-.04,2.04),tw=(T-88)/3,sv=clamp(Math.abs(this.pl.v)*2,0,18);this.pill.style.cssText=`left:${f1(3+kk*tw-sv/2)}px;width:${f1(tw-6+sv)}px;opacity:${f2(clamp(1-(k-2)*2,0,1))}`}
  terug(){for(const t of this.timers)clearTimeout(t);this.timers.clear();this.stilte=1;this.los();for(const s of this.springs)s.set(s.to);this.x=null;this.vul=1;this.root.style.setProperty('--vul',1);this.mac.classList.remove('nn-quit');this.re.hidden=true;const o=this.o_;this.keys=SLEUTELS();this.beginwaarden();this.panes[3].dicht();this.trek(null,true);this.bouw();this.q.set(0);
    this.tab=this.from=this.to=tabNr(o.tab);this.isOpen=!!o.open;this.maat();this.bijna=undefined;this.zetTijd(min(o.klok));for(const f of this.subs)f();for(const s of this.springs)s.set(s.to);this.seen=undefined;this.head();this.fit();this.aim(true);this.label();this.stilte=0}
  weg_(){for(const t of this.timers)clearTimeout(t);for(const s of this.springs)live.delete(s);this.ready=0;vuil.delete(this);this.ro.disconnect();ALLE.delete(this);this.root.remove();if(!this.host.firstChild)this.host.append(...this.oud)}
}

/* ---------- wat de site krijgt ---------- */
const BASIS={plek:'notch',menubalk:true,programma:'Xcode',notch:true,achtergrond:true,menubalkKleur:'',tab:'verbruik',open:true,bedienbaar:true,schaal:1,hoogte:null,klok:0,tempo:0,periode:1,valuta:'usd',seintje:'',label:'',bij:null};
function app(el,opties){if(typeof el==='string')el=document.querySelector(el);if(!el)throw new Error('NN.app: dit element bestaat niet');const P=new Paneel(el,{...BASIS,...opties}),c={
  el:P.root,
  open(){P.show(true);return c},close(){P.show(false);return c},wissel(){P.show(!P.isOpen);return c},
  tab(t){P.go(tabNr(t));return c},
  seintje(t,sec){P.waarschuw(t,sec);return c},
  tijd(m){P.zetTijd(min(m));return c},
  tempo(i){i=clamp(Math.round(i),0,3);if(i!==P.cf.w){P.tempo(i);P.chg()}return c},
  sleep(m){P.trek(m==null?null:min(m));return c},
  periode(i){i=clamp(Math.round(i),0,2);if(i!==P.pi){P.periode(i);P.chg()}return c},
  kies(n){P.kies(n);return c},verwijder(){P.weg();return c},
  valuta(v){const i=v==='eur'?1:0;if(i!==P.cf.eur){P.valuta(i);P.chg()}return c},
  plek(p){const i=p==='menu'?2:0;if((i===2)!==P.menu){P.plek(i);P.chg()}return c},
  bedien(aan){P.bedien(aan);return c},
  schaal(s){P.o_.schaal=s;P.passend();return c},
  zet(z){P.zet(z||{});return c},
  stand(){const a=P.first();return{klok:hm(Math.floor(P.t)),minuten:P.t,open:P.isOpen,tab:NAAM[P.tab],plek:P.menu?'menu':'notch',limiet:a?a.n:'',leeg:!!(a&&a.leeg),op:a&&!a.leeg?hm(a.t):'',opMinuten:a?a.t:null,nog:a&&!a.leeg?dur(Math.floor(a.t-P.t)):'',reset:hm(P.lim('c5').r),gebruikt:Math.floor(P.lim('c5').u+1e-6),kop:P.lees,breedte:Math.round(P.T*P.s),hoogte:Math.round((P.top+P.y+P.hh.to)*P.s),...P.schijf()}},
  reset(){P.terug();return c},
  destroy(){P.weg_()}};return c}

/* ---------- logo, woordmerk, icoon ---------- */
const OR='#FF5A1F',INK='#2A0A1E',LI='#E9D8FF';
// de n met de hap; links en rechts maken de poten langer (+) of korter (-), voor de lopende n. Vak: 100 bij 100
const nPad=(l=0,r=0)=>`M4 0H23.8V10A9.2 9.2 0 0 0 38.06 17.68A9.2 9.2 0 0 0 55.94 17.68A9.2 9.2 0 0 0 70.2 10V.3A34 34 0 0 1 100 34V${f2(96+r)}a4 4 0 0 1-4 4H65V69a15 15 0 0 0-30 0V${f2(100+l)}H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z`;
const n=(kleur='currentColor')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><path fill="${kleur}" d="${nPad()}"/></svg>`;
// rechthoek met ronde hoeken lb rb ro lo; rev draait andersom (een gat)
function rr(x,y,w,h,[a,b,c,d],rev){[x,y,w,h,a,b,c,d]=[x,y,w,h,a,b,c,d].map(f2);const X=f2(x+w),Y=f2(y+h),q=(...p)=>p.map(f2).join(' ');
  return rev?`M${q(x+a,y)}A${q(a,a)} 0 0 0 ${q(x,y+a)}L${q(x,Y-d)}A${q(d,d)} 0 0 0 ${q(x+d,Y)}L${q(X-c,Y)}A${q(c,c)} 0 0 0 ${q(X,Y-c)}L${q(X,y+b)}A${q(b,b)} 0 0 0 ${q(X-b,y)}Z`
  :`M${q(x+a,y)}L${q(X-b,y)}A${q(b,b)} 0 0 1 ${q(X,y+b)}L${q(X,Y-c)}A${q(c,c)} 0 0 1 ${q(X-c,Y)}L${q(x+d,Y)}A${q(d,d)} 0 0 1 ${q(x,Y-d)}L${q(x,y+a)}A${q(a,a)} 0 0 1 ${q(x+a,y)}Z`}
// het alfabet: stam S, x-hoogte X, stokhoogte A. De hoogte rekt, de stammen en bochten niet
function glyph(ch,S,X,A,hap){
  const c=S*.26,W=2*S+c,R=Math.min(S*.86,X*.42),r=S*.09,y=A-X,T=X*.3,U=Math.max(Math.min(S*.8,X*.34),X*.24),q=c/2,r4=[r,r,r,r],R4=[R,R,R,R],hole=(t,h,k=[q,q,q,q])=>rr(S,t,c,h,k,1),
  arch=hole(y+T,X-T,[q,q,0,0]);
  if(ch==='n'&&hap){const k=W/100,t=9.2*k,p=(a,b)=>f2(a*k)+' '+f2(y+b*k),bx=70.2*k-(W-R),by=bx>0?R-Math.sqrt(R*R-bx*bx):0;
    return[W,`M${f2(r)} ${f2(y)}L${p(23.8,0)}L${p(23.8,10)}A${f2(t)} ${f2(t)} 0 0 0 ${p(38.06,17.68)}A${f2(t)} ${f2(t)} 0 0 0 ${p(55.94,17.68)}A${f2(t)} ${f2(t)} 0 0 0 ${p(70.2,10)}L${f2(70.2*k)} ${f2(y+by)}${bx>0?'':`L${f2(W-R)} ${f2(y)}`}A${f2(R)} ${f2(R)} 0 0 1 ${f2(W)} ${f2(y+R)}L${f2(W)} ${f2(A-r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(W-r)} ${f2(A)}L${f2(r)} ${f2(A)}A${f2(r)} ${f2(r)} 0 0 1 0 ${f2(A-r)}L0 ${f2(y+r)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(r)} ${f2(y)}Z`+arch]}
  if(ch==='n')return[W,rr(0,y,W,X,[r,R,r,r])+arch];
  if(ch==='h')return[W,rr(0,0,S,y+R,[r,r,0,0])+rr(0,y,W,X,[0,R,r,r])+arch];
  if(ch==='i'){const d=Math.min(S*1.02,y-q);return[S,rr(0,y,S,X,r4)+rr(0,y-c*.8-d,S,d,r4)]}
  if(ch==='l')return[S,rr(0,0,S,A,r4)];
  if(ch==='b')return[W,rr(0,0,S,y+R,[r,r,0,0])+rr(0,y,W,X,[0,R,R,r])+hole(y+U,X-2*U)];
  if(ch==='o')return[W,rr(0,y,W,X,R4)+hole(y+U,X-2*U)];
  const Z=A-U,RR=f2(R),qq=f2(q);
  if(ch==='e'){const m=y+X*.54,g=c*.95,u=y+U,top=Math.max(c,m-u-S*.36);
    return[W,`M${RR} ${f2(y)}H${f2(W-R)}A${RR} ${RR} 0 0 1 ${f2(W)} ${f2(y+R)}V${f2(m)}H${f2(S)}V${f2(Z-q)}A${qq} ${qq} 0 0 0 ${f2(S+c)} ${f2(Z-q)}V${f2(m+g)}H${f2(W)}V${f2(A-R)}A${RR} ${RR} 0 0 1 ${f2(W-R)} ${f2(A)}H${RR}A${RR} ${RR} 0 0 1 0 ${f2(A-R)}V${f2(y+R)}A${RR} ${RR} 0 0 1 ${RR} ${f2(y)}Z`+hole(u,top)]}
  if(ch==='c'){const g=Math.max(c,X*.15),m=y+X*.5-g/2,V=W*.96;
    return[V,`M${RR} ${f2(y)}H${f2(V-R)}A${RR} ${RR} 0 0 1 ${f2(V)} ${f2(y+R)}V${f2(m)}H${f2(S+c)}V${f2(y+U+q)}A${qq} ${qq} 0 0 0 ${f2(S)} ${f2(y+U+q)}V${f2(Z-q)}A${qq} ${qq} 0 0 0 ${f2(S+c)} ${f2(Z-q)}V${f2(m+g)}H${f2(V)}V${f2(A-R)}A${RR} ${RR} 0 0 1 ${f2(V-R)} ${f2(A)}H${RR}A${RR} ${RR} 0 0 1 0 ${f2(A-R)}V${f2(y+R)}A${RR} ${RR} 0 0 1 ${RR} ${f2(y)}Z`]}
  if(ch!=='t')throw new Error('NN.woordmerk: de letter '+ch+' bestaat niet');
  const k=S*.36,t=y-(A-X)*.62,h=S*.72,w=S*1.72;return[w,rr(k,t,S,A-t,[r,r,0,R*.75])+rr(0,y,w,h,r4)+rr(k,A-h,w-k,h,[0,r,r,R*.75])]}
// losse letters: elk pad begint op x=0, zet het neer met translate(x)
function letters(o){o={tekst:'nibblenotch',x:200,hoogte:290,hap:null,...o};const s=[...o.tekst],hap=o.hap??({nibblenotch:6,notch:0}[o.tekst]??-1),unit=s.reduce((u,ch)=>u+glyph(ch,100,300,420)[0]/100,0)+.15*(s.length-1),W=o.breedte||(o.tekst==='nibblenotch'?1232:700),S=W/unit;let x=0;
  return{breedte:f2(W),hoogte:o.hoogte,letters:s.map((ch,i)=>{const[w,d]=glyph(ch,S,o.x,o.hoogte,i===hap),q={letter:ch,x:f2(x),breedte:f2(w),hoogte:o.hoogte,hap:i===hap,d};x+=w+S*.15;return q})}}
function woordmerk(o){o=typeof o==='string'?{kleur:o}:o||{};const w=letters(o);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.breedte} ${w.hoogte}" role="img" aria-label="${o.label||o.tekst||'NibbleNotch'}" fill="${o.kleur||'currentColor'}">${w.letters.map(q=>`<path transform="translate(${q.x})" d="${q.d}"/>`).join('')}</svg>`}
// het app-icoon: oranje vak, de n loopt door tot de onderrand
const ICOON=(()=>{const rand=x=>50+50*(1-Math.abs((x-50)/50)**5)**.2;let v='';for(let i=0;i<144;i++){const a=i/72*Math.PI,c=Math.cos(a),s=Math.sin(a);v+=(i?'L':'M')+f2(50+50*Math.sign(c)*Math.abs(c)**.4)+' '+f2(50+50*Math.sign(s)*Math.abs(s)**.4)}
  const onder=(a,b)=>{let d='';for(let i=0;i<=8;i++){const x=mix(a,b,i/8);d+=`L${f2(x)} ${f2((rand(17+x*.66)-18)/.66)}`}return d},pad=e=>`M4 0H23.8V${f2(10+e)}A9.2 9.2 0 0 0 38.06 ${f2(17.68+e)}A9.2 9.2 0 0 0 55.94 ${f2(17.68+e)}A9.2 9.2 0 0 0 70.2 ${f2(10+e)}V.3A34 34 0 0 1 100 34${onder(100,65)}V69A15 15 0 0 0 35 69${onder(35,0)}V4A4 4 0 0 1 4 0Z`;
  return`<path fill="${OR}" d="${v}Z"/><g transform="translate(17 18) scale(.66)"><path fill="${LI}" d="${pad(0)}"/><path fill="${INK}" d="${pad(6.5)}"/></g>`})();
const icoon=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">${ICOON}</svg>`;

/* de letter van het grote getal kan later binnenkomen; dan kloppen de breedtes pas */
if(document.fonts){const opnieuw=()=>{BR={};for(const P of ALLE)P.ready&&(P.head(),P.oorT=null,P.oor(P.ear.textContent));for(const el of document.querySelectorAll('.nn-rol'))if(el._f&&el._t&&!el._stil)rol(el,el._t)};
  document.fonts.load('900 100px "Sofia Sans Extra Condensed"','0123456789$€:').then(opnieuw,()=>0);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',opnieuw)}

window.NN={app,n,nPad,woordmerk,letters,icoon,rol(el,t){letter(el);rol(el,t)},rolTussen(el,a,b,f){letter(el);tussen(el,a,b,f)}};
})();
