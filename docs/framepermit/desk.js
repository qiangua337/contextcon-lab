(() => {
const $=s=>document.querySelector(s),S=window.STUDY,live=S?.result?.decisions
const rows=live||FP.local(),src=live?(S.mode==='meko'?'Recorded Meko run':'Fixture replay'):'Offline simulation'
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const title=d=>FP.catalog.find(c=>c.asset===d.request.asset).title
function still(asset) {
 const palettes={SALT:['#ef9769','#ffd58c','#ce5b39','#976252','#174549','#152d30'],DAWN:['#9aabc5','#ffddb4','#eb6e4e','#8c7892','#54597b','#222f45'],TIDE:['#99d7c4','#fae6b3','#ffd872','#4d909c','#226879','#13364d'],IRIS:['#dfa2a2','#fbdeae','#f56258','#ae657d','#594361','#242438']}
 const [sky,light,sun,hill,rock,night]=palettes[asset],flip=['IRIS','TIDE'].includes(asset)
 const water=Array.from({length:29},(_,i)=>'<path d="M'+((137*i)%430)+' '+(224+i*3)+'h'+(8+i*43%72)+'" stroke="'+light+'" stroke-width="'+(i%5?.9:2)+'" opacity=".47"/>').join('')
 const sunX=asset==='DAWN'?141:271
 return '<svg viewBox="0 0 420 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="'+(flip?'translate(420 0) scale(-1 1)':'')+'"><path fill="'+sky+'" d="M0 0H420V320H0Z"/><path d="M0 89H135Q145 73 180 76T230 70H0ZM250 126H420V110H383Q344 105 320 118Z" fill="'+light+'" opacity=".46"/><circle cx="'+sunX+'" cy="136" r="54" fill="'+sun+'"/><path fill="'+hill+'" d="M0 190L67 165 103 181 156 153 186 159 198 150 240 191 286 177 340 196 420 142V236H0Z"/><path fill="'+rock+'" d="M0 216L79 181 186 211 218 208 305 223 420 173V320H0Z"/>'+water+
 (asset==='DAWN'||asset==='IRIS'?'<path fill="'+night+'" d="M-5 232L78 100 118 129 167 65 212 170 254 146 340 256H0Z"/><path fill="'+light+'" d="M78 100L118 129 167 65 199 140 166 107 146 146 128 143 113 175Z"/>':'<path d="M90 183L100 93H117L128 185Z" fill="'+light+'"/><path d="M97 128H120L123 149H94Z" fill="#ac5136"/><path d="M94 94H123V86H118V77H122L108 68 94 77H99V86H94Z" fill="'+night+'"/><path d="M103 78H114V86H103Z" fill="#fff3b8"/><path fill="'+night+'" d="M0 174L55 154 85 178 130 174 225 230 0 262Z"/><path d="M290 231H326L317 238H296Z" fill="'+night+'"/><path d="M305 229V195L287 229Z M307 229H323L307 202Z" fill="'+light+'"/>')+
 '<path fill="'+night+'" d="M0 235L80 255 180 251 285 274 420 227V322H0Z"/><path d="M205 85q7 -3 12 4q2 -8 11 -9M250 77q5 -4 11 2q2 -8 11 -9M192 98q5 -4 11 2q2 -8 11 -9" fill="none" stroke="'+night+'" stroke-width="2.5"/></g></svg>'
}
let index=0,filter='ALL'
function queue(){
 const list=rows.filter(d=>d.status===filter||filter==='ALL')
 $('#count').textContent=list.length+' CUTS'
 $('#queue').innerHTML=list.map(d=>'<button class="item" aria-current="'+(rows[index]===d)+'" data-i="'+rows.indexOf(d)+'">'+still(d.request.asset)+'<span><b>'+esc(title(d))+'</b><small>'+esc(d.request.place)+' · '+esc(d.request.channel)+'</small></span><em class="'+(d.status==='HOLD'?'':'good')+'">'+(d.status==='HOLD'?'HOLD':'READY')+'</em></button>').join('')||'<p class="box">No cuts in this view.</p>'
 document.querySelectorAll('[data-f]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.f===filter))
}
function results(d){
 return d.checks.length?'<div class="line mono"><div>RULE</div><div>REQUEST</div><div>AGREEMENT</div></div>'+d.checks.map(c=>'<div class="line '+(c.ok?'':'bad')+'"><div>'+esc(c.title)+'</div><strong>'+esc(c.requested)+'</strong><div>'+esc(c.allowed)+'</div><small>'+(c.ok?'PASS':'HOLD')+'</small></div>').join(''):'The retrieved record is absent or cannot be verified. No terms were inferred.'
}
const options=(items,v)=>items.map(s=>'<option '+(v===s?'selected':'')+'>'+esc(s)+'</option>').join('')
function draw(){
 queue()
 const d=rows[index],r=d.request,correct=d.status==='REVIEW',rec=d.record
 const orig=(d.events||[]).map(i=>S.events[i]).filter(Boolean)
 $('#review').innerHTML='<div class="hero"><div class="still">'+still(r.asset)+'<b>'+esc(d.id)+'</b><span>'+esc(title(d))+'</span></div><div class="copy"><mark class="'+(correct?'good':'')+'">'+(correct?'READY FOR REVIEW':'ON HOLD')+'</mark><h3>'+esc(d.reason)+'</h3><p>'+esc(d.instruction)+'</p><button class="primary" id="revise">Try another brief &nbsp; ↘</button></div></div>'+
 '<section class="box"><div class="toolbar"><h2>Why this decision?</h2><span class="mono">'+esc(rec?.agreement||'UNVERIFIED')+' / '+d.failed.length+' FLAGS</span></div>'+results(d)+'</section>'+
 '<section class="box branch" id="branch" hidden><div class="toolbar"><h2>Replay from the agreement</h2><button id="back">Close ×</button></div><form class="form" id="retry"><label>Territory<select name="place">'+options(['France','Spain','Italy','Japan'],r.place)+'</select></label><label>Placement<select name="channel">'+options(['Social','Editorial','Outdoor'],r.channel)+'</select></label><label>Release date<input type="date" name="date" required value="'+esc(r.date)+'"></label><button class="primary">Replay</button></form><div id="result" aria-live="polite"></div></section>'+
 '<details open><summary>Decision trail · '+d.trace.length+' steps</summary><ol>'+d.trace.map(t=>'<li><b>'+esc(t.actor)+'</b>'+esc(t.detail)+'</li>').join('')+'</ol></details>'+
 '<details><summary>Source record &amp; retrieval · '+esc(src)+'</summary><pre class="data">'+esc(JSON.stringify({agreement:rec,candidates:d.candidateKeys||[],events:orig},null,2))+'</pre></details>'
 $('#revise').onclick=()=>{$('#branch').hidden=false;$('#branch').scrollIntoView({block:'nearest'});$('#branch select').focus({preventScroll:true})}
 $('#back').onclick=()=>{$('#branch').hidden=true;$('#revise').focus()}
 $('#retry').onsubmit=e=>{
  e.preventDefault()
  const next=FP.replay(d,Object.fromEntries(new FormData(e.currentTarget)))
  $('#result').innerHTML='<p><strong>'+d.status+' → '+next.status+'</strong> · '+esc(next.reason)+' Original retained.</p>'+results(next)
 }
}
document.querySelector('.filters').onclick=e=>{if(e.target.dataset.f){filter=e.target.dataset.f;queue()}}
$('#queue').onclick=e=>{const el=e.target.closest('button');if(!el)return;index=+el.dataset.i;draw();$('#queue [aria-current=true]').focus({preventScroll:true})}
$('#summary').innerHTML='<b>'+esc(src)+'</b>'+rows.filter(d=>d.status==='HOLD').length+' held · '+rows.filter(d=>d.status==='REVIEW').length+' ready for review'
$('#source').textContent=live?S.result.correct+' / '+rows.length+' exact clause sets · '+src:'Local rules · No live lookup'
$('#download').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([FP.audit(rows,src,S?.events||[])],{type:'text/markdown'}))
 link.download='framepermit-audit.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
draw()
})()
