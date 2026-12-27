'use strict'
const $=id=>document.getElementById(id), F=Ferry
const el=(name,txt,cls='')=>{const a=document.createElement(name);a.className=cls;a.textContent=txt;return a}
let tab='payload',row=0,state,release
for(const [i,r] of F.releases.entries())$('feature').add(new Option(r.name,i))
function update(){
 release=F.releases[Number($('feature').value)]
 state=F.reference(release,$('mode').value)
 $('fld1').textContent=release.wire.id.slice(0,7)
 $('fld2').textContent=release.wire.count.slice(0,7)
 $('ticket').replaceChildren(el('span',release.tag+' / '+release.unit.toUpperCase()+' v2'),document.createTextNode(release.story))
 $('stats').replaceChildren(el('strong',(4-state.violations)+'/4',state.violations?'fail':''),el('span','tests pass'),el('span',state.ready?'Ready for merge':'Merge blocked'))
 $('review').textContent=state.ready?'Both agents retrieved the accepted fields. The reviewer verified four sample payloads.':state.coder.fields?'Tests pass, but the reviewer has no current decision. Reconnect review before merging.':'No approved v2 record for the client. Its v1 defaults cannot parse this response.'
 $('merge').disabled=!state.ready;$('merge').textContent='Merge locally'
 $('download').hidden=true
 inspect()
}
function inspect(){
 $('tests').replaceChildren()
 state.cases.forEach((c,i)=>{
  const btn=el('button',c.name,'row'+(i===row?' active':''))
  btn.setAttribute('aria-pressed',i===row)
  btn.append(el('em',c.pass?'Pass':'Fail',c.pass?'':'bad'))
  btn.onclick=()=>{row=i;tab='payload';inspect();$('tests').children[i].focus()}
  $('tests').append(btn)
 })
 const item=state.cases[row]
 document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===tab))
 $('caption').textContent={payload:'GET /v2/'+release.unit+'   •   '+item.name,consumer:'client.js   /   JSDoc',service:'service.js   /   serializer',record:'Accepted decision   /   '+release.tag}[tab]
 $('code').textContent={payload:JSON.stringify(item.payload,null,2),consumer:state.consumer,service:state.service,record:JSON.stringify(F.adr(release),null,2)}[tab]
 $('code').parentElement.scrollTop=0
 $('base').textContent=tab==='payload'?item.detail+'\nClient expects '+state.used.list+' / '+state.used.cursor:
  tab==='record'?state.coder.log.map(x=>x.key+': '+x.reason).join('\n')||'No client retrieval.':tab==='service'?'Produced from the approved v2 decision.':state.coder.fields?'Compiled from reviewed field names.':'No current decision. Uses last shipped fields.'
}
$('merge').onclick=()=>{if(!state.ready)return;$('merge').textContent='Merged in memory';$('merge').disabled=true;$('download').hidden=false;$('review').textContent='The combined service and client are ready to download. This does not change any Git repository.'}
$('download').onclick=()=>{
 if(!state.ready||$('download').hidden)return
 const a=document.createElement('a');a.download=release.unit+'-v2.cjs'
 a.href=URL.createObjectURL(new Blob([state.merged],{type:'text/javascript'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('feature').onchange=()=>{tab='payload';row=0;update()}
$('mode').onchange=update
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{tab=b.dataset.k;inspect()})
$('openLog').onclick=()=>$('study').scrollIntoView({behavior:'smooth'})
function showStudy(){
 const run=window.STUDY
 const local=F.releases.map(r=>{
   const cold=F.reference(r,'cold'),hot=F.reference(r)
   return {unit:r.unit,before:cold.violations,after:hot.violations,reviewed:hot.ready,client:hot.coder.log,reviewer:hot.reviewer.log}
 })
 const rows=run?.result?.features||local
 $('studyTitle').textContent=(run?.mode==='meko'?'Recorded Meko run':run?'Recorded fixture run':'Local simulation')+' · '+rows.reduce((n,r)=>n+r.after,0)+' failures with context'
 $('studyText').textContent='Each migration starts with a v1 client. The second build uses the retrieved v2 fields if approved. Each gets four behavioral tests. These deterministic coding agents use templates, not hosted LLMs. The browser never contacts Meko.'
 for(const r of rows){
  const div=el('div','','run')
  div.append(el('b',r.unit+' v2'),el('span',r.before+' failures before'),el('span',r.after+' after · '+(r.reviewed?'approved':'blocked')))
  $('measures').append(div)
 }
 $('trace').textContent=JSON.stringify({mode:run?.mode||'in-browser samples',features:rows,events:run?.events||[]},null,2)
}
update();showStudy()
