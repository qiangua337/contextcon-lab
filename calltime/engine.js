'use strict'
const Planner=(function(){
const sessions=[{name:'Set the goal',care:false,grant:0},{name:'Care shifts',care:true,grant:0},{name:'Course grant',care:true,grant:170}]
const jobs=[['Trailer edit',0,2,95],['Mix session',1,4,220],['Field notes',2,3,120],['Festival cut',3,4,190],['Podcast',4,3,155],['Voice reel',5,2,75],['Room tone',6,2,90],['Short film',2,5,200],['Archive',0,3,135]]
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
function plan({care=false,grant=0,goal=740,cap=12}={}){
 const need=Math.max(0,goal-180-grant),blocked=care?[1,3,6]:[6]
 let options=[]
 for(let mask=0;mask<(1<<jobs.length);mask++){
  const pick=jobs.filter((_,i)=>mask&(1<<i)),dates=pick.map(x=>x[1])
  if(dates.some(d=>blocked.includes(d))||new Set(dates).size!==dates.length)continue
  const hours=pick.reduce((v,j)=>v+j[2],0),cash=pick.reduce((v,j)=>v+j[3],0)
  if(hours<=cap)options.push({pick,hours,cash,gap:Math.max(0,need-cash)})
 }
 options.sort((a,b)=>a.gap-b.gap||a.hours-b.hours||b.cash-a.cash||a.pick.length-b.pick.length)
 return {...options[0],need,blocked,count:options.length,alternatives:options.slice(1,4)}
}
return {sessions,jobs,days,plan}
})()
if(typeof module!=='undefined')module.exports=Planner
