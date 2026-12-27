(function(){
 let i=1,x,selected=17
 const reset=()=>{x={...Planner.sessions[i],price:750,floor:650}}
 const money=usd
 function render(){
  const p=Planner.plan(x),r=R.history[i],d=p.days[selected-1]
  const max=Math.max(...p.days.map(t=>t.balance),2800),y=n=>246-(n*215/max),a=k=>18+22*k
  const points=p.days.map((d,j)=>a(j)+','+y(d.net)).join(' ')
  $('#app').innerHTML=`<div class="header row"><div><div class="eyebrow">Workshop / April · 30 days</div><h1>Can we buy the cutter?</h1><p>North Pier Press · A $750 purchase and one invoice that moves.</p></div><div class="soft">${tag(!p.breach&&!!p.first,'Earliest purchase · Apr '+p.first,p.breach?'Reserve at risk':'Wait until next month')}</div></div>
  ${rail(Planner.sessions.map(x=>x.name),i)}
  <div class="split"><div class="stack"><section class="hero"><div class="row"><div><small>Lowest daily balance</small><div class="number">${usd(p.low)}</div></div><div><small>Month end before cutter</small><div class="number">${usd(p.closing)}</div></div></div>
  <svg viewBox="0 0 680 278" role="img" aria-label="Thirty projected closing balances">
  <defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5fd4bc" stop-opacity=".32"/><stop offset="100%" stop-color="#5fd4bc" stop-opacity="0"/></linearGradient></defs>
  ${[0,500,1000,1500,2000,2500].map(n=>`<path d="M16 ${y(n)}H664" stroke="#ffffff22"/>`).join('')}
  <polygon points="18,246 ${points} 656,246" fill="url(#wash)"/><polyline points="${points}" stroke="#7be2cc" stroke-width="3.5" fill="none"/>
  <path d="M14 ${y(x.floor)}H665" stroke="#ffc37e" stroke-width="1.5" stroke-dasharray="6 5"/>
  <text x="21" y="${y(x.floor)-7}" fill="#ffdcac">${usd(x.floor)} reserve</text>
  ${p.days.map((t,j)=>`<g data-day="${j+1}"><circle cx="${a(j)}" cy="${y(t.net)}" r="${selected===j+1?7:3.3}" fill="${t.net<x.floor?'#ff935f':(selected===j+1?'white':'#70dcc5')}"/><rect x="${a(j)-10}" y="4" width="21" height="245" fill="transparent"/><title>Apr ${j+1} · ${usd(t.net)}</title>${[0,4,9,14,19,24,29].includes(j)?`<text x="${a(j)}" y="268" text-anchor="middle" fill="#cfdee9">${j+1}</text>`:''}</g>`).join('')}</svg><small>Pick a day to inspect cash flow. The balance includes the cutter only if the full month stays above the reserve.</small></section>
  <div class="card"><div class="row"><h3>April ${selected}</h3><b>${usd(d.net)} closing</b></div>${d.rows.map(row=>`<div class="line">${row[2]}<b>${usd(row[1])}</b></div>`).join('')||'<p>No receipts or payments.</p>'}${p.first===selected?'<div class="line">Cutter <b>−$750</b></div>':''}<input aria-label="Inspect day" type="range" min="1" max="30" value="${selected}" id="day"></div></div>
  <div class="stack"><div class="card"><h2>Move a payment</h2><p>Drag to test a delay or an advance. The deposit comes out of the later receipt.</p>${[['lag','Invoice delay',18,1],['deposit','Advance on Apr 6',900,50],['floor','Protected cash',1400,50]].map(([k,t,max,step])=>`<label><span class="row"><span>${t}</span><b>${k==='lag'?x[k]+' days':usd(x[k])}</b></span><input type="range" min="0" max="${max}" step="${step}" data-key="${k}" value="${x[k]}"></label>`).join('')}<div class="soft"><b>${p.breach?'Hold the order':p.first?'Plan for April '+p.first:'Keep the cutter on hold'}</b><p>${p.breach?`On April ${p.trough}, cash drops ${usd(x.floor-p.low)} below the reserve even without the purchase.`:'All future daily closes must protect the reserve. Funds are counted at day end.'}</p></div></div>
  <div class="card"><div class="row"><h3>What carried over?</h3>${tag(r.confirmed,'Meko replay')}</div>${r.source.map((s,j)=>`<div class="line"><span>${s}</span><code>revision-${j}</code></div>`).join('')}<small>Saved plan · ${r.out.first?'April '+r.out.first:'Hold'} · minimum ${usd(r.out.low)}. Local changes stay here.</small></div></div></div>${traceHTML(r.first,r.last)}`
  $('#export').onclick=()=>saveJSON('tidebook',{x,p,recorded:r})
 }
 $('#app').onclick=e=>{let t=e.target.closest('button[data-session],g[data-day]');if(!t)return;if(t.dataset.day)selected=+t.dataset.day;else{i=+t.dataset.session;reset()}render()}
 $('#app').onchange=e=>{const t=e.target;if(t.id==='day')selected=+t.value;else x[t.dataset.key]=+t.value;render()}
 reset();render()
})()