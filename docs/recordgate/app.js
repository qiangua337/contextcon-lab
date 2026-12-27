(function(){
 let i=0,day=10,role='partner',withdraw=false
 function draw(){
 const t=Records.cases[i],q={...t,active:t.active&&!withdraw,date:day},v=Records.assess(q,role),doc=Records.source(i),fields=Object.fromEntries(v.allowed.map(k=>[k,doc[k]])),row=R.rows[i]
 $('#app').innerHTML=`<div class="header"><div class="eyebrow">Records office / Release simulator</div><h1>What can leave the file?</h1><p>Inspect a request field by field. The export contains only the values in the preview.</p></div>
 <div class="split"><div class="stack"><section class="card"><div class="row"><h2>${q.id} &nbsp; / &nbsp; ${q.source}</h2><select id="subject" aria-label="Example">${Records.cases.map((a,j)=>`<option value="${j}" ${j===i?'selected':''}>${a.id} · ${a.source}</option>`).join('')}</select></div>
 <div class="row band"><span class="label">Viewing as</span><div class="buttons"><button data-role="partner" class="${role==='partner'?'sel':''}">Care partner</button><button data-role="billing" class="${role==='billing'?'sel':''}">Billing</button></div></div>
 ${v.rows.map(item=>`<div class="line field"><span><b>${item.field[0].toUpperCase()+item.field.slice(1)}</b><small>${item.reason}</small></span>${tag(item.pass,'Included','Withheld')}</div>`).join('')}
 <p class="space">The role switch previews a policy. The static demo contains fictional records. Only the server study uses separate Meko workspaces.</p></section>
 <div class="card"><div class="row"><b>Request date · March ${day}</b><small>Permission through March ${q.until}</small></div><input type="range" aria-label="Day in March" min="1" max="31" id="when" value="${day}">
 <div class="row"><div>${tag(q.active,'On file','Withdrawn')} &nbsp; <code>Subject ${q.subject}</code></div><button id="revoke" ${!t.active?'disabled':''}>${withdraw?'Undo withdrawal':'Withdraw permission'}</button></div></div></div>
 <div class="stack"><section class="hero"><div class="row"><b>Outgoing manifest</b><span class="mono">${role.toUpperCase()}</span></div><div class="number">${v.allowed.length} / 4</div><small>Fields cleared for this role</small>${v.rows.map(f=>`<div class="line"><code>${f.field}</code>${f.pass?`<b>${fields[f.field]}</b>`:'<span class="blocked" aria-label="hidden"></span>'}</div>`).join('')}<p>${role==='billing'?'The invoice route is isolated from care partner permissions.':v.reason}</p></section>
 <div class="card"><div class="row"><h3>Meko · saved checks</h3>${tag(row.isolated,'Billing isolated')}</div><p>${R.passed} of 4 release checks passed in the recorded workflow. Activity below shows original records, separate from the scenario controls.</p></div></div></div>${traceHTML(row.first,row.last)}`
 $('#export').onclick=()=>saveJSON('release-'+role,{role,fields})
 }
 $('#app').onchange=e=>{if(e.target.id==='subject'){i=+e.target.value;day=10;withdraw=false}else day=+e.target.value;draw()}
 $('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='revoke')withdraw=!withdraw;else if(b.dataset.role)role=b.dataset.role;draw()}
 draw()
})()