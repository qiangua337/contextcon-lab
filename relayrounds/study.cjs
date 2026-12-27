const {cases,project,assess}=require('./engine.js')
async function run(m){
 const rows=[]
 for(const r of cases){
 const first=m.events.length
 const notes=m.scope(r.id+'-notes'),finance=m.scope(r.id+'-billing'),dispatch=m.scope(r.id+'-dispatch')
 const current=project(r,'intake')
 await notes.save('intake','packet',JSON.stringify(current))
 await finance.save('claims','stub',JSON.stringify(project(r,'billing')))
 const raw=(await notes.search('coordinator','packet revisions and transfer destination',3)).find(h=>h.key==='packet')
 if(!raw)throw Error('Missing record')
 const packet=JSON.parse(raw.text),decision=assess(packet)
 await notes.record('coordinator',r.id,decision.reason)
 await dispatch.save('coordinator','routing',JSON.stringify(project(packet,'dispatch')))
 const view=(await dispatch.search('porter','routing',3)).find(h=>h.key==='routing')
 const seen=await finance.search('accounts','packet transfer destination revision',5)
 const limited=seen.every(x=>x.key==='stub'&&!x.text.includes('Station')&&!x.text.includes('Transfer note'))&&seen.length===1
 const manifest=JSON.parse(view.text)
 rows.push({id:r.id,decision,limited,manifest,first,last:m.events.length-1})
 }
 return {rows,passed:rows.filter(r=>r.limited&&r.manifest.ready===r.decision.ok).length}
}
module.exports={run}