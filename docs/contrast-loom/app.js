'use strict'
const $=s=>document.getElementById(s),L=Loom
const el=(name,txt,cls='')=>{const e=document.createElement(name);e.textContent=txt;e.className=cls;return e}
for(const [i,s] of L.samples.entries())$('sample').add(new Option(s.name,i))
let src,res,tab='css'
function load(){
 src=L.samples[Number($('sample').value)]
 $('ink').value=src.ink;$('paper').value=src.paper
 render()
}
function example(id,ink,paper,word,live){
 const s=el('span','','token');s.style.color=ink;s.style.background=paper
 const mark=el('span',src.mark,'mark');mark.setAttribute('aria-hidden','true');s.append(mark)
 if(word)s.append(document.createTextNode(src.label));else s.setAttribute('aria-label','Missing stock label in legacy example')
 if(live){s.setAttribute('role','status');s.setAttribute('aria-live','polite')}
 $(id).replaceChildren(s)
}
function render(){
 const ink=$('ink').value.toUpperCase(),paper=$('paper').value.toUpperCase()
 $('inkValue').textContent=ink;$('paperValue').textContent=paper
 const opts=Object.fromEntries(['withText','withStyle','withReview'].map(id=>[id,$(id).checked]))
 opts.target=Number($('goal').value)
 res=L.reference({...src,ink,paper},opts)
 example('before',ink,paper,src.hasText,false);example('after',res.paint.ink,paper,res.word,res.live)
 $('r1').textContent=L.ratio(ink,paper).toFixed(2)+':1'
 $('r2').textContent=res.ratio.toFixed(2)+':1'
 $('headline').textContent=res.approved?'Ready for visual review':res.failed?res.failed+(res.failed===1?' check to resolve':' checks to resolve'):'Missing reviewer approval'
 $('adjust').textContent=res.paint.blend===null?'Neither black nor white meets this target. Change the background.':res.paint.blend===0?'Original text color retained.':res.paint.ink+' uses a '+res.paint.blend+'% mix toward '+(L.luminance(ink)<L.luminance(res.paint.ink)?'white.':'black.')
 $('save').disabled=!res.approved
 $('checks').replaceChildren()
 for(const c of res.checks){
   const row=el('div','');row.append(el('span',c.pass?'Pass':'Fix',c.pass?'good':''),el('b',c.name),el('small',c.detail));$('checks').append(row)
 }
 code()
}
function code(){
 $('code').textContent=tab==='rule'?L.records.filter(r=>r.v===2).map(r=>r.key+'\n'+r.text).join('\n\n'):res[tab]
 for(const k of ['css','js','rule'])$(k).setAttribute('aria-pressed',k===tab)
}
for(const k of ['css','js','rule'])$(k).onclick=()=>{tab=k;code()}
for(const k of ['ink','paper','withText','withStyle','withReview','goal'])$(k).oninput=render
$('sample').onchange=load
$('reset').onclick=()=>{for(const k of ['withText','withStyle','withReview'])$(k).checked=true;$('goal').value='4.5';load()}
$('save').onclick=()=>{
 if(!res.approved)return
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([res.bundle],{type:'text/javascript'}));a.download=src.sku+'.mjs';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function study(){
 const sim=L.samples.map(s=>{
    const a=L.reference(s,{withStyle:false,withText:false}),b=L.reference(s)
    return {name:s.name,before:a.failed,after:b.failed,reviewed:b.approved}
 })
 const saved=window.STUDY,result=saved?.result,rows=result?.rows||sim
 $('mode').textContent=saved?.mode==='meko'?'Recorded Meko run':saved?'Recorded fixture run':'Local simulation'
 $('study').textContent=rows.reduce((n,r)=>n+r.before,0)+' failed checks before sharing, '+rows.reduce((n,r)=>n+r.after,0)+' after'
 $('desc').textContent='Six synthetic components, three checks each, target 4.5:1. The study uses fixed original colors and independent reviewer access. Controls above affect the local preview only.'
 for(const r of rows){
  const div=el('div','','runs');div.append(el('b',r.name),el('span',r.before+' before'),el('span',r.after+' after'),el('span',r.reviewed?'Approved':'Blocked'));$('runs').append(div)
 }
 $('events').textContent=JSON.stringify({mode:saved?.mode||'Local references',sources:result?.sources||L.records.map(x=>x.key),events:saved?.events||[]},null,2)
}
load();study()
