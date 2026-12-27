/* Fictional production records. No legal advice or automated publishing. */
(function () {
'use strict'
const catalog = [
 ['SALT','Salt Meridian','FP-41','France|Spain','Editorial|Social','2027-03-14'],
 ['DAWN','Alpine Hour','FP-26','Japan|France','Social|Outdoor','2027-06-30'],
 ['TIDE','Slow Water','FP-19','Spain|Italy','Editorial','2027-02-28'],
 ['IRIS','June Static','FP-52','Japan|Italy','Outdoor|Editorial','2027-05-01']
].map(([asset,title,agreement,places,media,until])=>({asset,title,agreement,places:places.split('|'),media:media.split('|'),until}))
const requests = [
 ['SALT','Japan','Social','02-03'],['SALT','France','Social','03-14'],['SALT','Spain','Outdoor','03-16'],
 ['DAWN','Japan','Outdoor','04-10'],['DAWN','France','Outdoor','07-01'],['DAWN','Spain','Editorial','06-30'],
 ['TIDE','Italy','Outdoor','02-06'],['TIDE','Spain','Editorial','02-28'],['TIDE','Japan','Social','03-01'],
 ['IRIS','Italy','Outdoor','05-01'],['IRIS','Japan','Editorial','05-02'],['IRIS','France','Social','02-25']
].map(([asset,place,channel,d],i)=>({id:'CUT-'+(201+i),asset,place,channel,date:'2027-'+d}))
const expected=['place','','channel,date','','date','place,channel','channel','','place,channel,date','','date','place,channel']
const memoryKey = asset => 'licence_'+asset
function retrieve(asset,hits) {
 const expected=catalog.find(c=>c.asset===asset)
 const rows=hits.filter(h=>h.key===memoryKey(asset))
 if(!expected || rows.length!==1) return null
 try{
   const record=JSON.parse(rows[0].text)
   // Reject truncated, tampered or superseded copies. Never substitute a missing retrieval.
   return JSON.stringify(record)===JSON.stringify(expected) ? record : null
 }catch{return null}
}
function analyze(request,record) {
 const missing=!record || request.asset!==record.asset
 const brief=request.place+' / '+request.channel+' / '+request.date
 const checks=missing?[]:[
  {id:'place',title:'Territory',requested:request.place,allowed:record.places.join(' or '),ok:record.places.includes(request.place)},
  {id:'channel',title:'Placement',requested:request.channel,allowed:record.media.join(' or '),ok:record.media.includes(request.channel)},
  {id:'date',title:'Release date',requested:request.date,allowed:'Through '+record.until,ok:/^\d{4}-\d{2}-\d{2}$/.test(request.date)&&Number.isFinite(Date.parse(request.date))&&new Date(request.date).toISOString().slice(0,10)===request.date&&request.date<=record.until}
 ]
 const failed=missing?['source']:checks.filter(c=>!c.ok).map(c=>c.id)
 const first=failed[0]
 const reason=({place:request.place+' is outside the licence.',channel:request.channel+' use is excluded.',date:'The release date is outside the term.',source:'The agreement is missing.'})[first] || 'All three terms match.'
 const status=failed.length?'HOLD':'REVIEW'
 const instruction=missing?'Recover one verified agreement before retrying.':failed.length?'Change the brief or ask the owner for an amendment.':'Send to the release editor for final sign-off.'
 const trace=[
  {actor:'Archive',tool:'memory_add',detail:missing?'No verified source is available.':'Filed '+record.agreement+' for '+record.title},
  {actor:'Clearance',tool:'memory_search',detail:missing?'No unique matching agreement returned.':'Retrieved '+record.agreement+' for '+request.asset+' only.'},
  ...checks.map(c=>({actor:'Clearance',tool:'check_'+c.id,detail:c.title+' · '+c.requested+' / '+c.allowed+' → '+(c.ok?'PASS':'HOLD')})),
  {actor:'Editor',tool:'handoff',detail:status+' · '+reason+' '+instruction}
 ]
 return {id:request.id,request,record:missing?null:record,brief,checks,failed,reason,status,instruction,trace}
}
const local=()=>requests.map(r=>analyze(r,catalog.find(c=>c.asset===r.asset)))
function replay(d,patch){
 const {place,channel,date}=patch
 return analyze({...d.request,place,channel,date},d.record)
}
function audit(rows,source,events){
 return ['# FramePermit · '+source,'','Fictional briefs. Review does not authorize publication.',
 ...rows.flatMap(d=>['','## '+d.id+' · '+d.status,d.brief,d.reason,...d.trace.map(t=>'- '+t.actor+' / '+t.tool+' / '+t.detail),
 ...(d.events||[]).map(i=>'- Service event '+(i+1)+' · '+JSON.stringify(events[i]))])].join('\n')
}
const api={catalog,requests,expected,memoryKey,retrieve,analyze,local,replay,audit}
if(typeof module!=='undefined')module.exports=api
else window.FP=api
})()
