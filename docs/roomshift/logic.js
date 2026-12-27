(function(){
'use strict'
const rooms=[
 ['arch','Arch',22,18,true,[[580,650]]],
 ['loft','Loft',46,31,false,[[680,770]]],
 ['court','Court',90,53,true,[[530,600],[815,875]]],
 ['grove','Grove',40,72,true,[[740,800],[890,950]]]
].map(([id,name,seats,metres,stepFree,busy])=>({id,name,seats,metres,stepFree,busy}))
const sessions=[
 ['Printmaking',540,32,true],['Light studies',570,11,false],['Textiles',600,21,true],['Clay studio',650,20,true],
 ['Model making',675,35,false],['Sound walk',715,35,true],['Letterforms',750,28,false],['Open critique',780,45,true],
 ['Film seminar',810,42,false],['Photo walk',850,36,true],['Design lecture',910,55,true],['Closing panel',990,103,true]
].map(([title,start,size,stepFree],i)=>({id:'S'+String(i+1).padStart(2,'0'),title,start,size,stepFree,duration:30}))
const gold=['grove','loft','court','arch','court','court','court',null,'loft','grove','court',null]
const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const key=x=>'west_'+x.id
function fromHits(room,hits){
 const res=hits.filter(h=>h.key===key(room))
 if(res.length!==1)return null
 try{
   const current=JSON.parse(res[0].text)
   return JSON.stringify(current)===JSON.stringify(room)?current:null
 }catch{return null}
}
function decide(s,sheet,closed=null){
 if(!Number.isInteger(s.size)||s.size<1||s.size>1000)throw Error('Enter 1–1000 attendees.')
 const end=s.start+s.duration+10
 const checks=rooms.map(r=>{
  const x=sheet.find(y=>y?.id===r.id)
  if(!x)return {id:r.id,name:r.name,errors:['Unverified schedule'],note:'Wait for the current roster.'}
  const errors=[]
  if(closed===r.id)errors.push('Door closed')
  if(x.seats<s.size)errors.push((s.size-x.seats)+' seats short')
  if(s.stepFree&&!x.stepFree)errors.push('Stairs only')
  for(const [a,b] of x.busy)if(s.start<b&&end>a)errors.push('Busy '+time(a)+'–'+time(b))
  return {...x,errors,note:errors.join(' · ')||'Available through '+time(end)}
 })
 const ranked=checks.filter(c=>!c.errors.length).sort((a,b)=>a.metres-b.metres||a.seats-b.seats||a.id.localeCompare(b.id))
 const pick=ranked[0]||null
 const message=pick?pick.name+' is the nearest room with '+s.size+' seats free'+(s.stepFree?' and step-free access':'')+' through '+time(end)+'.':'No verified room passes all checks. Ask the floor lead to reschedule.'
 const turns=[
   {role:'Facilities',op:'memory_add',text:'Prepared four West Hall room records.'},
   ...checks.map(x=>({role:'Scheduler',op:'memory_search',text:x.name+' · '+x.note})),
   {role:'Dispatcher',op:'rank',text:ranked.map(x=>x.name+' '+x.metres+' m').join(' → ')||'No eligible room.'},
   {role:'Floor lead',op:'handoff',text:message}]
 return {s,closed,end,checks,pick:pick?.id||null,message,turns}
}
function replay(d,size,stepFree,closed){
 const snapshot=d.checks.filter(x=>x.busy).map(({errors,note,...r})=>r)
 return decide({...d.s,size,stepFree},snapshot,closed)
}
function report(rows,source,events) {
 return ['# RoomShift · '+source,'','Independent synthetic drills. No booking was made.',
 ...rows.flatMap(d=>['','## '+d.s.id+' '+d.s.title+' / '+time(d.s.start)+'–'+time(d.end),
  d.s.size+' seats / '+(d.s.stepFree?'step-free required':'stairs permitted'),
  ...d.turns.map(t=>'- '+t.role+' / '+t.op+' / '+t.text),
  ...(d.events||[]).map(i=>'- Context event '+(i+1)+' '+JSON.stringify(events[i]))])].join('\n')
}
const api={rooms,sessions,key,gold,time,fromHits,decide,replay,report}
if(typeof module!=='undefined')module.exports=api
else window.Hall=api
})()
