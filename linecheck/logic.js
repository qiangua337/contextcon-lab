(function(){
'use strict'
const cards=[
 ['FR','French','espace de travail','bureau','4.3','Lancement','Use the entire approved phrase even in a short headline. A physical desk is not the shared product space.'],
 ['ES','Spanish','espacio de trabajo','oficina','4.2','Novedades','The product noun refers to a shared digital space. Do not replace it with the name of a physical office.'],
 ['DE','German','Arbeitsbereich','Schreibtisch','4.3','Update','Keep the product noun as a single word. The old furniture metaphor is retired in this launch.'],
 ['IT','Italian','area di lavoro','scrivania','4.1','Novità','Keep all three words in this feature name. The old desktop label was removed from the product UI.']
].map(([market,locale,required,retired,version,heading,note])=>({market,locale,required,retired,version,heading,note,limits:{Push:36,Banner:60}}))
const jobs=[
 ['FR','4.2','Push','Votre bureau est prêt'],
 ['ES','4.2','Banner','Tu espacio de trabajo está listo'],
 ['DE','4.3','Push','Dein Arbeitsbereich ist jetzt bereit für den Start'],
 ['IT','4.1','Push','La tua area di lavoro è pronta'],
 ['FR','4.3','Push','Votre espace de travail est prêt'],
 ['ES','4.1','Push','Tu espacio de trabajo está listo'],
 ['DE','4.3','Banner','Dein Schreibtisch ist bereit'],
 ['IT','4.2','Banner','Nuova scrivania'],
 ['FR','4.1','Push','Votre espace de travail partagé est maintenant prêt'],
 ['ES','4.2','Push','Nueva oficina compartida para todo tu equipo'],
 ['DE','4.3','Push','Arbeitsbereich ist bereit'],
 ['IT','4.1','Banner','La tua area di lavoro è pronta per il gruppo']
].map(([market,version,channel,text],i)=>({id:'L'+(i+1),market,version,channel,text}))
const expected=['TERM+BUILD','CLEAR','LENGTH','CLEAR','CLEAR','BUILD','TERM','TERM+BUILD','BUILD+LENGTH','TERM+LENGTH','CLEAR','CLEAR']
const key=r=>'copy_'+r.market
function lookup(job,hits){
 const ranked=hits.flatMap(h=>{
  let r;try{r=JSON.parse(h.text)}catch{return []}
  if(!r||key(r)!==h.key||!cards.some(c=>JSON.stringify(c)===JSON.stringify(r)))return []
  return [{r,grade:(job.market===r.market?5:0)+(r.version===job.version?1:0)}]
 }).sort((a,b)=>b.grade-a.grade)
 if(!ranked.length||ranked[0].grade<5||ranked[0].grade===ranked[1]?.grade)return []
 return [ranked[0].r]
}
function checkTerm(text,record){
 const words=s=>' '+s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
 return words(text).includes(words(record.required))&&!words(text).includes(words(record.retired))
}
const roles=[
 ['Language','TERM',(j,r)=>({text:j.text,required:r.required,retired:r.retired}),(d)=>checkTerm(d.text,d)],
 ['Release','BUILD',(j,r)=>({actual:j.version,expected:r.version}),(d)=>d.actual===d.expected],
 ['Channel','LENGTH',(j,r)=>({text:j.text,limit:r.limits[j.channel]}),(d)=>Array.from(d.text).length<=d.limit]
].map(([name,rule,fields,pass])=>({
 name,
 prepare:(job,scope,findings)=>scope?(scope[0]?fields(job,scope[0]):{unverified:true}):{job,records:cards,findings},
 execute:x=>{
  if(x.unverified)return 'UNVERIFIED'
  const info=x.records?fields(x.job,x.records.find(c=>c.market===x.job.market)):x
  return pass(info)?'OK':rule
 }
}))
roles.push({name:'Copy lead',prepare:(job,scope,findings)=>scope?{findings}:{job,records:cards,findings},
 execute:({findings})=>findings.includes('UNVERIFIED')?'UNVERIFIED':findings.filter(x=>x!=='OK').join('+')||'CLEAR'})
function replay(job,scope){
 const results=[]
 for(const r of roles)results.push(r.execute(r.prepare(job,scope,results)))
 return results.at(-1)
}
const api={cards,jobs,key,expected,lookup,roles,replay}
if(typeof module!=='undefined')module.exports=api
else window.LC=api
})()
