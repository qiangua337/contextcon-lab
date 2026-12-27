;(function (root,factory) {
 const api=factory()
 if(typeof module==='object'&&module.exports)module.exports=api
 root.Loom=api
})(globalThis,function(){
'use strict'
const samples=[
 {name:'Ceramic cup',sku:'CL-013',label:'Low stock',ink:'#E3775C',paper:'#FFF1DC',hasText:false,mark:'!'},
 {name:'Cotton tote',sku:'CL-021',label:'In stock',ink:'#30AE86',paper:'#E6F3EE',hasText:false,mark:'+'},
 {name:'Wool blanket',sku:'CL-088',label:'Back order',ink:'#784F9D',paper:'#302444',hasText:false,mark:'↻'},
 {name:'Wall calendar',sku:'CL-124',label:'Sold out',ink:'#AA4A52',paper:'#F7EAEA',hasText:false,mark:'×'},
 {name:'Glass carafe',sku:'CL-033',label:'Pickup only',ink:'#8CCAE9',paper:'#E4F4FF',hasText:true,mark:'↓'},
 {name:'Desk organizer',sku:'CL-020',label:'Preorder',ink:'#A9A6CD',paper:'#2F2647',hasText:true,mark:'◷'}
]
const records=[
 {key:'store-components',kind:'guide',v:1,scope:'shop',text:'Keep styles local to a status component. Render no links or dynamic HTML. Export a React component factory and its matching CSS.'},
 {key:'store-archive',kind:'archived',v:1,scope:'shop',text:'Old status badges relied on a colored dot. Retain for historical comparison only.'},
 {key:'shop-contrast',kind:'contrast',v:2,scope:'shop',ratio:4.5,text:'Review normal text at 4.5 to 1 minimum before rounding. Preserve the background, changing the text toward black or white only when necessary.'},
 {key:'shop-wording',kind:'wording',v:2,scope:'shop',label:'visible',text:'The customer cannot infer a stock status from a dot. Put the state in visible text. Decorative marks use aria-hidden, updated status text uses a polite live region.'}
]
const rgb=s=>{
 if(typeof s!=='string'||!/^#[0-9a-f]{6}$/i.test(s))throw Error('Use six hex digits after #.')
 return s.slice(1).match(/../g).map(x=>parseInt(x,16))
}
function luminance(s){
 const [r,g,b]=rgb(s).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
function ratio(f,b){
 const a=luminance(f),z=luminance(b)
 return (Math.max(a,z)+.05)/(Math.min(a,z)+.05)
}
// Candidate search checks each 1% sRGB mix, then picks the first passing
// proportion. It does not claim a perceptually optimal color.
function repair(ink,paper,target=4.5){
 if(![4.5,7].includes(target))throw Error('Unsupported target')
 if(ratio(ink,paper)>=target)return {ink,blend:0}
 const start=rgb(ink)
 for(let i=1;i<=100;i++)for(const end of [0,255]){
  const col='#'+start.map(v=>Math.round(v+(end-v)*i/100).toString(16).padStart(2,'0')).join('').toUpperCase()
  if(ratio(col,paper)>=target)return {ink:col,blend:i}
 }
 return {ink,blend:null}
}
const asHits=items=>items.map(x=>({key:x.key,text:JSON.stringify(x)}))
function find(hits,kind){
 const expected=records.find(r=>r.kind===kind)
 let found=false
 for(const h of hits){
  let obj
  try{obj=JSON.parse(h.text)}catch{continue}
  if(obj?.scope!=='shop'||obj.v!==2||obj.kind!==kind)continue
  if(!Object.entries(expected).every(([k,v])=>obj[k]===v))return null
  found=true
 }
 return found?expected:null
}
function design(s,styleHits,markupHits,reviewHits,target=4.5){
 rgb(s.ink);rgb(s.paper)
 if(!samples.some(x=>x.sku===s.sku&&x.name===s.name&&x.label===s.label&&x.mark===s.mark))throw Error('Unknown component')
 const colorRule=find(styleHits,'contrast'),textRule=find(markupHits,'wording')
 const reviewColor=find(reviewHits,'contrast'),reviewText=find(reviewHits,'wording')
 const paint=colorRule?repair(s.ink,s.paper,Math.max(colorRule.ratio,target)):{ink:s.ink,blend:0}
 const word=!!(textRule||s.hasText),live=!!textRule
 const ratioMeasured=ratio(paint.ink,s.paper)
 const slug='stock-'+s.sku.toLowerCase()
 const css='.'+slug+' {\n  background: '+s.paper+';\n  color: '+paint.ink+';\n  padding: .5em .8em;\n  display: inline-flex;\n  align-items: center;\n  gap: .5em;\n  border-radius: .5em;\n  font: 600 1rem/1.4 system-ui;\n}'
 const props={className:slug,...(live?{role:'status','aria-live':'polite'}:{})}
 const js='function StockStatus() {\n  return React.createElement(\n    "span", '+JSON.stringify(props)+',\n    React.createElement("span", { "aria-hidden": true }, '+JSON.stringify(s.mark)+')'+(word?',\n    '+JSON.stringify(s.label):'')+'\n  );\n}'
 const bundle='// Include the exported css in your scoped stylesheet.\nimport * as React from "react";\nconst css = '+JSON.stringify(css)+';\n'+js+'\nexport { css, StockStatus };\n'
 const checks=[
  {name:'Text contrast',pass:ratioMeasured>=target,detail:'Measured '+ratioMeasured.toFixed(3)+':1 against '+target+':1'},
  {name:'Visible status',pass:word,detail:word?s.label:'A symbol alone is ambiguous.'},
  {name:'Polite announcements',pass:live,detail:live?'role="status" and aria-live="polite"':'No live region.'}
 ]
 const failed=checks.filter(c=>!c.pass).length
 const verified=!!(colorRule&&textRule&&reviewColor&&reviewText)
 return {checks,failed,verified,approved:failed===0&&verified,paint,word,live,ratio:ratioMeasured,css,js,bundle}
}
const reference=(s,{withStyle=true,withText=true,withReview=true,target=4.5}={})=>{
 const all=asHits(records)
 return design(s,withStyle?all:[],withText?all:[],withReview?all:[],target)
}
return {samples,records,asHits,find,luminance,ratio,repair,design,reference}
})

