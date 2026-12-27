'use strict'
const Planner=(function(){
const ledger=[[1,1900,'Opening cash'],[2,-450,'Studio rent'],[4,-280,'Inks and paper'],[7,780,'Market advance'],[9,-640,'Payroll'],[11,920,'School invoice'],[15,-310,'Screen order'],[17,-470,'Courier invoices'],[21,660,'Online sales'],[24,-660,'Payroll'],[27,900,'Wholesale order'],[29,-380,'Utilities']]
const sessions=[{name:'Original plan',lag:0,deposit:0},{name:'Client pays late',lag:11,deposit:0},{name:'Deposit agreed',lag:11,deposit:500}]
function plan({lag=0,deposit=0,floor=650,price=750}={}){
 if(![lag,deposit,floor,price].every(x=>Number.isSafeInteger(x)&&x>=0)||lag>18||deposit>900)throw Error('Check input bounds')
 const events=ledger.map(([d,amount,label])=>[d===11?d+lag:d,d===27?amount-deposit:amount,label])
 if(deposit)events.push([6,deposit,'Wholesale deposit'])
 let balance=0
 const days=Array.from({length:30},(_,i)=>{let rows=events.filter(x=>x[0]===i+1);for(const [,v] of rows)balance+=v;return {day:i+1,balance,rows}})
 const first=days.some(d=>d.balance<floor)?undefined:days.find(x=>days.slice(x.day-1).every(d=>d.balance-price>=floor))
 days.forEach(d=>d.net=d.balance-(first&&d.day>=first.day?price:0))
 const low=days.reduce((a,b)=>a.net<b.net?a:b)
 return {days,first:first?.day??null,low:low.net,trough:low.day,closing:balance,breach:low.net<floor,events:events.sort((a,b)=>a[0]-b[0])}
}
return {sessions,ledger,plan}
})()
if(typeof module!=='undefined')module.exports=Planner
