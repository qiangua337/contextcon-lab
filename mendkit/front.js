(()=>{
const $=s=>document.querySelector(s),report=window.STUDY?.result||window.FIXTURE
const select=$('#job'),form=$('#test'),cases=report.cases,measured=report.mode==='meko'
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const art={
 Cedar:'<path d="M82 149V93Q82 68 107 68H354Q378 68 378 92V149H347V109Q347 98 336 98H124Q113 98 113 109V149Z" fill="#b8c9b2"/><path d="M82 142H113V151H82ZM347 142H378V151H347Z" fill="#517764"/><path d="M97 150V171M362 150V171M91 163H103M356 163H368"/><path d="M96 77H356" stroke="#fff"/>',
 Harbor:'<rect x="185" y="49" width="180" height="129" rx="13" fill="#88a99a"/><circle cx="248" cy="113" r="59" fill="#b8c9b2"/><circle cx="248" cy="113" r="44" fill="#4a7262"/><path d="M93 78H234V151H93Z" fill="#d3e0c9"/><path d="M112 88H191V141H112Z" fill="#6c9480"/><circle cx="334" cy="72" r="8"/><circle cx="334" cy="153" r="8"/>',
 Finch:'<rect x="195" y="43" width="70" height="100" rx="6" fill="#bccdbf"/>'+Array.from({length:8},(_,i)=>'<path d="M193 '+(61+i*10)+'l74 -10"/>').join('')+'<path d="M130 180Q132 143 172 130H287Q328 143 330 180Z" fill="#8dad97"/><path d="M145 166H313"/>',
 Reed:'<rect x="141" y="125" width="178" height="43" rx="7" fill="#a4bda9"/><rect x="158" y="64" width="24" height="62" rx="5" fill="#d3dece"/><rect x="278" y="64" width="24" height="62" rx="5" fill="#d3dece"/><path d="M141 168L176 199H307L319 168Z" fill="#6a9481"/>'}
function drawing(c){
 const [a,b]=({Cedar:[97,362],Harbor:[204,292],Finch:[195,265],Reed:[170,290]})[c.model]
 return '<svg viewBox="0 0 460 220" aria-label="Schematic of '+c.part+'"><g fill="none" stroke="#123b2e" stroke-linejoin="round" stroke-width="2">'+art[c.model]+'</g><g fill="none" stroke="#d7fc6a" stroke-width="1.4"><path stroke-dasharray="5 4" d="M'+a+' 41V185M'+b+' 41V185"/><path d="M'+a+' 33H'+b+'M'+a+' 28v11M'+b+' 28v11"/></g><text x="'+((a+b)/2)+'" y="22" fill="#d7fc6a" font-family="monospace" text-anchor="middle" font-size="19">'+c.mm+' mm</text></svg>'
}
$('#mode').textContent=measured?'RECORDED MEKO RUN':'OFFLINE FIXTURE'
select.innerHTML=cases.map((c,i)=>'<option value="'+i+'">'+c.job.id+' / '+c.job.model+' · '+c.job.mm+' mm · '+c.job.count+' units</option>').join('')
let single=false
function stats(){
 const c=cases[+select.value]
 const a=single?c.baseline:report.baseline,b=single?c.shared:report.shared
 const line=(caption,t)=>'<div class="bar"><div>'+caption+'</div><div><i style="width:'+100*t/Math.max(a.tokens,b.tokens)+'%"></i></div><b>'+t.toLocaleString('en-US')+'</b></div>'
 $('#chart').innerHTML='<div class="bars"><strong>'+((1-b.tokens/a.tokens)*100).toFixed(1)+'%<small>fewer WordPieces</small></strong><div>'+line('Full handoff',a.tokens)+line('Routed',b.tokens)+'</div></div><div class="stats">'+(single?'Recorded job · '+c.job.id+' · '+(b.pass?'Exact output':'Output mismatch')+' · '+a.ms+' vs '+b.ms+' ms':'<em>'+a.correct+'/12 → '+b.correct+'/12 exact results</em> · '+a.meanTokens+' vs '+b.meanTokens+' per job · '+a.meanMs+' vs '+b.meanMs+' ms / job')+' · $0 model fees</div>'
 $('#all').setAttribute('aria-pressed',!single);$('#single').setAttribute('aria-pressed',single)
}
function render(sim=false){
 const c=cases[+select.value],job=c.job,part=Mend.cards.find(r=>r.model===job.model)
 if(!sim){form.elements.mm.value=job.mm;form.elements.qty.value=job.count}
 const next={...job,mm:Number(form.elements.mm.value),count:Number(form.elements.qty.value)}
 const reply=sim?Mend.replay(next,[part]):c.shared.reply
 const [kind]=reply.split(' '),ok=kind==='PICK'
 $('#plate').innerHTML='<div class="meta"><div><span class="mono">'+part.model.toUpperCase()+' / '+part.measure.toUpperCase()+'</span><h2>'+part.part+'</h2></div><span class="id">'+part.sku+'</span></div>'+drawing(part)+'<p>'+part.note+'</p>'
 const text={PICK:['Pick '+next.count+' · Bin '+part.bin,part.stock+' in stock · '+(part.stock-next.count)+' left after picking'],WAIT:['Wait for stock',part.stock+' available · '+(next.count-part.stock)+' short'],MEASURE:['Check size','Needs '+part.mm+' mm · measured '+next.mm+' mm'],UNKNOWN:['Check source','No single verified card returned.']}[kind]
 $('#order').innerHTML='<div class="sticker '+(ok?'':'wait')+'"><div><span class="kicker">'+(sim?'LOCAL WHAT-IF':'RECORDED JOB')+'</span><strong>'+text[0]+'</strong><span>'+text[1]+'</span></div><div class="barcode">'+part.sku+'</div></div>'
 stats()
}
select.onchange=()=>render()
form.onsubmit=e=>{e.preventDefault();render(true)}
$('#single').onclick=()=>{single=true;stats()};$('#all').onclick=()=>{single=false;stats()}
$('#method').innerHTML='<p>Fit desk → stock desk → dispatch. The full handoff repeats every stock card. The routed path passes only the retrieved match and downstream fields. WordPieces count role inputs and outputs, not provider bills. Timings include retrieval where used. The local what-if never changes these results.</p><p>Outside role context: '+report.indexTokens+' WordPieces for the four source cards and '+report.retrievalUnits+' across search queries and returned card text. '+(measured?'Meko supplied the stored records.':'This preview uses a lexical fixture, without Meko service calls.')+'</p><table><tr><th>Job</th><th>Full</th><th>Routed</th><th>Pick ticket</th><th>Quality</th></tr>'+cases.map(c=>'<tr><td>'+c.job.id+'</td><td>'+c.baseline.tokens+'</td><td>'+c.shared.tokens+'</td><td>'+esc(c.shared.reply)+'</td><td>'+(c.shared.pass?'Exact':'Mismatch')+'</td></tr>').join('')+'</table>'
$('#report').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(window.STUDY||{mode:'fixture',result:report},null,2)],{type:'application/json'}));a.download='mendkit-jobs.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
render()
})()
