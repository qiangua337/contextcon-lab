(function(){
 let i=1,x
 function reset(){x={...Planner.sessions[i],cap:12,goal:740}}
 function render(){
 const p=Planner.plan(x),r=R.history[i],bands=['#ffc46d','#ffb493','#eb96b0','#dab6ff','#b893e8','#9e80e1','#7660c9']
 const fill=(obj)=>obj.pick.map(j=>j[0]).join(' / ')||'No assignments'
 $('#app').innerHTML=`<div class="header"><div class="eyebrow">Field recording / weekly planner</div><h1>A course fee and a week of gigs.</h1><p>Choose the shortest mix of jobs that covers the fee without taking a protected day.</p></div>
 ${rail(Planner.sessions.map(s=>s.name),i)}
 <div class="split"><section class="stack"><div class="hero"><div class="row"><div><small>Available after this week</small><div class="number">${usd(180+p.cash+x.grant)} <em> / ${usd(x.goal)}</em></div></div><b class="flag">${p.gap?usd(p.gap)+' short':'Goal covered'}</b></div>
 <div class="week">${Planner.days.map((day,k)=>{let job=p.pick.find(j=>j[1]===k);return `<div class="strip">${day}<div class="lane">${p.blocked.includes(k)?'<span>OFF</span>':(job?`<div style="height:${job[2]*20}%;background:${bands[k]}">${job[2]}h</div>`:'')}</div><b>${job?usd(job[3]):'—'}</b></div>`}).join('')}</div>
 <div class="row"><small>${p.hours} of ${x.cap} hours used</small><small>${p.count} feasible weekly schedules</small></div></div>
 <div class="card"><div class="row"><h2>The shortlist</h2><b>${usd(p.cash)} in fees</b></div>${p.pick.map(job=>`<div class="line"><span><b>${Planner.days[job[1]]}</b> · ${job[0]}</span><b>${job[2]}h &nbsp; ${usd(job[3])}</b></div>`).join('')}<details class="space"><summary>Other feasible schedules</summary>${p.alternatives.map(o=>`<p>${fill(o)} · ${o.hours}h · ${usd(o.cash)}</p>`).join('')}</details></div></section>
 <aside class="stack"><div class="card"><h2>Keep time for care</h2><label class="line"><span>Block Tuesday & Thursday</span><input type="checkbox" ${x.care?'checked':''} id="care"></label>
 ${[['cap','Weekly hour limit',4,20,1],['goal','Course fee',500,1100,20],['grant','Course grant',0,400,10]].map(([k,l,a,b,s])=>`<label><span class="row">${l}<b>${k==='cap'?x[k]+'h':usd(x[k])}</b></span><input id="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${x[k]}"></label>`).join('')}
 <div class="soft"><b>${usd(p.need)} needed from gigs</b><p>Deduct $180 saved and ${usd(x.grant)} in grants. Never book Sunday or more than one job per day.</p></div></div>
 <div class="card"><div class="row"><h3>Saved session ${i+1}</h3>${tag(r.confirmed,'Meko replay')}</div><p>${r.source.join(' → ')}</p><small>Recorded · ${r.out.hours} hours, ${usd(r.out.gap)} short. Local changes do not update the record.</small></div></aside></div>${traceHTML(r.first,r.last)}`
 $('#export').onclick=()=>saveJSON('calltime',{x,p,recorded:r})
 }
 $('#app').onchange=e=>{const t=e.target;x[t.id]=t.id==='care'?t.checked:+t.value;render()}
 $('#app').onclick=e=>{const t=e.target.closest('[data-session]');if(t){i=+t.dataset.session;reset();render()}}
 reset();render()
})()