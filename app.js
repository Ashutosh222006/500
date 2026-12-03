(()=>{
const D=window.DATA,$=s=>document.querySelector(s),LT='abcd';
const S={v:'home',c:D[0],n:1,f:'all',draft:[],modal:null,hist:'tests',tid:null,retry:{},sol:{},hl:60,rf:'all',cur:null,t0:Date.now(),open:{},tb:{}};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){$('#warn').hidden=false;return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}};
const pad=(n,l)=>String(n).padStart(l,'0');
const Q={},CH={};D.forEach(c=>{CH[c.id]=c;c.qs.forEach(q=>{q.c=c;q.id=c.id+'_'+q.n;Q[q.id]=q})});
const ALL=D.flatMap(c=>c.qs);
const iq=q=>`img/q/${pad(q.c.id,2)}_${pad(q.n,3)}.webp`,is=q=>`img/s/${pad(q.c.id,2)}_${pad(q.n,3)}.webp`;
const kind=q=>q.t==='n'||(!q.t&&/NAT/i.test(q.tag))?'NAT':(q.t==='c'&&q.a.length>1)||/MSQ/i.test(q.tag)?'MSQ':'MCQ';
let A=ls.get('gp.attempts',[]),TT=ls.get('gp.tests',[]),BM=new Set(ls.get('gp.bm',[])),ZM=ls.get('gp.zoom',780),RUN=ls.get('gp.run',null),LAST={};
const GW0={'General Aptitude':15,'Discrete Mathematics':7,'Engineering Mathematics':6,'Digital Logic':6,'Computer Organization & Architecture':9,'C Programming':5,'Data Structure':6,'Algorithms':9,'Theory of Computation':7,'Compiler Design':6,'Operating Systems':8,'Database Management System':8,'Computer Network':8};
let GW=Object.assign({},GW0,ls.get('gp.gw',{}));
const rebuild=()=>{LAST={};A.forEach(a=>LAST[a.q]=a)};rebuild();
let INV=ls.get('gp.inv',false),PT=ls.get('gp.pt',false);
$('#zoom').value=String(ZM);$('#theme').value=document.documentElement.dataset.theme||'light';document.body.classList.toggle('inv',INV);
const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+pad(m,2):m)+':'+pad(s%60,2)};
const dk=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dt=t=>new Date(t).toLocaleString([],{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'–';
function check(q,r){
  if(!q.a||r==null)return null;
  if(kind(q)==='NAT'){const x=parseFloat(r),e=1e-6*Math.max(1,Math.abs(q.a[1]));return !isNaN(x)&&x>=q.a[0]-e&&x<=q.a[1]+e}
  return JSON.stringify([...r].sort())===JSON.stringify(q.a)}
const ansBase=q=>!q.a?(q.x||'Not available'):kind(q)==='NAT'?(q.a[0]===q.a[1]?q.a[0]:q.a[0]+' to '+q.a[1]):q.a.map(x=>x.toUpperCase()).join(', ');
const ansText=q=>q.alt?ansBase(q)+` ⚠ (the book's solution text says ${q.alt})`:ansBase(q);
const rText=r=>r==null||(Array.isArray(r)&&!r.length)||r===''?'—':Array.isArray(r)?r.map(x=>x.toUpperCase()).join(', '):r;
const status=id=>{const a=LAST[id];return !a?'new':a.ok===true?'ok':a.ok===false?'bad':'done'};
const saveA=()=>ls.set('gp.attempts',A),saveBM=()=>ls.set('gp.bm',[...BM]);
const imgW=()=>`style="width:min(100%,${ZM}px)"`;
const qchips=q=>`<span class="chip">${q.c.subject} › ${q.c.title}</span><span class="chip">Q${q.n}</span>${q.y?`<span class="chip">${q.y}</span>`:''}${q.m?`<span class="chip">${q.m} mark${q.m>1?'s':''}</span>`:''}<span class="chip">${kind(q)}</span>`;
const qimg=q=>`<img class="qimg" data-act="zimg" data-s="${iq(q)}" ${imgW()} src="${iq(q)}" width="${q.w}" height="${q.h}" alt="Question ${q.n}">`;
const simg=q=>q.sw?`<h3 style="margin-top:14px">Solution</h3><img class="qimg" data-act="zimg" data-s="${is(q)}" ${imgW()} src="${is(q)}" width="${q.sw}" height="${q.sh}" loading="lazy" alt="Solution ${q.n}">`:`<div class="fb neu">Solution is not available in the book for this question.</div>`;
const subjects=()=>{const m={};D.forEach(c=>(m[c.subject]=m[c.subject]||[]).push(c));return m};

/* ---------- tabs / render ---------- */
const TABS=[['home','Home'],['practice','Practice'],['setup','Mock Test'],['hist','History'],['bm','Bookmarks']];
function render(){
  const v=S.v;$('#wrap').classList.toggle('pr',v==='practice');document.body.dataset.v=v;
  $('#tabs').innerHTML=TABS.map(([k,l])=>`<button data-act="go" data-v="${k}" class="${(v===k||(k==='setup'&&(v==='run'||v==='result')))?'on':''}">${l}${k==='setup'&&RUN?' ●':''}</button>`).join('');
  if(v==='practice')nav();
  $('#main').innerHTML=({home,practice,setup,run:runView,result:()=>resultView(TT.find(t=>t.id===S.tid)),hist,bm})[v]();
  $('#modal').hidden=!S.modal;if(S.modal)$('#modal').innerHTML=modal();
}
function go(v){if(v==='setup'&&RUN)v='run';S.v=v;S.modal=null;$('#nav').classList.remove('open');if(v==='practice')S.t0=Date.now();render();scrollTo(0,0)}

/* ---------- home ---------- */
function home(){
  const att=Object.values(LAST),ok=att.filter(a=>a.ok===true).length,ans=att.filter(a=>a.ok!==null).length;
  const secs=A.reduce((s,a)=>s+(a.s||0),0),days=new Set(A.map(a=>dk(a.t)));
  let st=0,d=new Date();if(!days.has(dk(d.getTime())))d=new Date(d-864e5);while(days.has(dk(d.getTime()))){st++;d=new Date(d-864e5)}
  const last14=[...Array(14)].map((_,i)=>{const t=Date.now()-(13-i)*864e5;const k=dk(t);return [k.slice(8),A.filter(a=>dk(a.t)===k).length]});
  const mx=Math.max(1,...last14.map(x=>x[1]));
  const subs=Object.entries(subjects()).map(([s,cs])=>{const qs=cs.flatMap(c=>c.qs),a=qs.filter(q=>LAST[q.id]),o=a.filter(q=>LAST[q.id].ok===true).length,w=a.filter(q=>LAST[q.id].ok!==null).length;
    return `<tr><td>${s}</td><td>${a.length}/${qs.length}</td><td style="width:35%"><div class="bar"><i style="width:${qs.length?100*a.length/qs.length:0}%"></i></div></td><td>${pc(o,w)}</td></tr>`}).join('');
  const weak=D.map(c=>{const a=c.qs.filter(q=>LAST[q.id]&&LAST[q.id].ok!==null),o=a.filter(q=>LAST[q.id].ok).length;return {c,n:a.length,acc:a.length?o/a.length:1}}).filter(x=>x.n>=5&&x.acc<.65).sort((x,y)=>x.acc-y.acc).slice(0,6);
  const lq=A.length?Q[A[A.length-1].q]:null;
  return `<div class="top"><h2>Dashboard</h2><button class="btn p" data-act="go" data-v="setup">Start mock test</button>
  <button class="btn" data-act="open" data-c="${lq?lq.c.id:D[0].id}">${lq?'Continue practice':'Start practice'}</button></div>
  <div class="grid"><div class="stat"><b>${att.length}/${ALL.length}</b><span>Questions attempted</span></div><div class="stat"><b>${pc(ok,ans)}</b><span>Accuracy</span></div>
  <div class="stat"><b>${A.length}</b><span>Total attempts</span></div><div class="stat"><b>${fmt(secs)}</b><span>Time spent</span></div>
  <div class="stat"><b>${st} day${st===1?'':'s'}</b><span>Current streak</span></div><div class="stat"><b>${TT.length}</b><span>Mock tests taken</span></div></div>
  <div class="card"><h3>Last 14 days</h3><div class="days">${last14.map(([k,n])=>`<div title="${n} attempts"><span>${n||''}</span><i style="height:${100*n/mx}%"></i><span>${k}</span></div>`).join('')}</div></div>
  <div class="card"><h3>Subjects</h3><table><tr><th>Subject</th><th>Attempted</th><th>Progress</th><th>Accuracy</th></tr>${subs}</table></div>
  ${weak.length?`<div class="card"><h3>Weak chapters</h3>${weak.map(x=>`<div class="row" style="padding:5px 0"><span class="sp">${x.c.title} <span class="mut">(${x.c.subject})</span></span><span class="chip b">${Math.round(100*x.acc)}% of ${x.n}</span><button class="btn" data-act="open" data-c="${x.c.id}">Practice</button></div>`).join('')}</div>`:''}
  <div class="card"><h3>Recent mock tests</h3>${TT.length?testTable(TT.slice(0,5)):'<span class="mut">No tests yet.</span>'}</div>`;
}
const testTable=l=>`<table><tr><th>Date</th><th>Test</th><th>Score</th><th>Accuracy</th><th>Time</th><th></th></tr>${l.map(t=>{const c=t.items.filter(i=>i.st==='c').length,w=t.items.filter(i=>i.st==='w').length;return `<tr><td>${dt(t.ts)}</td><td>${t.label}</td><td><b>${t.score}</b>/${t.max}</td><td>${pc(c,c+w)}</td><td>${fmt(t.used)}</td><td><button class="btn" data-act="rs" data-id="${t.id}">Review</button></td></tr>`}).join('')}</table>`;

/* ---------- practice ---------- */
function nav(){
  $('#nav').innerHTML=Object.entries(subjects()).map(([s,cs])=>`<details ${cs.includes(S.c)?'open':''}><summary>${s}</summary>${cs.map(c=>{const d=c.qs.filter(q=>LAST[q.id]).length;
    return `<button class="ch ${c===S.c?'on':''}" data-act="open" data-c="${c.id}"><span>${c.title}</span><small>${d}/${c.qs.length}</small></button>`}).join('')}</details>`).join('')}
const vis=()=>S.c.qs.filter(q=>S.f==='all'||(S.f==='bm'?BM.has(q.id):status(q.id)===S.f));
function practice(){
  const list=vis(),q=S.c.qs.find(x=>x.n===S.n)||S.c.qs[0],a=LAST[q.id],locked=!!a&&!S.retry[q.id],k=kind(q);
  const att=S.c.qs.filter(x=>LAST[x.id]),ok=att.filter(x=>LAST[x.id].ok===true).length,aa=att.filter(x=>LAST[x.id].ok!==null).length;
  let h=`<div class="top"><h2>${S.c.title}<br><small class="mut" style="font-weight:400">${S.c.subject}</small></h2>
  <select id="flt">${[['all','All questions'],['new','Unattempted'],['bad','Wrong'],['ok','Correct'],['bm','Bookmarked']].map(([v,l])=>`<option value="${v}" ${S.f===v?'selected':''}>${l}</option>`).join('')}</select></div>
  <div class="mut" style="margin-bottom:10px">${att.length}/${S.c.qs.length} attempted · ${ok} correct${aa?` · accuracy ${pc(ok,aa)}`:''}</div>
  <div class="pal" style="margin-bottom:14px">${list.length?list.map(x=>`<button class="${status(x.id)} ${x.n===q.n?'cur':''}" data-act="q" data-n="${x.n}">${x.n}</button>`).join(''):'<em>No questions in this filter.</em>'}</div>`;
  const resp=locked?a.r:S.draft;
  const inp=k==='NAT'?`<input class="nat" id="nat" inputmode="decimal" placeholder="Enter number" value="${resp&&!Array.isArray(resp)?resp:''}" ${locked?'disabled':''}>`:
    LT.split('').map(l=>{let c='opt';const p=Array.isArray(resp)&&resp.includes(l);if(p)c+=' sel';if(locked&&q.a&&q.a.includes(l))c+=' ok';else if(locked&&p)c+=' bad';return `<button class="${c}" data-act="opt" data-o="${l}" ${locked?'disabled':''}>${l}</button>`}).join('');
  const pos=list.findIndex(x=>x.n===q.n);
  h+=`<div class="card"><div class="row"><div class="sp">${qchips(q)}</div>${PT?'<span class="timer" id="sw" title="Time on this question">0:00</span>':''}<button class="btn" data-act="pt">⏱ Stopwatch: ${PT?'On':'Off'}</button><button class="btn" data-act="bm" data-id="${q.id}">${BM.has(q.id)?'★ Bookmarked':'☆ Bookmark'}</button></div>
  ${qimg(q)}${k==='MSQ'?'<div class="mut">Select all correct options.</div>':''}<div class="ans">${inp}</div>
  <div class="act"><button class="btn" data-act="prev" ${pos<=0?'disabled':''}>← Prev</button>
  ${locked?'<button class="btn" data-act="retry">Retry</button>':'<button class="btn p" data-act="sub">Submit</button><button class="btn" data-act="clr">Clear</button>'}
  <button class="btn" data-act="solt">${S.sol[q.id]?'Hide solution':'Show solution'}</button><button class="btn" data-act="next" ${pos>=list.length-1?'disabled':''}>Next →</button></div>`;
  if(locked)h+=a.ok===null?`<div class="fb neu">Answer key not available for this question.</div>`:`<div class="fb ${a.ok?'ok':'bad'}">${a.ok?'Correct ✓':'Wrong ✗'} — Correct answer: ${ansText(q)}${a.s?` · Time: ${fmt(a.s)}`:''}</div>`;
  if(S.sol[q.id])h+=simg(q);
  return h+`<div class="hint">Keys: A–D select · Enter submit/next · ← → navigate · S solution · B bookmark</div></div>`;
}
function pgo(d){const l=vis(),i=l.findIndex(x=>x.n===S.n)+d;if(l[i]){S.n=l[i].n;S.draft=[];S.t0=Date.now();render();scrollTo(0,0)}}
function psub(){
  const q=S.c.qs.find(x=>x.n===S.n);let r;
  if(kind(q)==='NAT'){r=($('#nat').value||'').trim();if(!r)return}else{r=S.draft.slice();if(!r.length)return}
  const ok=check(q,r);A.push({q:q.id,t:Date.now(),r,ok,s:PT?Math.min(7200,Math.round((Date.now()-S.t0)/1000)):0,m:'p'});saveA();rebuild();delete S.retry[q.id];S.sol[q.id]=true;render()}
function popt(l){const q=S.c.qs.find(x=>x.n===S.n);if((LAST[q.id]&&!S.retry[q.id])||kind(q)==='NAT')return;
  S.draft=kind(q)==='MSQ'?(S.draft.includes(l)?S.draft.filter(x=>x!==l):[...S.draft,l]):[l];render()}

/* ---------- test setup ---------- */
let GS=Object.assign({n:65,d:'',ng:true,tm:true,pref:'all',rep:false},ls.get('gp.gset',{})),USEDFROM=ls.get('gp.usedfrom',0);
const saveGS=()=>ls.set('gp.gset',GS);
const usedSet=()=>{const u=new Set();TT.filter(t=>t.ts>USEDFROM).forEach(t=>t.items.forEach(i=>u.add(i.q)));if(RUN)RUN.items.forEach(i=>u.add(i.q));return u};
const gTot=()=>{const k=Object.keys(subjects()),m=k.reduce((x,s)=>x+(GW[s]||0),0);return {m,lo:k.reduce((x,s)=>x+Math.ceil((GW[s]||0)/2),0),hi:m}};
function setup(){
  const subs=Object.keys(subjects()),used=usedSet(),g=gTot();
  const rows=subs.map(sb=>{const all=ALL.filter(q=>q.c.subject===sb&&q.a),fresh=all.filter(q=>!used.has(q.id)),f1=fresh.filter(q=>(q.m||1)===1).length,f2=fresh.filter(q=>(q.m||1)===2).length;
    return `<div class="srow"><div class="sn">${sb}<div class="mut">${fresh.length} of ${all.length} unused (${f1}×1m, ${f2}×2m)</div></div><div style="white-space:nowrap"><input type="number" class="gw" data-s="${sb}" min="0" max="100" value="${GW[sb]||0}" style="width:76px"> marks</div></div>`}).join('');
  return `<div class="top"><h2>Mock test</h2>${RUN?'<button class="btn p" data-act="go" data-v="run">Resume running test</button>':''}</div>
  <div class="card"><h3>1. Marks per subject</h3>${rows}<div class="srow"><div class="sn"><b>Total</b><div class="mut" id="gwq">Possible question count: ${g.lo} – ${g.hi}</div></div><div style="white-space:nowrap"><b id="gwt">${g.m}</b> marks</div></div>
  <div class="act"><button class="btn" data-act="gate">GATE preset (100 marks · 65 Q)</button><button class="btn" data-act="clr0">Set all to 0</button></div></div>
  <div class="card"><h3>2. Test settings</h3><div class="sel2">
  <label>Total questions<input type="number" id="gn" min="1" max="200" value="${GS.n||''}" placeholder="auto"></label>
  <label>Duration (minutes)<input type="number" id="gd" min="1" max="400" value="${GS.d||''}" placeholder="auto" ${GS.tm?'':'disabled'}></label>
  <label>Prefer<select id="gpf"><option value="all" ${GS.pref==='all'?'selected':''}>Random</option><option value="new" ${GS.pref==='new'?'selected':''}>Not yet practiced first</option></select></label></div>
  <label class="row" style="margin-bottom:6px"><input type="checkbox" id="gtm" ${GS.tm?'checked':''}> <b>Timer ON</b> — countdown with auto-submit (turn off for an untimed test; you can still pause a timed test)</label>
  <label class="row"><input type="checkbox" id="gng" ${GS.ng?'checked':''}> Negative marking (MCQ only: −1/3 for 1 mark, −2/3 for 2 marks; MSQ/NAT none)</label>
  <label class="row" style="margin-top:6px"><input type="checkbox" id="grp" ${GS.rep?'checked':''}> Allow repeated questions if unused ones run out</label>
  <div class="mut" style="margin:10px 0">Questions that appeared in an earlier mock test are never repeated (${used.size} used so far). Number of questions must be between ${g.lo} and ${g.hi} for these marks (each question is 1 or 2 marks); leave it empty for a random mix.</div>
  <div class="act"><button class="btn p" data-act="startt">Generate &amp; start test</button><button class="btn" data-act="rused">Reset used questions</button></div><div id="serr" class="fb bad" hidden></div></div>
  <div class="card"><h3>Previous tests</h3>${TT.length?testTable(TT.slice(0,8)):'<span class="mut">No tests yet.</span>'}</div>`;
}
function startT(){
  const err=m=>{const e=$('#serr');e.textContent=m;e.hidden=false;scrollTo(0,document.body.scrollHeight)};
  const subs=Object.keys(subjects()).filter(s=>(GW[s]||0)>0),N=+GS.n||0;
  if(!subs.length)return err('Set marks for at least one subject.');
  const T=Object.fromEntries(subs.map(s=>[s,GW[s]])),lo=subs.reduce((x,s)=>x+Math.ceil(T[s]/2),0),hi=subs.reduce((x,s)=>x+T[s],0);
  if(N&&(N<lo||N>hi))return err(`For these marks the number of questions must be between ${lo} and ${hi}. Change the total questions or the marks.`);
  const K={};subs.forEach(s=>K[s]=0);
  if(N){subs.forEach(s=>K[s]=Math.ceil(T[s]/2));let rem=N-lo;while(rem>0){const c=subs.filter(s=>K[s]<T[s]),w=c.reduce((x,s)=>x+T[s]-K[s],0);let r=Math.random()*w,p=c[0];for(const s of c){r-=T[s]-K[s];if(r<=0){p=s;break}}K[p]++;rem--}}
  const used=usedSet(),sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const ord=a=>GS.pref==='new'?[...a.filter(q=>!LAST[q.id]),...a.filter(q=>LAST[q.id])]:a;
  const pool=[],short=[];let reps=0;
  subs.forEach(s=>{
    const all=ALL.filter(q=>q.c.subject===s&&q.a),fresh=ord(sh(all.filter(q=>!used.has(q.id)))),old=GS.rep?ord(sh(all.filter(q=>used.has(q.id)))):[],t=T[s];let pick=null;
    if(K[s]){const a=2*K[s]-t,b=t-K[s],tp=P=>{const o=P.filter(q=>(q.m||1)===1),w=P.filter(q=>(q.m||1)===2);return o.length>=a&&w.length>=b?[...o.slice(0,a),...w.slice(0,b)]:null};pick=tp(fresh)||tp([...fresh,...old])}
    if(!pick){pick=[];let sum=0;for(const q of [...fresh,...old]){const m=q.m||1;if(sum+m<=t){pick.push(q);sum+=m;if(sum===t)break}}if(sum<t)short.push(`${s} (${sum}/${t} marks)`)}
    reps+=pick.filter(q=>used.has(q.id)).length;pool.push(...sh(pick))});
  if(!pool.length)return err('No unused questions left for the chosen subjects. Use "Reset used questions" or allow repeats.');
  if(short.length&&!confirm('Not enough unused questions for: '+short.join(', ')+'.\nThe test will have fewer marks for these subjects. Continue?'))return;
  pool.sort((x,y)=>(y.c.subject==='General Aptitude')-(x.c.subject==='General Aptitude'));
  const total=pool.reduce((x,q)=>x+(q.m||1),0),d=+GS.d||Math.max(1,Math.round(total*1.8));
  launch(pool,d,GS.ng,`Mock · ${pool.length}Q · ${total} marks`,GS.tm,pool.filter(q=>!used.has(q.id)).length)}
function launch(pool,d,ng,label,tm,fresh){
  RUN={id:Date.now(),ts:Date.now(),dur:tm?d*60:0,timed:!!tm,fresh,pt:0,paused:0,hide:0,neg:ng,label,end:tm?Date.now()+d*60000:0,i:0,lastsw:Date.now(),items:pool.map(q=>({q:q.id,r:null,mk:0,v:0,s:0}))};
  RUN.items[0].v=1;ls.set('gp.run',RUN);S.v='run';render();scrollTo(0,0)}

/* ---------- test runner ---------- */
const saveRun=()=>ls.set('gp.run',RUN);
function accrue(){const it=RUN.items[RUN.i];it.s+=Math.round((Date.now()-RUN.lastsw)/1000);RUN.lastsw=Date.now()}
function rgo(j){if(j<0||j>=RUN.items.length)return;accrue();RUN.i=j;RUN.items[j].v=1;saveRun();render();scrollTo(0,0)}
const hasR=it=>it.r!=null&&(Array.isArray(it.r)?it.r.length>0:String(it.r).trim()!=='');
const rst=it=>!it.v?'nv':it.mk?'mk':hasR(it)?'ans':'na';
function runView(){
  const it=RUN.items[RUN.i],q=Q[it.q],k=kind(q),cnt={};RUN.items.forEach(x=>{const s=rst(x);cnt[s]=(cnt[s]||0)+1});
  const inp=k==='NAT'?`<input class="nat" id="rnat" inputmode="decimal" placeholder="Enter number" value="${it.r!=null?it.r:''}">`:
    LT.split('').map(l=>`<button class="opt ${Array.isArray(it.r)&&it.r.includes(l)?'sel':''}" data-act="ropt" data-o="${l}">${l}</button>`).join('');
  const clk=RUN.timed?`${RUN.hide?'':`<span class="timer" id="clock">${fmt((RUN.paused?RUN.end-RUN.paused:RUN.end-Date.now())/1000)}</span>`}<button class="btn" data-act="rhide">${RUN.hide?'Show timer':'Hide timer'}</button><button class="btn" data-act="rpause">${RUN.paused?'▶ Resume':'⏸ Pause'}</button>`:'<span class="chip">Untimed</span>';
  const head=`<div class="top"><h2>${RUN.label} ${RUN.fresh!=null?`<span class="chip ${RUN.fresh===RUN.items.length?'o':'w'}">${RUN.fresh}/${RUN.items.length} new questions</span>`:''}</h2>${clk}<button class="btn d" data-act="submitT">Submit test</button><button class="btn" data-act="discard">Discard</button></div>`;
  if(RUN.paused)return head+`<div class="card" style="text-align:center;padding:40px 14px"><h2>⏸ Test paused</h2><p class="mut">Timer is stopped and the question is hidden.</p><button class="btn p" data-act="rpause">▶ Resume test</button></div>`;
  return head+`
  <div class="runwrap"><div class="card"><div class="row"><div class="sp"><span class="chip">Q ${RUN.i+1} of ${RUN.items.length}</span><span class="chip">${q.m||1} mark${(q.m||1)>1?'s':''}</span><span class="chip">${k}</span>${q.y?`<span class="chip">${q.y}</span>`:''}</div></div>
  ${qimg(q)}${k==='MSQ'?'<div class="mut">Select all correct options.</div>':''}<div class="ans">${inp}</div>
  <div class="runbar"><button class="btn p" data-act="rsn">Save &amp; Next</button><button class="btn m" data-act="rmk">Mark &amp; Next</button><button class="btn" data-act="rclr">Clear</button><button class="btn" data-act="rprev" ${RUN.i?'':'disabled'}>← Prev</button><button class="btn" data-act="rnext" ${RUN.i>=RUN.items.length-1?'disabled':''}>Next →</button></div></div>
  <aside class="card"><h3>Question palette</h3><div class="pal">${RUN.items.map((x,i)=>`<button class="${rst(x)} ${i===RUN.i?'cur':''}" data-act="rj" data-i="${i}">${i+1}</button>`).join('')}</div>
  <div class="legend"><span><i style="background:var(--acs)"></i>Answered ${cnt.ans||0}</span><span><i style="background:var(--badb)"></i>Not answered ${cnt.na||0}</span><span><i></i>Not visited ${cnt.nv||0}</span><span><i style="background:var(--mkb)"></i>Marked ${cnt.mk||0}</span></div></aside></div>`;
}
function finish(){
  accrue();
  const items=RUN.items.map(it=>{const q=Q[it.q],m=q.m||1,k=kind(q);let st='u',sc=0;
    if(hasR(it)){const ok=check(q,it.r);st=ok?'c':'w';sc=ok?m:(RUN.neg&&k==='MCQ'?-m/3:0)}
    return {q:it.q,r:hasR(it)?it.r:null,s:it.s,mk:it.mk,st,sc:+sc.toFixed(2),m}});
  const T={id:RUN.id,ts:RUN.ts,dur:RUN.dur,timed:RUN.timed,used:RUN.timed?Math.min(RUN.dur,Math.round((Date.now()-RUN.ts)/1000-(RUN.pt||0))):Math.round((Date.now()-RUN.ts)/1000-(RUN.pt||0)),neg:RUN.neg,label:RUN.label,items,score:+items.reduce((s,i)=>s+i.sc,0).toFixed(2),max:items.reduce((s,i)=>s+i.m,0)};
  TT.unshift(T);ls.set('gp.tests',TT);
  items.forEach(i=>{if(i.st!=='u')A.push({q:i.q,t:Date.now(),r:i.r,ok:i.st==='c',s:i.s,m:'t'})});rebuild();saveA();
  RUN=null;ls.del('gp.run');S.v='result';S.tid=T.id;S.rf='all';render();scrollTo(0,0)}

/* ---------- result / review ---------- */
function resultView(T){
  if(!T)return '<div class="card">Test not found.</div>';
  const c=T.items.filter(i=>i.st==='c').length,w=T.items.filter(i=>i.st==='w').length,u=T.items.length-c-w;
  const bySub={};T.items.forEach(i=>{const s=Q[i.q].c.subject;const b=bySub[s]=bySub[s]||{n:0,c:0,w:0,sc:0,mx:0,s:0};b.n++;b.mx+=i.m;b.sc+=i.sc;b.s+=i.s;if(i.st==='c')b.c++;if(i.st==='w')b.w++});
  const rows=T.items.map((i,x)=>({...i,x})).filter(i=>S.rf==='all'||i.st===S.rf);
  return `<div class="top"><h2>Result — ${T.label}</h2><span class="mut">${dt(T.ts)}</span><button class="btn" data-act="go" data-v="setup">New test</button></div>
  <div class="grid"><div class="stat"><b>${T.score} / ${T.max}</b><span>Score${T.neg?' (negative marking on)':''}</span></div><div class="stat"><b>${c}</b><span>Correct</span></div><div class="stat"><b>${w}</b><span>Wrong</span></div>
  <div class="stat"><b>${u}</b><span>Unattempted</span></div><div class="stat"><b>${pc(c,c+w)}</b><span>Accuracy</span></div><div class="stat"><b>${fmt(T.used)}</b><span>${T.timed===false?'time taken (untimed)':'of '+fmt(T.dur)+' used'}</span></div></div>
  <div class="card"><h3>Subject-wise</h3><table><tr><th>Subject</th><th>Qs</th><th>Correct</th><th>Wrong</th><th>Score</th><th>Avg time/Q</th></tr>${Object.entries(bySub).map(([s,b])=>`<tr><td>${s}</td><td>${b.n}</td><td>${b.c}</td><td>${b.w}</td><td>${+b.sc.toFixed(2)}/${b.mx}</td><td>${fmt(b.s/b.n)}</td></tr>`).join('')}</table></div>
  <div class="card"><div class="row"><h3 class="sp">Questions</h3>${[['all','All'],['c','Correct'],['w','Wrong'],['u','Unattempted']].map(([v,l])=>`<button class="btn ${S.rf===v?'p':''}" data-act="rf" data-v="${v}">${l}</button>`).join('')}</div>
  <table><tr><th>#</th><th>Chapter</th><th>Your answer</th><th>Correct</th><th>Marks</th><th>Time</th><th></th></tr>${rows.map(i=>{const q=Q[i.q];return `<tr><td>${i.x+1}</td><td>${q.c.title} · Q${q.n}</td><td>${rText(i.r)}</td><td>${ansText(q)}</td>
  <td><span class="chip ${i.st==='c'?'o':i.st==='w'?'b':''}">${i.st==='u'?'0':(i.sc>0?'+':'')+i.sc}</span></td><td>${fmt(i.s)}</td><td><button class="btn" data-act="view" data-id="${i.q}" data-t="${T.id}">View</button></td></tr>`}).join('')}</table></div>`;
}
function modal(){
  const q=Q[S.modal.id],T=S.modal.t&&TT.find(t=>t.id==S.modal.t),it=T&&T.items.find(i=>i.q===q.id),a=it?{r:it.r,ok:it.st==='u'?null:it.st==='c',s:it.s}:LAST[q.id];
  return `<div><div class="row"><div class="sp">${qchips(q)}</div><button class="btn" data-act="bm" data-id="${q.id}">${BM.has(q.id)?'★':'☆'}</button><button class="btn" data-act="close">✕ Close</button></div>
  ${qimg(q)}<div class="fb ${a&&a.ok===true?'ok':a&&a.ok===false?'bad':'neu'}">Your answer: ${a?rText(a.r):'—'} · Correct answer: ${ansText(q)}${a?` · Time: ${fmt(a.s||0)}`:''}</div>${simg(q)}</div>`;
}

/* ---------- history / bookmarks ---------- */
function hist(){
  let h=`<div class="top"><h2>History</h2><button class="btn ${S.hist==='tests'?'p':''}" data-act="ht" data-v="tests">Mock tests (${TT.length})</button><button class="btn ${S.hist==='att'?'p':''}" data-act="ht" data-v="att">All attempts (${A.length})</button>
  <span class="sp"></span><button class="btn" data-act="exp">Export backup</button><button class="btn" data-act="imp">Import backup</button><button class="btn d" data-act="wipe">Clear all data</button></div>`;
  if(S.hist==='tests')return h+`<div class="card">${TT.length?testTable(TT).replace(/<\/table>/,'</table>'):'<span class="mut">No mock tests yet.</span>'}</div>`;
  const f=S.af||'all',list=A.map((a,i)=>({...a,i})).reverse().filter(a=>f==='all'||(f==='ok'&&a.ok===true)||(f==='bad'&&a.ok===false)||(f==='t'&&a.m==='t')||(f==='p'&&a.m==='p'));
  return h+`<div class="card"><div class="row" style="margin-bottom:8px"><select id="af">${[['all','All'],['ok','Correct'],['bad','Wrong'],['p','Practice'],['t','Mock test']].map(([v,l])=>`<option value="${v}" ${f===v?'selected':''}>${l}</option>`).join('')}</select><span class="mut">${list.length} attempts</span></div>
  <table><tr><th>When</th><th>Question</th><th>Result</th><th>Your answer</th><th>Time</th><th>Mode</th><th></th></tr>${list.slice(0,S.hl).map(a=>{const q=Q[a.q];return `<tr><td>${dt(a.t)}</td><td>${q.c.title} · Q${q.n}</td><td><span class="chip ${a.ok===true?'o':a.ok===false?'b':''}">${a.ok===true?'Correct':a.ok===false?'Wrong':'No key'}</span></td><td>${rText(a.r)}</td><td>${fmt(a.s||0)}</td><td>${a.m==='t'?'Test':'Practice'}</td><td><button class="btn" data-act="view" data-id="${a.q}">View</button></td></tr>`}).join('')}</table>
  ${list.length>S.hl?'<div class="act"><button class="btn" data-act="more">Show more</button></div>':''}</div>`;
}
function bm(){
  const l=[...BM].map(id=>Q[id]).filter(Boolean);
  return `<div class="top"><h2>Bookmarks (${l.length})</h2></div><div class="card">${l.length?`<table>${l.map(q=>`<tr><td>${q.c.subject}</td><td>${q.c.title} · Q${q.n}</td><td>${q.y||''}</td><td>${status(q.id)==='new'?'Unattempted':status(q.id)==='ok'?'Correct':'Wrong'}</td><td><button class="btn" data-act="view" data-id="${q.id}">View</button> <button class="btn" data-act="bm" data-id="${q.id}">Remove</button></td></tr>`).join('')}</table>`:'<span class="mut">Nothing bookmarked yet. Use ☆ on any question.</span>'}</div>`;
}

/* ---------- events ---------- */
const acts={
  go:d=>go(d.v),menu:()=>$('#nav').classList.toggle('open'),
  inv:()=>{INV=!INV;ls.set('gp.inv',INV);document.body.classList.toggle('inv',INV)},pt:()=>{PT=!PT;ls.set('gp.pt',PT);S.t0=Date.now();render()},
  zimg:d=>{$('#lb').innerHTML=`<button class="btn p" data-act="lbx">✕ Close</button><img src="${d.s}">`;$('#lb').hidden=false},lbx:()=>{$('#lb').hidden=true},
  rhide:()=>{RUN.hide=RUN.hide?0:1;saveRun();render()},
  rpause:()=>{if(RUN.paused){const n=Date.now(),dl=n-RUN.paused;RUN.end+=dl;RUN.pt=(RUN.pt||0)+dl/1000;RUN.paused=0;RUN.lastsw=n}else{accrue();RUN.paused=Date.now()}saveRun();render()},
  discard:()=>{if(confirm('Discard this test? Nothing will be saved, and its questions stay unused.')){RUN=null;ls.del('gp.run');S.v='setup';render()}},
  open:d=>{S.c=CH[d.c];S.n=S.c.qs[0].n;S.f='all';S.draft=[];S.v='practice';S.modal=null;S.t0=Date.now();$('#nav').classList.remove('open');render();scrollTo(0,0)},
  q:d=>{S.n=+d.n;S.draft=[];S.t0=Date.now();render()},prev:()=>pgo(-1),next:()=>pgo(1),opt:d=>popt(d.o),sub:psub,clr:()=>{S.draft=[];render()},
  retry:()=>{const q=S.c.qs.find(x=>x.n===S.n);S.retry[q.id]=1;S.draft=[];S.t0=Date.now();render()},
  solt:()=>{const q=S.c.qs.find(x=>x.n===S.n);S.sol[q.id]=!S.sol[q.id];render()},
  bm:d=>{BM.has(d.id)?BM.delete(d.id):BM.add(d.id);saveBM();render()},
  startt:startT,gate:()=>{GW=Object.assign({},GW0);GS.n=65;ls.set('gp.gw',GW);saveGS();render()},clr0:()=>{Object.keys(subjects()).forEach(k=>GW[k]=0);ls.set('gp.gw',GW);render()},rused:()=>{if(confirm('Allow questions from earlier mock tests to be picked again?')){USEDFROM=Date.now();ls.set('gp.usedfrom',USEDFROM);render()}},ropt:d=>{const it=RUN.items[RUN.i],q=Q[it.q];it.r=kind(q)==='MSQ'?(Array.isArray(it.r)&&it.r.includes(d.o)?it.r.filter(x=>x!==d.o):[...(it.r||[]),d.o]):[d.o];saveRun();render()},
  rclr:()=>{RUN.items[RUN.i].r=null;saveRun();render()},rsn:()=>{RUN.items[RUN.i].mk=0;rgo(Math.min(RUN.i+1,RUN.items.length-1))},
  rmk:()=>{RUN.items[RUN.i].mk=1;rgo(Math.min(RUN.i+1,RUN.items.length-1))},rprev:()=>rgo(RUN.i-1),rnext:()=>rgo(RUN.i+1),rj:d=>rgo(+d.i),
  submitT:()=>{const n=RUN.items.filter(hasR).length;if(confirm(`Submit test? You answered ${n} of ${RUN.items.length} questions.`))finish()},
  rs:d=>{S.tid=+d.id;S.v='result';S.rf='all';render();scrollTo(0,0)},rf:d=>{S.rf=d.v;render()},
  view:d=>{S.modal={id:d.id,t:d.t};render()},close:()=>{S.modal=null;render()},ht:d=>{S.hist=d.v;S.hl=60;render()},more:()=>{S.hl+=100;render()},
  exp:()=>{const b=new Blob([JSON.stringify({v:1,attempts:A,tests:TT,bookmarks:[...BM],usedFrom:USEDFROM,gw:GW,gs:GS})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='gate-pyq-backup-'+dk(Date.now())+'.json';a.click()},
  imp:()=>$('#imp').click(),
  wipe:()=>{if(confirm('Delete ALL attempts, tests and bookmarks? Export a backup first!')&&confirm('Really delete everything?')){A=[];TT=[];BM=new Set();RUN=null;['gp.attempts','gp.tests','gp.bm','gp.run','gp.usedfrom'].forEach(ls.del);rebuild();render()}}
};
document.addEventListener('click',e=>{const t=e.target;if(t.id==='modal'){S.modal=null;render();return}const b=t.closest('[data-act]');if(b&&acts[b.dataset.act])acts[b.dataset.act](b.dataset)});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='flt'){S.f=t.value;const l=vis();if(l.length&&!l.some(x=>x.n===S.n))S.n=l[0].n;S.draft=[];render()}
  else if(t.id==='af'){S.af=t.value;S.hl=60;render()}
  else if(t.id==='theme'){document.documentElement.dataset.theme=t.value;try{localStorage.setItem('gp.theme',t.value)}catch(e){}}
  else if(t.id==='zoom'){ZM=+t.value;ls.set('gp.zoom',ZM);render()}
  else if(t.id==='imp'){const f=t.files[0];if(!f)return;f.text().then(x=>{try{const d=JSON.parse(x);if(!Array.isArray(d.attempts))throw 0;if(!confirm('Import backup? This replaces current data.'))return;
    A=d.attempts;TT=d.tests||[];BM=new Set(d.bookmarks||[]);if(d.usedFrom!=null){USEDFROM=d.usedFrom;ls.set('gp.usedfrom',USEDFROM)}if(d.gw){GW=Object.assign({},GW0,d.gw);ls.set('gp.gw',GW)}if(d.gs){GS=Object.assign(GS,d.gs);saveGS()}saveA();ls.set('gp.tests',TT);saveBM();rebuild();render()}catch(e){alert('Invalid backup file.')}t.value=''})}
  else if(t.classList&&t.classList.contains('gw')){GW[t.dataset.s]=Math.max(0,+t.value||0);ls.set('gp.gw',GW);const g=gTot();$('#gwt').textContent=g.m;$('#gwq').textContent=`Possible question count: ${g.lo} – ${g.hi}`}
  else if(t.id==='gn'){GS.n=+t.value||'';saveGS()}else if(t.id==='gd'){GS.d=+t.value||'';saveGS()}else if(t.id==='gpf'){GS.pref=t.value;saveGS()}else if(t.id==='gng'){GS.ng=t.checked;saveGS()}else if(t.id==='gtm'){GS.tm=t.checked;saveGS();$('#gd').disabled=!t.checked}else if(t.id==='grp'){GS.rep=t.checked;saveGS()}});
document.addEventListener('input',e=>{if(e.target.id==='rnat'&&RUN){RUN.items[RUN.i].r=e.target.value;saveRun()}});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||S.modal&&e.key!=='Escape')return;
  if(e.key==='Escape'&&!$('#lb').hidden){$('#lb').hidden=true;return}
  if(e.key==='Escape'&&S.modal){S.modal=null;render();return}
  const typing=/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
  if(S.v==='practice'){const q=S.c.qs.find(x=>x.n===S.n);
    if(e.key==='Enter'){e.preventDefault();LAST[q.id]&&!S.retry[q.id]?pgo(1):psub()}
    else if(typing)return;else if(e.key==='ArrowRight')pgo(1);else if(e.key==='ArrowLeft')pgo(-1);
    else if(/^[a-d1-4]$/i.test(e.key))popt(/\d/.test(e.key)?LT[e.key-1]:e.key.toLowerCase());
    else if(/^s$/i.test(e.key))acts.solt();else if(/^b$/i.test(e.key))acts.bm({id:q.id})}
  else if(S.v==='run'&&RUN&&!RUN.paused&&!typing){const q=Q[RUN.items[RUN.i].q];
    if(e.key==='ArrowRight')rgo(RUN.i+1);else if(e.key==='ArrowLeft')rgo(RUN.i-1);else if(e.key==='Enter')acts.rsn();
    else if(/^[a-d1-4]$/i.test(e.key)&&kind(q)!=='NAT')acts.ropt({o:/\d/.test(e.key)?LT[e.key-1]:e.key.toLowerCase()})}});
setInterval(()=>{
  if(S.v==='run'&&RUN){if(RUN.timed&&!RUN.paused){const left=(RUN.end-Date.now())/1000,c=$('#clock');if(c){c.textContent=fmt(left);c.classList.toggle('low',left<300)}if(left<=0){alert('Time is up! Your test will be submitted.');finish()}}}
  else if(S.v==='practice'){const c=$('#sw');if(c)c.textContent=fmt((Date.now()-S.t0)/1000)}
},1000);
if(RUN)S.v='run';
render();
})();
