const L=require('./engine.js'),vm=require('node:vm'),assert=require('node:assert/strict')
async function run(m){
 for(const r of L.records.slice(0,2))await m.save('design-lead',r.key,JSON.stringify(r))
 const base=L.samples.map(s=>L.design(s,[],[],[]))
 const initial=base.reduce((n,s)=>n+s.failed,0)
 await m.record('style-audit','Review six status components',initial+' failing checks. Review text colors and state communication.')
 for(const r of L.records.slice(2))await m.save('style-audit',r.key,JSON.stringify(r))
 const a=await m.search('css-writer','Shop version 2 status contrast text ratio foreground background rule',6)
 const b=await m.search('react-writer','Shop version 2 visible stock status label polite live aria wording rule',6)
 const c=await m.search('component-review','Current shop version 2 design review for contrast and wording labels',6)
 const rows=L.samples.map((s,i)=>{
  const out=L.design(s,a,b,c)
  if(out.approved){
   const box={React:{createElement:(tag,props,...children)=>({tag,props,children})}}
   const tree=vm.runInNewContext(out.js+'\nStockStatus()',box,{timeout:1000})
   assert.equal(tree.children[1],s.label)
   assert.equal(tree.props.role,'status')
   assert.ok(out.css.startsWith('.'+tree.props.className+' {'))
   const ink=out.css.match(/color: (#[a-fA-F0-9]{6});/)[1]
   assert.ok(L.ratio(ink,s.paper)>=4.5)
  }
  return {name:s.name,before:base[i].failed,after:out.failed,reviewed:out.approved,ink:out.paint.ink}
 })
 const before=initial,after=rows.reduce((n,r)=>n+r.after,0)
 await m.record('component-review','Run contrast, text and live-region checks',JSON.stringify({before,after,approved:rows.filter(x=>x.reviewed).length}))
 return {before,after,rows,checks:rows.length*3,sources:{css:a.map(x=>x.key),react:b.map(x=>x.key),review:c.map(x=>x.key)}}
}
module.exports={run}

