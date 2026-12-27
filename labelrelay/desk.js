'use strict'
const $=s=>document.querySelector(s)
const esc=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const usd=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US')
const tag=(yes,a='Verified',b='Review')=>'<span class="'+(yes?'ok':'err')+'">'+esc(yes?a:b)+'</span>'
const live=window.STUDY?.mode==='meko'
const R=window.STUDY?.result
function traceHTML(first=0,last=Infinity){
 const events=window.STUDY?.events||[]
 if(!live)return '<p>No recorded Meko run loaded. Local practice only.</p>'
 return '<details class="card trace"><summary>View Meko evidence &nbsp; · &nbsp; '+events.slice(first,last+1).length+' events</summary><p>Recorded on an isolated Linux worker. The sliders and replay controls run in this browser. <a href="https://github.com/qiangua337/contextcon-lab/actions/runs/'+esc(STUDY.runId)+'" target="_blank" rel="noopener">View workflow</a></p>'+events.slice(first,last+1).map((x,i)=>'<details class="space"><summary>'+esc(x.agent)+' &nbsp; / &nbsp; '+x.op+' · '+esc(x.keys.join(', ')||'conversation')+' · '+x.ms+' ms</summary><p>'+esc(x.query||'')+'</p><code>Workspace '+esc(x.datapack)+' · Session '+esc(x.conversationId)+'<br>'+esc(x.memoryId||x.messageId||x.acceptedIds?.join(' · '))+'</code></details>').join('')+'</details>'
}
function rail(labels,idx){return '<div class="rail">'+labels.map((l,i)=>'<button class="'+(idx===i?'sel':'')+'" data-session="'+i+'"><small>0'+(i+1)+'</small>'+esc(l)+'</button>').join('')+'</div>'}
function popup(title,body){$('dialog').innerHTML='<div class="row"><h2>'+esc(title)+'</h2><button id="close">Close</button></div>'+body;$('#close').onclick=()=>$('dialog').close();$('dialog').showModal()}
function saveJSON(n,d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.download=n+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
