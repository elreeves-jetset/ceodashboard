/* Read-only guidance; the sole persisted action is recording a period start.
   Calendar arithmetic uses UTC day numbers to avoid DST and timezone drift. */
(()=>{
'use strict';
const root=document.getElementById('view-energy'), KEY='myceo_cycle_starts_v1', SEED='2026-12-06', DAY=86400000;
const day=s=>Date.parse(s+'T00:00:00Z')/DAY;
const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(day(s))&&iso(day(s))===s;
const format=s=>new Date(day(s)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
let selected=today(), starts=[SEED];
try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(saved)) starts=[...new Set([SEED,...saved.filter(s=>valid(s)&&s>=SEED&&s<=today())])].sort();}catch{}
root.innerHTML=`<div class="energy-wrap">
<div class="hero"><div><div class="eyebrow">Your rhythm, at a glance</div><h1>Energy &amp; Cycle Sync</h1><p>A softer plan for your week. Take what fits, leave what doesn’t.</p></div></div>
<section class="card"><div class="energy-controls"><button class="action-btn" id="energy-prev" aria-label="Previous day">←</button><label for="energy-date">Date</label><input id="energy-date" type="date" min="1900-01-01" max="2100-12-31"><button class="action-btn" id="energy-next" aria-label="Next day">→</button><button class="action-btn" id="energy-today">Return to today</button></div><p id="energy-date-heading"></p><h2>Your cycle timeline</h2><div id="energy-timeline-summary" class="energy-timeline-summary" aria-live="polite"></div><div class="energy-timeline-scroll"><svg id="energy-chart" class="energy-chart" viewBox="0 0 760 220" role="img" aria-labelledby="energy-chart-title energy-chart-desc"></svg></div><div class="energy-timeline-key"><span><i class="energy-key-start"></i>Recorded period start</span><span><i class="energy-key-selected"></i>Selected day</span><span><i class="energy-key-week"></i>Week you’re viewing</span></div><p>Tap a day or change the date to explore. This shows dates, not energy levels or hormone measurements.</p><details><summary>What the timeline can tell you</summary><p>Cycle Day 1 is a recorded period start. Later cycle days count from that date; they do not confirm ongoing bleeding. Shading highlights the seven days used by the tiles below.</p><p>Your reported patterns are context, not predictions: bloating and lower social energy before a period; cramps or nausea around bleeding, with motivation sometimes returning. We don’t know your symptoms on a particular day unless you tell us.</p><p>With an irregular cycle, future starts, ovulation and luteal phase stay unknown. No birthday-based curves, energy scores or assumed 28-day cycle. Keep logging starts with the single button below; no daily check-ins needed.</p></details></section>
<section class="energy-week-overview" aria-labelledby="energy-week-title"><div class="energy-week-heading"><div class="eyebrow">Your week, in five little nudges</div><h2 id="energy-week-title">This week’s rhythm</h2><div class="energy-week-nav"><button type="button" class="action-btn" id="energy-week-prev" aria-label="Previous week">←</button><span id="energy-plan-date"></span><button type="button" class="action-btn" id="energy-week-next" aria-label="Next week">→</button></div><div id="energy-cycle-pills" class="energy-cycle-pills" aria-live="polite"></div><p id="energy-week-mood"></p></div><div id="energy-tiles" class="energy-tiles" aria-live="polite"></div><p class="energy-week-footnote">Weekly ideas use recorded cycle dates and your reported patterns. They don’t predict energy; how you actually feel always leads.</p></section>
<section class="card"><h2>Your cycle context</h2><div id="energy-cycle" aria-live="polite"></div><p>Your cycle is irregular, so next-period timing and luteal / ovulatory phase are not estimated. “Period Day 1” marks a recorded start; later cycle days do not confirm ongoing bleeding.</p><details><summary>Log a period start</summary><div class="energy-controls" style="margin-top:12px"><label for="energy-start">Period start</label><input id="energy-start" type="date" min="2026-12-06"><button class="action-btn" id="energy-log">Log period start</button></div><p id="energy-log-status" role="status"></p><p>Starts are saved only in this browser, separate from dashboard sync. No daily check-ins or gadgets. Select an existing new entry and use the same button to remove it; the initial 6 December record is retained.</p><p id="energy-history"></p></details></section>
<details class="card"><summary>Food, gut comfort &amp; wellbeing notes</summary><p>Food and tea suggestions are everyday options, not treatments or a required phase diet. Choose what you enjoy and tolerate. No food is reserved for a particular cycle phase.</p><p>For gut comfort: regular food and fluids, fibre increased gradually, and gentle post-meal walks. Try oats, fruit, kiwi, cooked vegetables, yoghurt or kefir if tolerated. Smaller portions may feel easier with bloating or nausea.</p><p>Teas are optional drinks, not promised remedies. Skip peppermint if it worsens reflux; check herbal products with a pharmacist if you take medicines or could be pregnant.</p><p>If symptoms regularly disrupt daily life or periods change or remain irregular, speak with your GP. Severe or worse-than-usual period pain not helped by painkillers needs urgent advice.</p><p>Further reading: <a href="https://www.nhs.uk/symptoms/period-pain/" target="_blank" rel="noopener">Period pain</a> · <a href="https://www.nhs.uk/conditions/pre-menstrual-syndrome/" target="_blank" rel="noopener">PMS</a> · <a href="https://www.nhs.uk/symptoms/bloating/" target="_blank" rel="noopener">Bloating</a> · <a href="https://www.nhs.uk/symptoms/irregular-periods/" target="_blank" rel="noopener">Irregular periods</a></p></details></div>`;
const input=root.querySelector('#energy-date'), startInput=root.querySelector('#energy-start'), status=root.querySelector('#energy-log-status');
startInput.value=today();startInput.max=today();
function renderPlan(){
 const n=day(selected), week=Array.from({length:7},(_,i)=>iso(n+i)).filter(s=>s<='2100-12-31');
 const previous=starts.filter(s=>s<=selected).at(-1), next=starts.find(s=>s>selected);
 const elapsed=previous?n-day(previous):null;
 const preDays=week.filter(s=>{const upcoming=starts.find(x=>x>s);return upcoming&&day(upcoming)-day(s)<=7;}).length;
 const hasStart=week.some(s=>starts.includes(s));
 const comfort=hasStart||(elapsed!==null&&elapsed<5);
 // Premenstrual context is only shown retrospectively before a recorded start.
 const pre=!comfort&&preDays>=3;
 const short=s=>new Date(day(s)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
 root.querySelector('#energy-plan-date').textContent=`${short(selected)} — ${short(week.at(-1))} ${new Date(n*DAY).getUTCFullYear()}`;
 const periodLabel=elapsed===0?'Period Day 1':elapsed!==null?`Cycle Day ${elapsed+1}`:'Cycle day unknown';
 const phaseLabel=elapsed===0?'Menstrual · start recorded':'Phase not confirmed';
 const countdown=next?`Next recorded start in ${day(next)-n} days`:'Next period · timing unknown';
 root.querySelector('#energy-cycle-pills').innerHTML=`<span class="energy-cycle-pill">${periodLabel}</span><span class="energy-cycle-pill">${phaseLabel}</span><span class="energy-cycle-pill">${countdown}</span>`;
 root.querySelector('#energy-week-mood').textContent=pre?'You may notice more bloating and less social energy before your recorded start. Make this a quieter week.':comfort?'The first days after a recorded start: leave room for cramps, nausea or tiredness. Motivation may return, but rest takes priority if you feel weak.':'Keep space for both momentum and rest. If bloating or premenstrual fatigue arrives, choose the softer version of your week.';
 const diet=comfort?['High-protein foods','Iron-rich foods + citrus','Soup · dark chocolate','Ginger or chamomile tea']:pre?['Regular, nourishing food','Cooked veg · oats','Dark chocolate','Rooibos or ginger tea']:['High-protein foods','Colourful fruit + greens','Nuts · seeds · dark chocolate','Rooibos or green tea, if tolerated'];
 const movement=comfort?['Comfort first','Rest if weak · easy walks if wanted','Gentle stretching if comfortable']:pre?['More walks','Slow movement','Stretch · soften · recover']:['Move how you feel','Walks · Pilates · your usual training','Rest or go gently when tired'];
 const gut=pre?['Bloating may show up','Gentle post-meal walks','Kiwi · oats · water','Smaller portions if easier']:comfort?['Small portions if nauseous','Kiwi before bed, if you like','Fluids · gentle walks','Kefir if tolerated']:['Kiwi before bed, if you like','Fibre, built up gently','Water · post-meal walks','Kefir if tolerated'];
 const spiritual=pre||comfort?['Turn inwards','Meditation · quiet evenings','Sunlight','Get to the beach, if it feels good']:['Get to the beach','Sunlight · fresh air','Meditation','Make room to just be'];
 let work;
 if(pre)work=['Admin focus','Independent work · automations','Fewer optional meetings','Protect your quiet time'];
 else if(comfort)work=['Let energy set the pace','Admin or familiar follow-ups','Coaching calls only if you feel ready','Rest when you need it'];
 else work=['Work with your energy','Feeling well? Coaching calls + filming','Feeling low? Admin + follow-ups','Leave breathing room'];
 const tile=(name,key,kicker,lines)=>`<article class="energy-tile energy-tile-${key}"><div class="energy-tile-label">${name}</div><div class="energy-tile-rule" aria-hidden="true"></div><h3>${lines[0]}</h3><div class="energy-tile-words">${lines.slice(1).map(line=>`<p>${line}</p>`).join('')}</div><div class="energy-tile-kicker">${kicker}</div></article>`;
 root.querySelector('#energy-tiles').innerHTML=tile('Diet','diet','Nourish',diet)+tile('Movement','movement','Move with yourself',movement)+tile('Gut Health','gut','A little comfort',gut)+tile('Spiritual','spiritual','Come back to yourself',spiritual)+tile('Work','work','Make space for what matters',work);
}
root.querySelector('#energy-week-prev').onclick=()=>select(iso(day(selected)-7));
root.querySelector('#energy-week-next').onclick=()=>select(iso(day(selected)+7));
function render(){
input.value=selected;root.querySelector('#energy-date-heading').textContent=format(selected);
const n=day(selected), previous=starts.filter(s=>s<=selected).at(-1);
root.querySelector('#energy-cycle').textContent=previous?`${selected===previous?'Recorded start · Cycle day 1':`Day ${n-day(previous)+1} since recorded start`} · ${format(previous)}${selected>today()?' · Future view; assumes no new start is logged.':''}`:'No recorded start on or before this date.';
root.querySelector('#energy-history').textContent=starts.map(format).join(' · ');
root.querySelector('#energy-timeline-summary').innerHTML=`<div><span>Selected day</span><strong>${previous?`Cycle Day ${n-day(previous)+1}`:'No earlier start recorded'}</strong></div><div><span>Last recorded start</span><strong>${previous?new Date(day(previous)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}):'Not recorded'}</strong></div><div><span>Next period</span><strong>Timing unknown</strong></div>`;
const svg=root.querySelector('#energy-chart');
svg.innerHTML=`<title id="energy-chart-title">Cycle timeline around ${format(selected)}</title><desc id="energy-chart-desc">Calendar dates and recorded period starts. Selected day: ${format(selected)}. ${previous?`Cycle day ${n-day(previous)+1}, counted from ${format(previous)}.`:'No recorded start on or before this date.'} The shaded area marks the selected week. Future periods and hormone phases are not predicted.</desc>`;
const add=(name,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;svg.append(e);return e;};
const xOf=d=>45+(d-n+15)*23;
const now=day(today());
add('rect',{x:378.5,y:30,width:161,height:155,rx:16,fill:'#F0F9F4',stroke:'#C4E8D4'});
add('text',{x:459,y:51,'text-anchor':'middle',fill:'#397D58','font-size':10,'letter-spacing':1},'YOUR WEEK');
add('line',{x1:45,y1:100,x2:735,y2:100,stroke:'#EDE0E8','stroke-width':3});
if(now>=n-15&&now<n+15)add('line',{x1:Math.max(45,xOf(now)),y1:100,x2:735,y2:100,stroke:'#B8ACB2','stroke-width':2,'stroke-dasharray':'3 5'});
for(let i=-15;i<=15;i++){
 const d=n+i,s=iso(d),x=xOf(d),recorded=starts.includes(s),focused=d===n;
 if(focused)add('circle',{cx:x,cy:100,r:13,fill:'none',stroke:'#397D58','stroke-width':2});
 const dot=add('circle',{cx:x,cy:100,r:recorded?7:focused?6:3.5,fill:recorded?'#A85068':focused?'#397D58':d>now?'#FFFFFF':'#D3C4CC',stroke:recorded?'#A85068':focused?'#397D58':'#B8ACB2','stroke-width':1});
 const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=format(s)+(recorded?' · recorded period start':'');dot.append(title);
 if(recorded){add('line',{x1:x,y1:68,x2:x,y2:86,stroke:'#A85068'});add('text',{x,y:62,'text-anchor':'middle',fill:'#A85068','font-size':10},'START');}
 if(d===now){add('text',{x,y:151,'text-anchor':'middle',fill:'#397D58','font-size':10,'font-weight':700},'TODAY');}
 if([-14,-7,0,7,14].includes(i))add('text',{x,y:131,'text-anchor':'middle',fill:'#7A6B72','font-size':11},new Date(d*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}));
}
add('text',{x:45,y:207,fill:'#7A6B72','font-size':11},'Recorded dates, not predicted wellbeing');
renderPlan();
}
function select(s){if(valid(s)&&s>='1900-01-01'&&s<='2100-12-31'){selected=s;render();}else input.value=selected;}
input.addEventListener('change',()=>select(input.value));
root.querySelector('#energy-prev').onclick=()=>select(iso(day(selected)-1));
root.querySelector('#energy-next').onclick=()=>select(iso(day(selected)+1));
root.querySelector('#energy-today').onclick=()=>select(today());
root.querySelector('#energy-chart').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*760;if(x>=45&&x<=735)select(iso(day(selected)+Math.round((x-45)/23-15)));});
root.querySelector('#energy-log').onclick=()=>{
const s=startInput.value;
if(!valid(s)||s<SEED||s>today()){status.textContent='Choose a start date from 6 December 2026 through today.';return;}
if(s===SEED){status.textContent='6 December 2026 is already recorded as your initial start.';return;}
const exists=starts.includes(s);
if(!window.confirm(`${exists?'Remove':'Record'} ${format(s)} as a period start?`))return;
const next=exists?starts.filter(x=>x!==s):[...starts,s].sort();
try{localStorage.setItem(KEY,JSON.stringify(next));starts=next;selected=s;render();status.textContent=exists?'Start removed from this browser.':'Period start saved in this browser.';}catch{status.textContent='This browser could not save the start. Nothing was changed; enable browser storage and try again.';}
};
render();
})();
