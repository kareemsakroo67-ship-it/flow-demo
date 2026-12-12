/* FLOW demo: workflows as triggers plus steps, runs logged with payloads, retry from the failed step.
   Bilingual: Arabic (default, RTL) and English. */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const S={get(k,d){try{const v=localStorage.getItem('flow.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('flow.'+k,JSON.stringify(v))}catch(e){}}};

let L=S.get('lang','ar'); if(L!=='ar'&&L!=='en')L='ar';

const T={
 en:{
  bar:'Working demo · sample workflows, simulated runs. Nothing is sent to a real service.',
  navWf:'Workflows',navConn:'Connections',
  wfT:'Workflows',wfS:'A workflow is a trigger and a sequence of steps. Every run is logged with what each step sent and what came back.',
  steps:'steps',lastRun:'last run',run:'Run',never:'never run',open:'Open',
  trig:'Trigger',when:'When',everyRun:'every run',
  wfDetail:'Steps',wfDetailS:'Each step has one job and a named output. A failed step stops the run instead of half-finishing it.',
  runT:'Run this workflow',runS:'Pick a sample payload, or run the one that fails and fix it.',runBtn:'Run workflow',
  payload:'Payload',recentRuns:'Recent runs',noRuns:'No runs yet.',
  runDetail:'Run',runDetailS:'What every step sent and what came back.',runPayload:'Payload',
  retry:'Retry from the failed step',retryOk:'Run resumed from the failed step',retryFail:'Still failing: the payload has the same problem',
  retried:'resumed',skipped:'skipped',ok:'ok',failed:'failed',running:'running',
  stoppedAt:'Stopped at',duration:'duration',ms:'ms',
  connT:'Connections',connS:'A connector that is off makes its step fail at run time, the way a revoked token would.',
  connOn:'on',connOff:'off',disabled:'disabled',
  whatSent:'sent',whatBack:'received',errorLbl:'error',
  stepsCount:(a)=>`${a} steps`,ago:'ago',
  langBtn:'العربية',runDone:'Run finished',runFailed:'Run stopped at the failing step',
  needJson:'That payload is not valid JSON',fixHint:'Fix the payload, then retry from the failed step.'
 },
 ar:{
  bar:'تجربة شغالة · مسارات نموذجية وتشغيل محاكى. مفيش إرسال لأي خدمة حقيقية.',
  navWf:'المسارات',navConn:'الربط',
  wfT:'المسارات',wfS:'المسار هو مُشغِّل وسلسلة خطوات. كل تشغيل بيتسجل فيه كل خطوة بعتت إيه ورجع لها إيه.',
  steps:'خطوات',lastRun:'آخر تشغيل',run:'شغّل',never:'ما اتشغلش',open:'افتح',
  trig:'المُشغِّل',when:'لما',everyRun:'كل تشغيل',
  wfDetail:'الخطوات',wfDetailS:'كل خطوة ليها شغلة واحدة ومخرج باسم. الخطوة اللي بتفشل بتوقف التشغيل بدل ما تخلّيه نصّه.',
  runT:'شغّل المسار ده',runS:'اختار بيانات نموذجية، أو شغّل اللي بيفشل وصلّحه.',runBtn:'شغّل المسار',
  payload:'البيانات',recentRuns:'آخر التشغيلات',noRuns:'مفيش تشغيلات لسه.',
  runDetail:'تشغيل',runDetailS:'كل خطوة بعتت إيه ورجع لها إيه.',runPayload:'البيانات',
  retry:'أعد من الخطوة اللي فشلت',retryOk:'التشغيل كمّل من الخطوة اللي فشلت',retryFail:'لسه بيفشل: البيانات فيها نفس المشكلة',
  retried:'اتعاد',skipped:'اتخطّت',ok:'تمام',failed:'فشلت',running:'بيتشغّل',
  stoppedAt:'وقف عند',duration:'المدة',ms:'مللي ثانية',
  connT:'الربط',connS:'أي ربط مقفول بيخلّي خطوته تفشل وقت التشغيل، زي توكن اتلغى.',
  connOn:'مفتوح',connOff:'مقفول',disabled:'مقفول',
  whatSent:'اتبعت',whatBack:'رجع',
  stepsCount:(a)=>`${a} خطوات`,ago:'',
  langBtn:'English',runDone:'التشغيل خلص',runFailed:'التشغيل وقف عند الخطوة اللي فشلت',
  needJson:'البيانات دي مش JSON صحيح',fixHint:'صلّح البيانات، وبعدين أعد من الخطوة اللي فشلت.'
 }
};
function t(k,a){let v=T[L][k];if(v===undefined)v=T.en[k];if(typeof v==='function')return v(a);return v}
function loc(){return L==='ar'?'ar-EG':'en-US'}
function num(n){return Number(n).toLocaleString(loc())}
function f(o,k){return (L==='ar'&&o[k+'Ar'])?o[k+'Ar']:o[k]}
function setLang(l){L=l;S.set('lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';render()}

function connectors(){let c=S.get('conn',null);if(!c){c={};CONNECTORS.forEach(x=>c[x.id]=true);S.set('conn',c)}return c}
function saveConn(c){S.set('conn',c)}
function runs(){let r=S.get('runs',null);if(!r||!r.length||r[0].steps===undefined){r=JSON.parse(JSON.stringify(RUNS));S.set('runs',r)}
  r.forEach(x=>{if(typeof x.payload==='string'){const src=(PAYLOADS[x.payload]||LEADS[x.payload]);x.payload=src?JSON.parse(JSON.stringify(src.body)):{}}});return r}
function saveRuns(r){S.set('runs',r)}
function wf(id){return WORKFLOWS.find(w=>w.id===id)}
function conn(id){return CONNECTORS.find(c=>c.id===id)}
function statusPill(s){return `<span class="pill pill--${s}">${t(s)}</span>`}

/* ---------- run engine (simulated, deterministic) ---------- */
function stepOutcome(w,step,payload,cx){
  if(step.kind==='connector'&&cx[step.connector]===false)
    return {status:'failed',error:(L==='ar'?'الربط مقفول: ':'Connector is off: ')+f(conn(step.connector),'name'),sent:payload,back:null};
  if(step.id==='s1'||step.id==='t1') return {status:'ok',sent:payload,back:step.id==='s1'?{valid:true,checked:['order_id','customer','total']}:{phone:'+20 100 555 1212'}};
  if(step.id==='s2'){
    if(!payload.tax_id) return {status:'failed',sent:payload,back:null,error:'Xero rejected the invoice: TaxId is required',errorAr:'زيرو رفض الفاتورة: الرقم الضريبي مطلوب'};
    return {status:'ok',sent:payload,back:{invoice_id:'INV-2291',status:'AUTHORISED'}};
  }
  if(step.id==='s3') return {status:'ok',sent:{channel:'#warehouse',text:(L==='ar'?'أوردر جديد ':'New order ')+payload.order_id},back:{ts:'ok'}};
  if(step.id==='s4') return {status:'ok',sent:{to:payload.customer_email||'customer@example.com',template:'order-confirmation'},back:{message_id:'msg_8f21'}};
  if(step.id==='s5') return {status:'ok',sent:{row:[payload.order_id,payload.total,payload.currency]},back:{updatedRange:'Orders!A42:E42'}};
  if(step.id==='t2') return {status:'ok',sent:{email:payload.email},back:{contact_id:'hs_9921'}};
  if(step.id==='t3') return {status:'ok',sent:{round_robin:true},back:{owner:'Yara'}};
  if(step.id==='t4') return {status:'ok',sent:{to:payload.email,template:'welcome'},back:{message_id:'msg_77ab'}};
  return {status:'ok',sent:payload,back:{ok:true}};
}
function runWorkflow(wid,payloadKey,opts){
  const w=wf(wid),cx=connectors(),p=opts&&opts.payload?opts.payload:(wid==='w2'?LEADS[payloadKey]:PAYLOADS[payloadKey]).body;
  const startAt=opts&&opts.fromStep?w.steps.findIndex(s=>s.id===opts.fromStep):0;
  const run={id:'r'+Date.now(),wf:wid,payloadKey:payloadKey,payload:JSON.parse(JSON.stringify(p)),status:'ok',
    started:(L==='ar'?'دلوقتي':'just now'),startedAr:'دلوقتي',steps:[],resumedFrom:opts&&opts.fromStep?opts.fromStep:null};
  let failed=false;
  w.steps.forEach((s,i)=>{
    if(i<startAt){ run.steps.push({id:s.id,status:'ok',ms:0,reused:true,sent:null,back:null}); return; }
    if(failed){ run.steps.push({id:s.id,status:'skipped',ms:0}); return; }
    const o=stepOutcome(w,s,run.payload,cx);
    run.steps.push(Object.assign({id:s.id,ms:60+((i*37)%240)},o));
    if(o.status==='failed'){failed=true;run.status='failed';run.failedAt=s.id}
  });
  const all=runs();all.unshift(run);saveRuns(all);return run;
}

/* ---------- views ---------- */
function header(active){
  return `<header class="hdr"><div class="hdr__in">
    <a class="logo" href="#/workflows"><svg viewBox="0 0 64 64"><g fill="none" stroke="#7C5CFF" stroke-width="6" stroke-linecap="round"><path d="M14 18h20a12 12 0 0 1 0 24H22"/><path d="M26 50l-8-8 8-8"/></g></svg>FLOW</a>
    <nav class="nav"><a href="#/workflows" class="${active==='wf'?'on':''}">${t('navWf')}</a><a href="#/connections" class="${active==='conn'?'on':''}">${t('navConn')}</a></nav>
    <div class="sp"></div>
    <button class="lang" id="langBtn">${t('langBtn')}</button>
  </div></header>`;
}
function lastRun(wid){return runs().find(r=>r.wf===wid)}
function workflowsView(){
  const cx=connectors();
  return `${header('wf')}<div class="wrap">
    <div class="hero"><h1>${t('wfT')}</h1><p>${t('wfS')}</p></div>
    <div class="wfgrid">${WORKFLOWS.map(w=>{
      const lr=lastRun(w.id);
      return `<a class="wfcard" href="#/wf/${w.id}">
        <div class="wfcard__top"><b>${f(w,'name')}</b>${lr?statusPill(lr.status):`<span class="pill">${t('never')}</span>`}</div>
        <p class="muted">${f(w,'desc')}</p>
        <div class="chips"><span class="chip chip--trig">${t('trig')} · ${f(conn(w.trigger.connector),'name')}</span>
          <span class="chip">${t('when')} ${f(w.trigger,'event')}</span>
          <span class="chip">${num(w.steps.length)} ${t('steps')}</span></div>
        <div class="wfcard__foot"><span class="muted">${t('lastRun')}: ${lr?f(lr,'started'):t('never')}</span><span class="go">${t('open')} →</span></div>
      </a>`}).join('')}
    </div>
  </div>`;
}
function wfView(id){
  const w=wf(id); if(!w)return `${header('wf')}<div class="wrap"><p>—</p></div>`;
  const cx=connectors();
  const rs=runs().filter(r=>r.wf===id);
  const payloads=id==='w2'?[LEADS.l1]:[PAYLOADS.good,PAYLOADS.bad];
  return `${header('wf')}<div class="wrap">
    <div class="hero"><h1>${f(w,'name')}</h1><p>${f(w,'desc')}</p></div>
    <div class="two">
      <div class="panel">
        <h3>${t('trig')}</h3>
        <div class="trigbox"><span class="dotc" style="background:${conn(w.trigger.connector).color}"></span>
          <div><b>${f(conn(w.trigger.connector),'name')}</b><span class="muted"> · ${f(w.trigger,'event')}</span></div></div>
        <h3 style="margin-top:18px">${t('wfDetail')}</h3>
        <p class="muted small">${t('wfDetailS')}</p>
        <ol class="steps">${w.steps.map((s,i)=>`<li class="step">
          <span class="step__n">${num(i+1)}</span>
          <div class="step__b"><b>${f(s,'name')}</b>
            <span class="muted small">${f(s,'desc')}</span>
            <span class="chip chip--sm">${s.kind==='code'?(L==='ar'?'كود':'Code'):f(conn(s.connector),'name')}</span>
            ${s.kind==='connector'&&cx[s.connector]===false?`<span class="pill pill--failed">${t('disabled')}</span>`:''}
          </div></li>`).join('')}</ol>
      </div>
      <div>
        <div class="panel">
          <h3>${t('runT')}</h3>
          <p class="muted small">${t('runS')}</p>
          <div class="field"><label>${t('payload')}</label>
            <select id="pk">${payloads.map(p=>`<option value="${p.key}">${f(p,'label')}</option>`).join('')}</select></div>
          <button class="btn btn--primary" id="runBtn">${t('runBtn')}</button>
        </div>
        <div class="panel" style="margin-top:14px">
          <h3>${t('recentRuns')}</h3>
          ${rs.length?rs.map(r=>`<a class="runrow" href="#/run/${r.id}">
            <span class="mono">${f(r,'started')}</span>${statusPill(r.status)}
            <span class="muted">${num(r.steps.filter(s=>s.status==='ok').length)}/${num(r.steps.length)}</span></a>`).join(''):`<p class="muted small">${t('noRuns')}</p>`}
        </div>
      </div>
    </div>
  </div>`;
}
function pretty(o){try{return JSON.stringify(o,null,2)}catch(e){return String(o)}}
function runView(id){
  const r=runs().find(x=>x.id===id); if(!r)return `${header('wf')}<div class="wrap"><p>—</p></div>`;
  const w=wf(r.wf);
  const failed=r.steps.find(s=>s.status==='failed');
  const failedStep=failed?w.steps.find(s=>s.id===failed.id):null;
  return `${header('wf')}<div class="wrap">
    <div class="hero"><h1>${t('runDetail')} · ${f(w,'name')}</h1><p>${t('runDetailS')}</p></div>
    <div class="two">
      <div class="panel">
        <div class="runhead">${statusPill(r.status)}<span class="mono">${f(r,'started')}</span>
          ${r.resumedFrom?`<span class="chip chip--sm">${t('retried')}</span>`:''}</div>
        <ol class="steps steps--run">${r.steps.map((s,i)=>{
          const st=w.steps.find(x=>x.id===s.id);
          return `<li class="step step--${s.status}">
            <span class="step__n">${num(i+1)}</span>
            <div class="step__b"><b>${f(st,'name')}</b>
              <span class="pill pill--${s.status}">${t(s.status)}</span>
              ${s.ms?`<span class="muted small">${num(s.ms)} ${t('ms')}</span>`:''}
              ${s.error?`<div class="err">${L==='ar'&&s.errorAr?s.errorAr:s.error}</div>`:''}
              ${s.sent?`<details><summary>${t('whatSent')}</summary><pre>${pretty(s.sent)}</pre></details>`:''}
              ${s.back?`<details><summary>${t('whatBack')}</summary><pre>${pretty(s.back)}</pre></details>`:''}
            </div></li>`}).join('')}</ol>
        ${failed?`<div class="fixbox"><b>${t('stoppedAt')}: ${f(failedStep,'name')}</b>
          <p class="muted small">${t('fixHint')}</p>
          <div class="field"><label>${t('runPayload')}</label><textarea id="fixPayload" rows="8" dir="ltr">${pretty(r.payload)}</textarea></div>
          <button class="btn btn--primary" id="retryBtn">${t('retry')}</button></div>`:''}
      </div>
      <div class="panel">
        <h3>${t('runPayload')}</h3>
        <pre>${pretty(r.payload)}</pre>
        <p class="muted small">${num(r.steps.length)} ${t('steps')}</p>
      </div>
    </div>
  </div>`;
}
function connectionsView(){
  const cx=connectors();
  return `${header('conn')}<div class="wrap">
    <div class="hero"><h1>${t('connT')}</h1><p>${t('connS')}</p></div>
    <div class="panel"><div class="connlist">${CONNECTORS.map(c=>`<div class="connrow">
      <span class="dotc" style="background:${c.color}"></span>
      <b>${f(c,'name')}</b><span class="muted small">${f(c,'kind')}</span>
      <span class="sp"></span>
      <span class="muted small">${cx[c.id]?t('connOn'):t('connOff')}</span>
      <button class="toggle ${cx[c.id]?'on':''}" data-conn="${c.id}" aria-label="${f(c,'name')}"></button>
    </div>`).join('')}</div></div>
  </div>`;
}
function render(){
  const h=(location.hash||'#/workflows').replace('#/','');
  const parts=h.split('/');
  let body='';
  if(parts[0]==='wf')body=wfView(parts[1]);
  else if(parts[0]==='run')body=runView(parts[1]);
  else if(parts[0]==='connections')body=connectionsView();
  else body=workflowsView();
  $('#app').innerHTML=`<div class="demo"><b>FLOW</b> · ${t('bar')}</div>${body}<div class="toast" id="toast"></div>`;

  if($('#langBtn'))$('#langBtn').onclick=()=>setLang(L==='ar'?'en':'ar');
  if($('#runBtn'))$('#runBtn').onclick=()=>{
    const pk=$('#pk').value;const r=runWorkflow(parts[1],pk);
    location.hash='#/run/'+r.id;
  };
  if($('#retryBtn'))$('#retryBtn').onclick=()=>{
    let p;try{p=JSON.parse($('#fixPayload').value)}catch(e){toast(t('needJson'));return}
    const r=runs().find(x=>x.id===parts[1]);
    const nr=runWorkflow(r.wf,r.payloadKey,{fromStep:r.failedAt,payload:p});
    if(nr.status==='failed')toast(t('retryFail'));else toast(t('retryOk'));
    location.hash='#/run/'+nr.id;
  };
  $$('[data-conn]').forEach(b=>b.onclick=()=>{
    const cx=connectors();cx[b.dataset.conn]=!cx[b.dataset.conn];saveConn(cx);render()});
}
function toast(m){const el=$('#toast');if(!el)return;el.textContent=m;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),1900)}
document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';
window.addEventListener('hashchange',render);
render();
