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
<div class="hero"><div><div class="eyebrow">Your wellbeing, without extra tasks</div><h1>Energy &amp; Cycle Sync</h1><p>Your symptoms and lived experience come first. No daily check-ins or gadgets.</p></div></div>
<section class="card"><h2>Explore a date</h2><div class="energy-controls"><button class="action-btn" id="energy-prev" aria-label="Previous day">←</button><label for="energy-date">Date</label><input id="energy-date" type="date" min="1999-11-04" max="2100-12-31"><button class="action-btn" id="energy-next" aria-label="Next day">→</button><button class="action-btn" id="energy-today">Return to today</button></div><p id="energy-date-heading"></p><h3>Theoretical biorhythms</h3><p class="energy-note">These 23 / 28 / 33-day sine waves are a theoretical model, not scientifically validated measures or predictions of energy, mood, intelligence, hormones or health. They do not determine your guidance. Your symptoms always override the graph.</p><svg id="energy-chart" class="energy-chart" viewBox="0 0 760 260" role="img" aria-labelledby="energy-chart-title energy-chart-desc"></svg><div id="energy-values" class="energy-readout" aria-live="polite"></div><p>Model origin: 4 November 1999 · ±15 days around your selected date. Click or tap the graph to explore a day; use the date controls with a keyboard. Values are model positions, not wellbeing scores.</p></section>
<section class="card"><h2>Your recorded cycle</h2><div id="energy-cycle" aria-live="polite"></div><p>Irregular cycle · No predicted next period, ovulation date or hormonal phase. A start date does not tell us whether you are still bleeding.</p><div class="energy-controls"><label for="energy-start">Period start</label><input id="energy-start" type="date" min="2026-12-06"><button class="action-btn" id="energy-log">Log period start</button></div><p id="energy-log-status" role="status"></p><p>New starts are saved only in this browser, separate from dashboard sync. They are not sent to ChatGPT or shared between devices. Select a recorded date and use the same button to remove an accidental new entry; the initial 6 December record is retained.</p><details><summary>Recorded starts</summary><p id="energy-history"></p></details></section>
<section><h2>Your personal patterns</h2><p>Choose whichever description fits how you actually feel. These stay available throughout the month; dates and graph values never assign you a mood or workload.</p><div class="energy-grid">
<article class="card"><h3>When your premenstrual symptoms arrive</h3><p>Your reported pattern: bloating, low motivation and less social energy in the week before bleeding.</p><p><strong>Work</strong> · Independent projects, CRM, admin, follow-ups and automations. Keep optional social demands light.</p><p><strong>Movement</strong> · More walks, gentle Pilates or stretching; adjust training to comfort.</p><p><strong>Holistic wellbeing</strong> · Quiet evenings, breathing or meditation, consistent sleep and room to slow down.</p>${tags(['Cooked vegetables','Soup','Oats','Kiwi','Protein','Dark chocolate'])}</article>
<article class="card"><h3>When you are on your period</h3><p>Your reported pattern: cramps and nausea, with work ethic returning.</p><p><strong>Work</strong> · Pick up planning, content or revenue tasks when you feel ready. Leave space for breaks.</p><p><strong>Movement</strong> · Walking, gentle stretching, Pilates or strength work as comfortable.</p><p><strong>Holistic wellbeing</strong> · Warm bath, a wrapped heat pad and rest as needed.</p>${tags(['Iron-rich foods','Meat or beans','Eggs','Leafy greens','Citrus fruit','Soup','Protein'])}</article>
<article class="card"><h3>When you feel more like yourself</h3><p>No assumed follicular, ovulatory or luteal schedule. Let your actual capacity guide the day.</p><p><strong>Work</strong> · Strategy, new projects, prospecting, filming or networking if you feel sociable.</p><p><strong>Movement</strong> · Your usual walks, Pilates, strength or cardio; build gradually.</p><p><strong>Holistic wellbeing</strong> · Daylight, creative time, connection and a steady sleep routine.</p>${tags(['Fruit','Vegetables','Fish or chicken','Beans','Whole grains','Nuts & seeds'])}</article></div></section>
<section class="card"><h2>Food, teas &amp; gut comfort · all month</h2><p>Simple options, not a phase diet or treatments. No food is reserved for a cycle phase; choose what you enjoy and tolerate.</p><h3>Everyday variety</h3>${tags(['Protein','Meat / fish / eggs','Beans & lentils','Fruit','Leafy greens','Whole grains','Nuts & seeds','Dark chocolate','Soup'])}<h3 style="margin-top:12px">Teas &amp; drinks</h3>${tags(['Ginger','Chamomile','Rooibos','Peppermint if tolerated','Water'])}<p>Teas are optional drinks, not promised remedies. Skip peppermint if it worsens reflux; check herbal products with a pharmacist if you take medicines or could be pregnant.</p><h3>Gut health</h3><p>Regular food and fluids, gentle post-meal walks and fibre increased gradually. Options: oats, fruit, kiwi, cooked vegetables, yoghurt or kefir if tolerated. Smaller portions may feel easier when bloated or nauseous. Avoid foods or fizzy drinks you know worsen symptoms; no restrictive “gut reset” required.</p><p>If symptoms regularly disrupt work or daily life, or periods change or remain irregular, speak with your GP. Severe or worse-than-usual period pain that is not helped by painkillers needs urgent advice.</p><p>Further reading: <a href="https://www.nhs.uk/symptoms/period-pain/" target="_blank" rel="noopener">Period pain</a> · <a href="https://www.nhs.uk/conditions/pre-menstrual-syndrome/" target="_blank" rel="noopener">PMS</a> · <a href="https://www.nhs.uk/symptoms/bloating/" target="_blank" rel="noopener">Bloating</a> · <a href="https://www.nhs.uk/symptoms/irregular-periods/" target="_blank" rel="noopener">Irregular periods</a></p></section></div>`;
const input=root.querySelector('#energy-date'), startInput=root.querySelector('#energy-start'), status=root.querySelector('#energy-log-status');
startInput.value=today();startInput.max=today();
function render(){
input.value=selected;root.querySelector('#energy-date-heading').textContent=format(selected);
const n=day(selected), previous=starts.filter(s=>s<=selected).at(-1);
root.querySelector('#energy-cycle').textContent=previous?`${selected===previous?'Recorded start · Cycle day 1':`Day ${n-day(previous)+1} since recorded start`} · ${format(previous)}${selected>today()?' · Future view; assumes no new start is logged.':''}`:'No recorded start on or before this date.';
root.querySelector('#energy-history').textContent=starts.map(format).join(' · ');
const svg=root.querySelector('#energy-chart');
svg.innerHTML=`<title id="energy-chart-title">Theoretical biorhythm curves around ${format(selected)}</title><desc id="energy-chart-desc">Three mathematical sine waves, not measured health. Physical 23 days, emotional 28 days, intellectual 33 days. Use the date controls to explore.</desc>`;
const add=(name,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;svg.append(e);};
[40,130,220].forEach((y,i)=>{add('line',{x1:45,y1:y,x2:735,y2:y,stroke:'#EDE0E8','stroke-dasharray':i===1?'4 4':'0'});add('text',{x:3,y:y+4,fill:'#7A6B72','font-size':11},['+1','0','−1'][i]);});
add('line',{x1:390,y1:25,x2:390,y2:225,stroke:'#B8ACB2','stroke-dasharray':'3 4'});
rhythms.forEach(([name,period,color],idx)=>{const points=Array.from({length:241},(_,i)=>{const offset=-15+i/8;return `${45+(offset+15)*23},${130-90*value(n+offset,period)}`;}).join(' ');add('polyline',{points,fill:'none',stroke:color,'stroke-width':2.5,'stroke-dasharray':['0','7 3','2 3'][idx]});add('circle',{cx:390,cy:130-90*value(n,period),r:4,fill:color});});
[-15,-7,0,7,15].forEach(offset=>add('text',{x:45+(offset+15)*23,y:250,'text-anchor':'middle',fill:'#7A6B72','font-size':11},new Date((n+offset)*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})));
root.querySelector('#energy-values').innerHTML=rhythms.map(([name,period,color])=>`<span style="color:${color}">${name} · ${period}d · ${value(n,period).toFixed(2)}</span>`).join('');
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
