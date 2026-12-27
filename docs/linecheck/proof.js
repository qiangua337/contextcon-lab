(()=>{
const S=window.STUDY,r=S?.result||window.FIXTURE,rows=r.cases,$=x=>document.querySelector(x),select=$('#select')
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const sum=n=>n.toLocaleString('en-US'),count=t=>Array.from(t).length
const candidate={FR:'Votre espace de travail est prêt',ES:'Tu espacio de trabajo está listo',DE:'Arbeitsbereich ist bereit',IT:'La tua area di lavoro è pronta'}
let fixed=false
select.innerHTML=rows.map(({job:j},i)=>'<option value="'+i+'">'+j.id+' / '+j.market+' · '+j.channel+' · v'+j.version+'</option>').join('')
function draw(){
 const c=rows[+select.value],j=c.job,rule=LC.cards.find(d=>d.market===j.market)
 const text=fixed?candidate[j.market]:j.text,version=fixed?rule.version:j.version
 const status=fixed?LC.replay({...j,text,version},[rule]):c.shared.reply
 const ok=status==='CLEAR',miss=status==='UNVERIFIED'
 const reason=(key,title,msg)=>'<div class="reason"><i class="signal '+(miss||status.includes(key)?'off':'')+'">'+(miss?'?':status.includes(key)?'!':'✓')+'</i><div><b>'+title+'</b><span>'+msg+'</span></div></div>'
 $('.page').dataset.letters=j.market
 $('#caption').innerHTML='<div>'+rule.locale.toUpperCase()+' / '+j.channel.toUpperCase()+'</div><div>'+(fixed?'LOCAL REVISION':'ORIGINAL '+j.id)+'</div>'
 $('#line').innerHTML=esc(text).replace(rule.retired,'<mark>'+rule.retired+'</mark>').replace(rule.required,'<strong>'+rule.required+'</strong>')
 $('#line').lang=j.market.toLowerCase()
 $('#foot').innerHTML='<b>'+rule.heading+' &nbsp; / &nbsp; v'+version+'</b><span>'+count(text)+' / '+rule.limits[j.channel]+' characters</span>'
 $('#state').textContent=ok?'CLEAR':miss?'NO RECORD':status.split('+').length+' TO FIX'
 $('#state').className=ok?'ok':''
 $('#reasons').innerHTML=reason('TERM','Approved term','Use “'+rule.required+'” instead of “'+rule.retired+'”.')+reason('BUILD','Target release','Current build for '+rule.locale+' is '+rule.version+'.')+reason('LENGTH','Channel limit',j.channel+' allows '+rule.limits[j.channel]+' characters.')
 $('#fix').textContent=fixed?'← Restore original':ok?'Approved wording already in use':'Try approved copy ↗'
 $('#fix').disabled=!fixed&&ok
}
select.onchange=()=>{fixed=false;draw()}
$('#fix').onclick=()=>{fixed=!fixed;draw()}
$('#mode').textContent=r.mode==='meko'?'MEKO REPLAY · 12 LINES':'OFFLINE FIXTURE · 12 LINES'
function meter(t,name,color){return '<div><div class="num"><span>'+name+'</span><strong>'+sum(t.tokens)+'</strong></div><div class="track"><i class="'+color+'" style="width:'+100*t.tokens/r.baseline.tokens+'%"></i></div><small>'+t.meanTokens+' / task · '+t.meanMs+' ms / task · '+t.correct+'/12 exact</small></div>'}
$('#numbers').innerHTML=meter(r.baseline,'Full handoff','')+meter(r.shared,'Selected fields','good')+'<div><b>'+((1-r.shared.tokens/r.baseline.tokens)*100).toFixed(1)+'% less</b><small>Role WordPieces · $0 model fees</small></div>'
$('#details').innerHTML='<p>The language, release and channel reviewers pass their findings to a copy lead. Full handoffs repeat the style book. Routed handoffs use only the selected fields. The local revision does not affect the recorded scores.</p><p>Role messages use BERT WordPiece. Separately, source indexing used '+r.indexTokens+' text units and retrieval queries plus candidate text used '+r.retrievalUnits+'. Retrieval latency is included. This checks exact terms, not translation quality.</p><table><tr><th>Line</th><th>Full</th><th>Selected</th><th>Expected</th><th>Observed</th></tr>'+rows.map(c=>'<tr><td>'+c.job.id+'</td><td>'+c.baseline.tokens+'</td><td>'+c.shared.tokens+'</td><td>'+esc(c.expected)+'</td><td>'+esc(c.shared.reply)+'</td></tr>').join('')+'</table>'
$('#export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S||{mode:'fixture',result:r},null,2)],{type:'application/json'}));a.download='linecheck-run.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
draw()
})()
