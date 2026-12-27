'use strict'
const C=Cue,$=id=>document.getElementById(id)
const el=(k,s,cls='')=>{let a=document.createElement(k);a.textContent=s;a.className=cls;return a}
const controls=(label,fn)=>{const b=el('button',label);b.onclick=fn;$('choices').append(b)}
let i=0,v=0,preview=false,examined=false,clock=null
let memories=C.builtins()
const lines=['Good evening, everyone.','The last train leaves at nine.','You can still catch the river show.','Thank you for coming tonight.']
const fr=['Bonsoir à tous.','Le dernier train part à neuf heures.','Vous pouvez encore voir le spectacle.','Merci d’être venus ce soir.']
const intervals=[800,5200,9100,12700]
for(let p=0;p<21;p++){
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle')
 for(const [a,t] of Object.entries({cx:p*37,cy:389-((p*17)%21),r:18+p%5}))c.setAttribute(a,t)
 $('crowd').append(c)
}
for(const [idx,e] of C.episodes.entries())$('family').add(new Option(e.name,idx))
const delay=()=>preview?0:i===0?1200:i===1?-2400:0
function paint(){
 const tick=+$('position').value
 $('clock').textContent='00:'+String(Math.floor(tick/1000)).padStart(2,'0')+'.'+Math.floor(tick%1000/100)
 $('stamp').textContent=preview?'FIX PREVIEW':'REHEARSAL'
 document.documentElement.style.setProperty('--time',tick/160+'%')
 const adjusted=tick-delay()
 const index=intervals.findIndex(start=>adjusted>=start&&adjusted<start+3000)
 const panel=$('captions');panel.replaceChildren()
 panel.style.opacity=!preview&&i===7?'.30':'1'
 if(index<0)return
 const line=lines[index]
 const wrap=(str,cls)=>panel.append(el('span',str,cls))
 if(!preview&&i===4)wrap(fr[index])
 else if(!preview&&i===2)wrap(line.split(' ').slice(0,2).join(' '))
 else if(!preview&&i===5)wrap(line+' Doors close soon.','clip')
 else{wrap(line);if(i===3&&!preview)wrap(line)}
}
function tracks(){
 for(const k of ['voice','cues']){
   $(k).replaceChildren()
   for(const moment of intervals){
     const seg=el('i','');seg.style.left=(moment+(k==='cues'?delay():0))/160+'%';seg.style.width='18.75%';$(k).append(seg)
   }
   $(k).append(el('b',''))
 }
 paint()
}
function stop(){clearInterval(clock);clock=null;$('play').textContent='▶';$('play').setAttribute('aria-label','Play rehearsal')}
$('play').onclick=()=>{
 if(clock)return stop()
 if(+$('position').value===16000)$('position').value=0
 $('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pause rehearsal')
 clock=setInterval(()=>{$('position').value=+$('position').value+100;paint();if(+$('position').value>=16000)stop()},100)
}
$('position').oninput=paint
function visit(variant){
 stop();v=variant;preview=false;examined=false;$('position').value=i===0?5700:i===1?4400:6600;render()
}
function render(){
 const e=C.episodes[i],t=C.ticket(i,v),r=C.check(C.visible(t),C.localSearch(t,memories))
 for(const btn of document.querySelectorAll('[data-n]'))btn.setAttribute('aria-pressed',v===+btn.dataset.n)
 $('meta').textContent=t.id+' / '+(v?'Relief shift':'Opening shift')+' / Local demo'
 $('title').textContent=t.message
 $('facts').replaceChildren()
 for(const [name,value] of [['Channel',t.topic],[t.field,t.value],['Observation',t.condition]]){
  $('facts').append(el('dt',name),el('dd',value))
 }
 $('choices').replaceChildren()
 $('log').replaceChildren(el('p',r.guide||'No current guide'),el('p',r.reason))
 r.log.forEach(hit=>$('log').append(el('small',hit.key+' · '+hit.state)))
 if(r.ok){
  $('status').textContent='Approved precedent '+r.ref
  $('answer').textContent=r.advice
  controls(preview?'Show original':'Preview fix',()=>{preview=!preview;render()})
  controls('Test near miss',()=>visit(3))
 }else if(v===3){
  $('status').textContent='Escalate to show operator'
  $('answer').textContent=e.escalate
  controls('Compare repeat',()=>visit(1))
 }else if(v!==0){
  $('status').textContent='No approved fix yet'
  $('answer').textContent='The relief shift cannot reuse a guide alone. Review the first call to publish an operator decision.'
  controls('Open first call',()=>visit(0))
 }else if(!examined){
  $('status').textContent='Operator review required'
  $('answer').textContent=r.guide
  controls('Review proposed fix',()=>{examined=true;render()})
 }else{
  $('status').textContent='Proposed rehearsal fix'
  $('answer').textContent=e.advice
  controls('Approve and open repeat',()=>{memories.push(C.approval(e));visit(1)})
  controls('Keep private',()=>visit(1))
 }
 tracks()
}
$('family').onchange=()=>{i=+$('family').value;visit(0)}
for(const btn of document.querySelectorAll('[data-n]'))btn.onclick=()=>visit(+btn.dataset.n)
$('reset').onclick=()=>{memories=C.builtins();i=0;$('family').value='0';visit(0)}
function showStudy(){
 const s=window.STUDY,r=s?.result
 $('mode').textContent=s?.mode==='meko'?'Recorded Meko study':r?'Recorded fixture study':'Local rehearsal'
 const row=values=>{const div=el('div','','metric');values.forEach((v,i)=>div.append(el(i?'b':'span',v)));$('comparison').append(div)}
 if(r){
  row(['Cases','Correct','Avg. steps','Avg. tokens','Avg. ms'])
  for(const [name,key] of [['First calls','first'],['Repeats','repeat'],['Near misses','contrast']]){
   const a=r[key];row([name,a.correct+'/'+a.n,a.steps,a.lexical,a.ms])
  }
  $('explain').textContent='32 synthetic tickets. A step is one adapter operation. Tokens are lexical units. The first call includes a scripted human approval. A correct near miss is an escalation, not a resolution. No human wait or provider bill is included.'
  $('record').textContent=JSON.stringify({results:r.cases,events:s.events},null,2)
 }else $('explain').textContent='There is no recorded adapter run in this copy. Try a first call and then a repeat to see which instructions can travel across shifts.'
}
showStudy();visit(0)
