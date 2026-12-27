(function(){
'use strict'
const cards=[
 ['Cedar','Drawer pull','Hole centres',96,'CD96','A3',8,'A single straight handle with two screw holes. Measure centre to centre, ignoring the full outside length. Packed as individual pulls.'],
 ['Harbor','Inset hinge','Cup diameter',35,'HB35','B1',0,'A concealed round-cup hinge fitted into inset doors. Verify the internal cup diameter before selecting. This stock card is awaiting replenishment.'],
 ['Finch','Desk foot','Stem diameter',8,'FN08','C6',12,'A levelling glide for a matching desk series. Use the outside width of the threaded stem, excluding the floor pad. Pick as a single unit.'],
 ['Reed','Shelf clip','Peg spacing',32,'RD32','D5',4,'A paired peg shelf support for a matching cabinet series. Inspect the row of holes and record centre spacing. Sold as one clip per unit.']
].map(([model,part,measure,mm,sku,bin,stock,note])=>({model,part,measure,mm,sku,bin,stock,note}))
const jobs=[
 ['Cedar',96,2],['Harbor',35,1],['Finch',10,4],['Reed',32,4],
 ['Cedar',128,2],['Harbor',26,2],['Finch',8,13],['Reed',32,7],
 ['Cedar',96,8],['Harbor',35,4],['Finch',8,6],['Reed',30,2]
].map(([model,mm,count],i)=>({id:'J'+(401+i),model,mm,count}))
const expected=['PICK CD96 A3 2','WAIT HB35 1','MEASURE','PICK RD32 D5 4','MEASURE','MEASURE','WAIT FN08 1','WAIT RD32 3','PICK CD96 A3 8','WAIT HB35 4','PICK FN08 C6 6','MEASURE']
const roles=[
 {name:'Fit desk',prepare:(job,scope)=>({job,cards:scope||cards}),
  execute:({job,cards})=>{
   const hits=cards.filter(c=>c.model===job.model)
   if(hits.length!==1)return {status:'UNKNOWN'}
   const c=hits[0]
   return c.mm===job.mm?{status:'FIT',sku:c.sku,requested:job.count,bin:c.bin,available:c.stock}:{status:'MEASURE'}
  }},
 {name:'Stock desk',prepare:(job,scope,m)=>scope?{match:m[0]}:{job,cards,match:m[0]},
  execute:({match:t})=>t.status!=='FIT'?{status:t.status}:t.requested>t.available?{status:'WAIT',short:t.requested-t.available}:{status:'PICK',bin:t.bin}},
 {name:'Dispatch',prepare:(job,scope,m)=>scope?{ticket:m[1],sku:m[0].sku,qty:m[0].requested}:{job,cards,history:m},
  execute:o=>{
   const t=o.ticket||o.history[1],id=o.ticket?o.sku:o.history[0].sku,qty=o.ticket?o.qty:o.history[0].requested
   return t.status==='PICK'?'PICK '+id+' '+t.bin+' '+qty:t.status==='WAIT'?'WAIT '+id+' '+t.short:t.status
  }}
]
const key=c=>'bin_'+c.model
function rank(job,hits){
 const candidates=hits.flatMap(h=>{
   let r;try{r=JSON.parse(h.text)}catch{return []}
   if(!r||h.key!==key(r)||!cards.some(c=>JSON.stringify(c)===JSON.stringify(r)))return []
   return [{r,points:(r.model===job.model?10:0)+(r.mm===job.mm?1:0)}]
 }).sort((a,b)=>b.points-a.points)
 return candidates.length&&candidates[0].points>=10&&candidates[0].points!==candidates[1]?.points?[candidates[0].r]:[]
}
function replay(job,scope) {
 const m=[]
 for(const r of roles)m.push(r.execute(r.prepare(job,scope,m)))
 return m[2]
}
const api={jobs,cards,expected,roles,rank,replay,key}
if(typeof module!=='undefined')module.exports=api
else window.Mend=api
})()
