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
const rhythms=[['Physical',23,'#A85068'],['Emotional',28,'#397D58'],['Intellectual',33,'#7860A0']];
const value=(n,period)=>Math.sin(2*Math.PI*(n-day('1999-11-04'))/period);
let selected=today(), starts=[SEED];
try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(saved)) starts=[...new Set([SEED,...saved.filter(s=>valid(s)&&s>=SEED&&s<=today())])].sort();}catch{}
const tags=items=>items.map(x=>`<span class="energy-tag">${x}</span>`).join('');
root.innerHTML=`<div class="energy-wrap">
<div class="hero"><div><div class="eyebrow">A little direction for your day</div><h1>Energy &amp; Cycle Sync</h1><p>Your cycle context, your personal patterns and an optional biorhythm planning prompt. How you actually feel always comes first.</p></div></div>
<section class="card"><div class="energy-controls"><button class="action-btn" id="energy-prev" aria-label="Previous day">←</button><label for="energy-date">Date</label><input id="energy-date" type="date" min="1999-11-04" max="2100-12-31"><button class="action-btn" id="energy-next" aria-label="Next day">→</button><button class="action-btn" id="energy-today">Return to today</button></div><p id="energy-date-heading"></p><h2>Your biorhythm graph</h2><svg id="energy-chart" class="energy-chart" viewBox="0 0 760 260" role="img" aria-labelledby="energy-chart-title energy-chart-desc"></svg><div id="energy-values" class="energy-readout" aria-live="polite"></div><p>0 = bottom of the curve · 5 = middle · 10 = top. Theoretical curve levels, not measured energy, mood or ability.</p><p>Tap the graph or change the date to explore.</p><details><summary>How the graph works</summary><p>Three theoretical curves repeat every 23 days (physical), 28 days (emotional) and 33 days (intellectual), calculated from 4 November 1999. The graph shows 15 days either side of the selected date. The original −1 to +1 values are displayed on a 0–10 scale.</p><p>This model is not scientifically validated to predict wellbeing, performance, hormones or health. A low curve does not mean you will feel low or perform poorly. It is only an optional planning prompt; symptoms and real-life commitments take priority.</p></details></section>
<section class="card energy-day"><div class="eyebrow" id="energy-plan-date"></div><h2>Your suggested day</h2><div id="energy-day-plan" aria-live="polite"></div></section>
<section class="card"><h2>Your week at a glance</h2><p id="energy-week-intro"></p><div id="energy-week-plan"></div><p>Tap a day to see its full plan and graph. Future cycle context is unknown; no next-period or ovulation dates are predicted.</p></section>
<section class="card"><h2>Your cycle context</h2><div id="energy-cycle" aria-live="polite"></div><p>Irregular cycle · A start date does not confirm how long bleeding lasts or which hormonal phase you are in.</p><details><summary>Log a period start</summary><div class="energy-controls" style="margin-top:12px"><label for="energy-start">Period start</label><input id="energy-start" type="date" min="2026-12-06"><button class="action-btn" id="energy-log">Log period start</button></div><p id="energy-log-status" role="status"></p><p>Starts are saved only in this browser, separate from dashboard sync. No daily check-ins or gadgets. Select an existing new entry and use the same button to remove it; the initial 6 December record is retained.</p><p id="energy-history"></p></details></section>
<details class="card"><summary>Food, gut comfort &amp; wellbeing notes</summary><p>Food and tea suggestions are everyday options, not treatments or a required phase diet. They vary for variety and your reported comfort needs; they are not calculated from biorhythm scores.</p><p>For gut comfort: regular food and fluids, fibre increased gradually, and gentle post-meal walks. Try oats, fruit, kiwi, cooked vegetables, yoghurt or kefir if tolerated. Smaller portions may feel easier with bloating or nausea.</p><p>Teas are optional drinks, not promised remedies. Skip peppermint if it worsens reflux; check herbal products with a pharmacist if you take medicines or could be pregnant.</p><p>If symptoms regularly disrupt daily life or periods change or remain irregular, speak with your GP. Severe or worse-than-usual period pain not helped by painkillers needs urgent advice.</p><p>Further reading: <a href="https://www.nhs.uk/symptoms/period-pain/" target="_blank" rel="noopener">Period pain</a> · <a href="https://www.nhs.uk/conditions/pre-menstrual-syndrome/" target="_blank" rel="noopener">PMS</a> · <a href="https://www.nhs.uk/symptoms/bloating/" target="_blank" rel="noopener">Bloating</a> · <a href="https://www.nhs.uk/symptoms/irregular-periods/" target="_blank" rel="noopener">Irregular periods</a></p></details></div>`;
const input=root.querySelector('#energy-date'), startInput=root.querySelector('#energy-start'), status=root.querySelector('#energy-log-status');
startInput.value=today();startInput.max=today();
// Curve levels only; never use them to infer symptoms, cycle phases or food needs.
const score=(n,period)=>Math.round((value(n,period)+1)*5);
const foodRotation=[['Protein','Eggs','Citrus fruit','Leafy greens','Dark chocolate'],['Fish or beans','Oats','Berries','Nuts & seeds'],['Chicken or lentils','Cooked vegetables','Kiwi','Whole grains'],['Eggs or tofu','Fruit','Avocado','Yoghurt if tolerated'],['Meat or beans','Leafy greens','Citrus fruit','Pumpkin seeds'],['Protein','Whole grains','Fruit','Nuts & seeds'],['Fish or lentils','Vegetables','Kiwi','Dark chocolate']];
function planFor(s){
 const n=day(s), previous=starts.filter(x=>x<=s).at(-1), next=starts.find(x=>x>s);
 const elapsed=previous?n-day(previous):null;
 // The week before a known start is retrospective context, never a forecast.
 const pre=!!next&&day(next)-n<=7;
 const start=elapsed===0, recent=elapsed!==null&&elapsed>0&&elapsed<5;
 const physical=score(n,23), emotional=score(n,28), intellectual=score(n,33);
 const rotation=((n-day(SEED))%7+7)%7;
 let title, context, work, movement, wellbeing, foods, tea, gut, shortWork, shortMove;
 if(pre){
  title='Make space for a quieter day';
  context='The week before a recorded period start. You have reported bloating, lower motivation and less social energy here; symptoms can vary.';
  work='Keep one clear priority. Independent projects, CRM, admin, follow-ups or automations; ease optional social commitments if your usual premenstrual symptoms are present.';
  movement='Make room for extra easy walks. Add gentle Pilates or stretching if it feels good; adjust training around bloating and fatigue.';
  wellbeing='A quieter evening, breathing or meditation, and a steady bedtime. Leave some breathing room between commitments.';
  foods=['Protein','Cooked vegetables','Soup','Oats','Kiwi','Dark chocolate'];tea=['Rooibos','Chamomile','Ginger'][rotation%3];
  gut='Fluids, smaller portions if bloated, and a gentle post-meal walk. Add fibre gradually; choose kefir or yoghurt only if tolerated.';
  shortWork='Independent work · one priority';shortMove='Extra easy walks';
 }else if(start||recent){
  title=start?'Motivation returning · comfort first':'Room for work, room for recovery';
  context=start?'Recorded period start. Your usual pattern is cramps and nausea, with your work ethic returning.':`Day ${elapsed+1} since a recorded start. This comfort-focused plan uses your reported period pattern; it does not assume you are still bleeding.`;
  work='Use any returning motivation for one useful revenue task, content preparation or familiar follow-ups. Keep breaks flexible around cramps or nausea.';
  movement='An easy walk and gentle stretching. Pilates or your usual strength session only if comfortable; the graph is never a reason to push through symptoms.';
  wellbeing='If crampy, try a warm bath or a wrapped heat pad. Take breaks and keep your evening gentle if you need recovery.';
  foods=['Protein',...foodRotation[rotation].filter(x=>x!=='Protein'),'Soup'];tea=['Ginger','Chamomile','Rooibos'][rotation%3];
  gut='Regular food and fluids; smaller portions if nauseous. Kiwi, oats or cooked vegetables if they suit your digestion.';
  shortWork='One useful task · flexible breaks';shortMove='Walk or gentle Pilates';
 }else{
  title='A flexible day, led by how you feel';
  context=previous?`Day ${elapsed+1} since a recorded start. Current symptoms and phase are unknown; this is a flexible plan, not a phase prediction.`:'No period start recorded on or before this date. This plan uses general wellbeing options and an optional model prompt.';
  work=intellectual>=7?'If you feel focused, use a block for strategy, planning or a new project. Keep a familiar task as a lighter alternative.':emotional>=7?'If you feel sociable, make room for a conversation, prospecting or content filming. Independent follow-ups are an equally useful alternative.':'Choose a manageable block for familiar follow-ups, content preparation or finishing an existing project.';
  const weekday=new Date(n*DAY).getUTCDay();
  movement=weekday===0||weekday===3?'A walk and optional gentle Pilates or mobility. Keep it comfortable and leave room for recovery.':'Your usual strength, Pilates or cardio session if you feel well, plus a walk. Adjust effort to your actual energy and recovery.';
  wellbeing='Daylight, a little creative time or connection if wanted, and a consistent bedtime. Protect space to recover.';
  foods=foodRotation[rotation];tea=['Rooibos','Ginger','Chamomile','Peppermint if tolerated'][rotation%4];
  gut='Steady hydration, regular food and fibre built up gradually. Consider kiwi, oats, yoghurt or kefir if tolerated, and a short walk after food.';
  shortWork=intellectual>=7?'Optional strategy / project block':emotional>=7?'Optional conversations / content':'Follow-ups / finish a project';
  shortMove=weekday===0||weekday===3?'Walk + optional Pilates':'Usual training if comfortable + walk';
 }
 const levels=rhythms.map(([,period])=>value(n,period));
 const lead=levels[2]>=levels[1]&&levels[2]>=levels[0]?'intellectual':levels[1]>=levels[0]?'emotional':'physical';
 const nudge=lead==='intellectual'?'The intellectual curve is highest: an optional prompt to make space for planning if you feel focused.':lead==='emotional'?'The emotional curve is highest: an optional prompt for connection if you actually want it.':'The physical curve is highest: an optional prompt to make room for enjoyable movement if you feel well.';
 return {title,context,work,movement,wellbeing,foods,tea,gut,shortWork,shortMove,nudge,pre,start,recent};
}
function renderPlan(){
 const p=planFor(selected), n=day(selected);
 root.querySelector('#energy-plan-date').textContent=(selected===today()?'Today · ':'')+format(selected);
 const row=(label,body)=>`<div class="energy-plan-row"><h3>${label}</h3><div>${body}</div></div>`;
 root.querySelector('#energy-day-plan').innerHTML=`<h3 class="energy-plan-title">${p.title}</h3><p class="energy-context">${p.context}${selected>today()?' Future view: a newly logged start may change this plan.':''}</p>${row('Work',`<p>${p.work}</p>`)}${row('Movement',`<p>${p.movement}</p>`)}${row('Holistic wellbeing',`<p>${p.wellbeing}</p>`)}${row('Foods',tags(p.foods))}${row('Tea',tags([p.tea]))}${row('Gut comfort',`<p>${p.gut}</p>`)}<p class="energy-note energy-nudge"><strong>Optional biorhythm prompt</strong> · ${p.nudge} ${p.pre||p.start||p.recent?'Your reported cycle symptoms take priority; keep the comfort-focused plan above if they are present.':'If premenstrual bloating, low motivation or low social energy return, switch to independent work and extra walks, whatever the curves show.'}</p>`;
 const week=Array.from({length:7},(_,i)=>iso(n+i)).filter(s=>s<='2100-12-31');
 root.querySelector('#energy-week-intro').textContent=`${format(selected)} – ${format(week.at(-1))}. ${p.start||p.recent?'Start gently, use returning motivation when it is there, and leave space for comfort and recovery.':'Keep a mix of focused work, movement and recovery. If your usual premenstrual symptoms arrive, make the week quieter with more walks and independent work.'} These are suggestions, not predictions of how you will feel.`;
 root.querySelector('#energy-week-plan').innerHTML=`<div class="energy-week-list">${week.map(s=>{const q=planFor(s);return `<button type="button" class="energy-week-day" data-energy-date="${s}" aria-label="See plan for ${format(s)}" aria-current="${s===selected?'date':'false'}"><span class="energy-week-date">${new Date(day(s)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})}<small>${q.pre?'Before a recorded start':q.start?'Recorded start':q.recent?'After recorded start':'Phase unknown'}</small></span><span><strong>Work</strong> ${q.shortWork}<br><strong>Move</strong> ${q.shortMove}</span><span><strong>Foods</strong> ${q.foods.slice(0,3).join(' · ')}<br><strong>Tea</strong> ${q.tea}</span></button>`;}).join('')}</div>`;
}
root.addEventListener('click',e=>{const button=e.target.closest('[data-energy-date]');if(button)select(button.dataset.energyDate);});
function render(){
input.value=selected;root.querySelector('#energy-date-heading').textContent=format(selected);
const n=day(selected), previous=starts.filter(s=>s<=selected).at(-1);
root.querySelector('#energy-cycle').textContent=previous?`${selected===previous?'Recorded start · Cycle day 1':`Day ${n-day(previous)+1} since recorded start`} · ${format(previous)}${selected>today()?' · Future view; assumes no new start is logged.':''}`:'No recorded start on or before this date.';
root.querySelector('#energy-history').textContent=starts.map(format).join(' · ');
const svg=root.querySelector('#energy-chart');
svg.innerHTML=`<title id="energy-chart-title">Theoretical biorhythm curves around ${format(selected)}</title><desc id="energy-chart-desc">Three mathematical sine waves, not measured health. Physical 23 days, emotional 28 days, intellectual 33 days. Use the date controls to explore.</desc>`;
const add=(name,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;svg.append(e);};
[40,130,220].forEach((y,i)=>{add('line',{x1:45,y1:y,x2:735,y2:y,stroke:'#EDE0E8','stroke-dasharray':i===1?'4 4':'0'});add('text',{x:3,y:y+4,fill:'#7A6B72','font-size':11},['10','5','0'][i]);});
add('line',{x1:390,y1:25,x2:390,y2:225,stroke:'#B8ACB2','stroke-dasharray':'3 4'});
rhythms.forEach(([name,period,color],idx)=>{const points=Array.from({length:241},(_,i)=>{const offset=-15+i/8;return `${45+(offset+15)*23},${130-90*value(n+offset,period)}`;}).join(' ');add('polyline',{points,fill:'none',stroke:color,'stroke-width':2.5,'stroke-dasharray':['0','7 3','2 3'][idx]});add('circle',{cx:390,cy:130-90*value(n,period),r:4,fill:color});});
[-15,-7,0,7,15].forEach(offset=>add('text',{x:45+(offset+15)*23,y:250,'text-anchor':'middle',fill:'#7A6B72','font-size':11},new Date((n+offset)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})));
root.querySelector('#energy-values').innerHTML=rhythms.map(([name,period,color])=>`<span style="color:${color}">${name} <strong>${score(n,period)}/10</strong></span>`).join('');
renderPlan();
}
function select(s){if(valid(s)&&s>='1999-11-04'&&s<='2100-12-31'){selected=s;render();}else input.value=selected;}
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
