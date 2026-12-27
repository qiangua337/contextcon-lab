(function(){
 let i=1,rev=0,complete=false,role='intake'
 function render(){
 const r=structuredClone(Records.cases[i]),record=R.rows[i]
 r.rev+=rev
 if(complete)r.sign=r.rev
 const d=Records.assess(r),data=Records.project(r,role)
 const privileged=role==='intake'
 $('#app').innerHTML=`<div class="header row"><div><div class="eyebrow">Transfer desk / fictional records</div><h1>Shift handoff</h1><p>Find the packet that needs a second look before the next shift.</p></div><span class="buttons">${[['intake','Intake'],['dispatch','Dispatch'],['billing','Billing']].map(([a,b])=>`<button data-role="${a}" class="${a===role?'sel':''}">${b}</button>`).join('')}</span></div>
 <div class="board"><aside class="card"><div class="label">Queue / 04</div>${Records.cases.map((c,j)=>`<button data-id="${j}" class="${i===j?'picked':''}"><b>${c.id}</b>${privileged?`<small>${c.label}</small>`:''}</button>`).join('')}</aside>
 <section class="stack"><div class="card"><div class="row"><h2>${r.id} · ${privileged?r.label:'Role preview'}</h2>${privileged?tag(d.ok,'Ready for review','Needs review'):tag(true,'Filtered view')}</div>
 ${privileged?`<div class="paper"><div class="row"><b>Station handoff</b><code>rev. 0${r.rev}</code></div>${['Intake form','Transfer note','Destination'].map(k=>`<div class="line"><span>${k}</span><b>${r.items.includes(k)?k==='Destination'?r.to:'✓ Present':'Missing'}</b></div>`).join('')}<div class="line">Signature on file ${tag(r.sign===r.rev,'Revision '+r.sign,'Revision '+r.sign)}</div></div>
 <div class="soft"><b>${d.reason}</b><p>${d.next}</p></div><div class="buttons space"><button id="sign" class="primary">Simulate new signature</button><button id="revise">New revision</button></div>`:`<p>This role receives only these fields.</p>${Object.entries(data).map(([k,v])=>`<div class="line"><b>${k}</b><code>${v??'Withheld'}</code></div>`).join('')}<div class="soft space">Open Intake for the packet. Browser role previews use synthetic data in one page and do not enforce identity.</div>`}</div></section>
 <aside class="stack"><div class="hero"><div class="eyebrow">Meko / recorded routing</div><h2>Three workspaces</h2><p>Source documents stay in intake. Dispatch receives a routing slip. Billing receives a separate stub.</p><div class="number">${R.passed} / 4</div><small>Packet checks passed in the saved run</small></div>
 <div class="card"><h3>What passed between agents?</h3>${['Intake','Dispatch','Billing'].map((s,j)=>`<div class="line">${s}<code>${['Packet','Routing slip','Stub'][j]}</code></div>`).join('')}<p>Original case · ${record.decision.ok?'ready':'held'}. New signatures affect this preview only.</p></div></aside></div>${privileged?traceHTML(record.first,record.last):''}`
 $('#export').onclick=()=>saveJSON('handoff-'+role,data)
 }
 $('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id){i=+b.dataset.id;complete=false;rev=0}else if(b.dataset.role)role=b.dataset.role;else if(b.id==='sign')complete=true;else if(b.id==='revise'){rev++;complete=false}render()}
 render()
})()