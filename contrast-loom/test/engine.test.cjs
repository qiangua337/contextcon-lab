const test=require('node:test'),assert=require('node:assert/strict')
const L=require('../engine.js'),{run}=require('../study.cjs')
test('Contrast uses sRGB transforms, before display rounding',()=>{
 assert.equal(L.ratio('#000000','#FFFFFF'),21)
 assert.equal(L.ratio('#777777','#777777'),1)
 assert.ok(L.ratio('#777777','#FFFFFF')<4.5)
 assert.ok(L.ratio('#767676','#FFFFFF')>=4.5)
 assert.throws(()=>L.ratio('url(...)','#EEEEEE'))
})
test('A fixed background need not admit a 7:1 color',()=>{
 assert.equal(L.repair('#AAAAAA','#777777',7).blend,null)
 assert.ok(!L.reference({...L.samples[0],paper:'#777777'},{target:7}).approved)
})
test('Reviewer requires both shared decisions and independent retrieval',()=>{
 for(const s of L.samples){
  const r=L.reference(s);assert.ok(r.approved);assert.ok(r.ratio>=4.5)
  for(const flag of ['withText','withStyle','withReview'])assert.ok(!L.reference(s,{[flag]:false}).approved)
  assert.throws(()=>L.reference({...s,label:'raw string'}))
 }
})
test('Conflicting or retired records cannot act as approvals',()=>{
 const rows=L.asHits(L.records)
 assert.equal(L.find(rows.slice(0,2),'contrast'),null)
 assert.equal(L.find([...rows,{text:JSON.stringify({...L.records[2],ratio:1})}],'contrast'),null)
})
test('Every generated component emits the correct React props and matching CSS',async()=>{
 for(const s of L.samples){
  const r=L.reference(s)
  const generated=r.bundle.replace('import * as React from "react";','const React={createElement:(...args)=>args};')
  const mod=await import('data:text/javascript;base64,'+Buffer.from(generated).toString('base64'))
  const [,props,icon,visible]=mod.StockStatus()
  assert.equal(props.role,'status');assert.equal(props['aria-live'],'polite')
  assert.equal(icon[1]['aria-hidden'],true);assert.equal(visible,s.label)
  assert.ok(mod.css.includes('.'+props.className+' {'))
 }
})
test('Removing one agent’s access changes only its own outputs',async()=>{
 function mock(deny=''){const entries=[];return {async save(a,key,text){entries.push({key,text})},async search(a){return a===deny?[]:entries},async record(){}}}
 const good=await run(mock());assert.equal(good.before,14);assert.equal(good.after,0)
 const bad=await run(mock('react-writer'));assert.equal(bad.after,10)
 const limited=await run(mock('component-review'));assert.equal(limited.after,0);assert.ok(limited.rows.every(r=>!r.reviewed))
})
