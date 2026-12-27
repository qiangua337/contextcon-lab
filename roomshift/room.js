(() => {
const $=x=>document.querySelector(x),F=window.Hall,S=window.STUDY,live=S?.result?.decisions
const rows=live||F.sessions.map(s=>F.decide(s,F.rooms)),source=live?(S.mode==='meko'?'MEKO REPLAY':'FIXTURE REPLAY'):'OFFLINE DRILL'
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const form=$('#controls'),select=$('#select')
select.innerHTML=rows.map((d,i)=>'<option value="'+i+'">'+F.time(d.s.start)+' · '+d.s.title+'</option>').join('')
form.elements.closed.innerHTML+=F.rooms.map(r=>'<option value="'+r.id+'">'+r.name+'</option>').join('')
let original,current
function graphic(d){
 let svg='<svg viewBox="0 0 600 296" role="img" aria-label="'+esc(d.message)+'"><defs><pattern id="hatch" width="11" height="11" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="#18345e"/><path d="M0 0V11" stroke="#2c4a76" stroke-width="3"/></pattern></defs><g stroke-linejoin="round"><path d="M17 149H579" stroke="#416794" stroke-width="31"/><path d="M17 149H579" stroke="#183863" stroke-width="28"/><path d="M20 149H570" stroke="#7193bf" stroke-dasharray="6 8" stroke-width="2"/><text x="18" y="119" fill="#b4d2ff" font-size="17">Lobby</text>'
 const plan=[[88,14,168,111,158],[230,172,134,110,290],[298,14,279,111,402],[385,172,192,110,485]]
 d.checks.forEach((r,i)=>{
  const [x,y,w,h,door]=plan[i],best=r.id===d.pick,fail=r.errors.length,fill=best?'#92f1c8':fail?'url(#hatch)':'#426ba1',stroke=best?'#92f1c8':fail?'#597baa':'#a8cdfc',ink=best?'#10294f':'#ecf5ff'
  svg+='<g transform="translate('+x+' '+y+')"><rect x="0" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.5"/><text x="15" y="31" fill="'+ink+'" font-size="23" font-weight="650">'+esc(r.name)+'</text><text x="15" y="57" fill="'+ink+'" font-size="16">'+(r.busy?r.seats+' seats':'Unverified')+'</text><text x="15" y="91" fill="'+ink+'" font-size="16" font-weight="500">'+(best?'✓ ':fail?'× ':'')+(r.busy?r.metres+' m':'Paused')+'</text>'
  if(w>155) for(let j=0;j<6;j++)svg+='<rect width="9" height="12" rx="2" x="'+(w-40+j%2*14)+'" y="'+(35+Math.floor(j/2)*17)+'" fill="'+ink+'" opacity=".35"/>'
  svg+='</g><path d="M'+(door-11)+' '+(i%2?172:125)+'h22" stroke="#10294f" stroke-width="5"/>'
 })
 if(d.pick){
  const i=d.checks.findIndex(r=>r.id===d.pick),x=plan[i][4],y=i%2?180:117
  svg+='<path d="M26 149H'+x+'V'+y+'" stroke="#92f1c8" stroke-width="6" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="7" fill="#123059" stroke="#92f1c8" stroke-width="4"/>'
 }
 return svg+'<circle cx="25" cy="149" r="9" fill="#fff" stroke="#92f1c8" stroke-width="4"/><text x="18" y="260" font-size="14" letter-spacing="2" fill="#88a9d1">WEST  /  01</text><text x="18" y="281" fill="#a9c4e8" font-size="13">Not to scale</text></g></svg>'
}
function show(d,branch){
 current=branch?d:null
 const p=d.checks.find(c=>c.id===d.pick)
 $('#map').innerHTML='<div class="mapnav"><b>'+esc(d.s.title)+'</b><span class="micro">'+F.time(d.s.start)+' – '+F.time(d.end)+' · 10 MIN RESET</span></div>'+graphic(d)+'<div class="legend"><span>Recommended</span><span>Eligible</span><span>Unavailable</span></div>'
 $('#choice').innerHTML='<span class="tag '+(p?'':'warning')+'">'+(p?'PROPOSE MOVE':'ESCALATE')+'</span><div class="pick">'+(p?esc(p.name)+' <span>/ '+p.metres+' m</span>':'Call floor lead')+'</div><p>'+esc(d.message)+'</p>'+(branch?'<span class="result">Replay · Original: '+(original.pick||'escalate')+' → '+(d.pick||'escalate')+'</span>':'')
 $('#list').innerHTML=d.checks.map(r=>'<div class="row '+(r.id===d.pick?'pickrow':'')+'"><b>'+esc(r.name)+'</b><span>'+(r.busy?r.seats+' seats<br>'+(r.stepFree?'Step-free':'Stairs only'):'Unknown')+'</span><div>'+esc(r.note)+'<em>'+(r.id===d.pick?'Nearest eligible room':!r.errors.length?'Longer walk':'')+'</em></div><b>'+(r.busy?r.metres+' m':'—')+'</b></div>').join('')
 $('#source').textContent=branch?'LOCAL REPLAY':source
 $('#trail').innerHTML='<div class="step"><b>Facilities</b><span>'+d.checks.filter(x=>x.busy).length+' of 4 room records verified.</span></div><div class="step"><b>Scheduler</b><span>Checked seats, access and occupied slots.<small>Include 10 minutes after each 30-minute session.</small></span></div><div class="step"><b>Dispatcher</b><span>'+esc(d.turns.at(-2).text)+'</span></div><details><summary>Inspect the schedule and original trace</summary><pre>'+esc(JSON.stringify({roster:original.checks,trace:original.turns,events:(original.events||[]).map(i=>S.events[i])},null,2))+'</pre></details>'
}
function load(){
 original=rows[+select.value];form.elements.size.value=original.s.size;form.elements.closed.value='';form.elements.access.checked=original.s.stepFree
 show(original,false)
}
select.onchange=load;$('#reset').onclick=load
form.onsubmit=e=>{e.preventDefault();show(F.replay(original,+form.elements.size.value,form.elements.access.checked,form.elements.closed.value||null),true)}
$('#score').textContent=live?'Verified outcomes: '+S.result.correct+' / '+rows.length+' · '+source:'Synthetic timetable · Offline simulation'
$('#audit').onclick=()=>{
 const a=document.createElement('a')
 const text=F.report(rows,source,S?.events||[])+(current?'\n\n'+F.report([current],'Local replay · closed door '+(current.closed||'none'),[]):'')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown'}));a.download='roomshift-audit.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
load()
})()
