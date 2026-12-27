;(function(root,mk){const api=mk();if(typeof module==='object'&&module.exports)module.exports=api;root.Cue=api})(globalThis,function(){
'use strict'
// A playback scene describes observations, never provider credentials or personal data.
// Each episode supplies 4 prompts: the first approved incident, two reports
// under the same conditions and one incident with a changed observation.
const episodes=[
 ['Caption lag','Cue timing','Track delay','+1.2 s','Fixed across three cues','Varies between cues',
   'Check three caption starts against the same audio track. Fixed offsets and drift require different handling.',
   'Reset the preview delay to zero. Replay three cue starts against the audio before changing any public output.',
   'A shifting gap suggests drift. A fixed offset would move every cue by the same amount.',
   ['Every line arrives after the presenter.','The words trail the voice on stage B.','The speaker has moved on before the line appears.','Speech and text fall further apart as the talk continues.']],
 ['Early captions','Cue timing','Track delay','−2.4 s','Three cues equally early','Only one bad cue',
   'Distinguish a global negative offset from a single cue with an incorrect timestamp.',
   'Remove the negative delay on the preview track only. Recheck three cue starts before publishing.',
   'An isolated cue needs a timestamp review. Moving the entire track would break neighboring cues.',
   ['Captions reveal the answer before the audio.','The subtitles anticipate the speaker on every line.','Both our preview operators see the next line too early.','Only the final reveal appears before the question.']],
 ['Missing line','Text layout','Rendered lines','One visible row','Two rows in source','Second row missing in source',
   'Compare visible rows to the authored caption. Check for data loss before changing the layout.',
   'Allow two visible rows in the preview layout. Replay the longest cue and inspect the bottom edge.',
   'A layout change cannot restore a line that the source does not contain.',
   ['The lower half of a caption disappears.','Only the upper line survives the preview.','Our second subtitle line is outside the frame.','Someone reports a missing second line.']],
 ['Double overlay','Output routing','Overlay count','Two layers','Same text and track','Two different languages',
   'Inspect layer sources. Two identical layers might be duplicates, but simultaneous translations can be intentional.',
   'Hide one duplicate layer in preview. Confirm the remaining line is readable and correctly timed.',
   'Two languages may serve different audiences. Confirm the channel plan before hiding either translation.',
   ['The same sentence appears twice.','Two identical caption strips sit on the screen.','The projector preview repeats every word.','The bottom of the screen has two subtitle strips.']],
 ['Wrong language','Track selection','Requested track','English','English track available','English track absent',
   'Check which language the audience requested and verify that the requested track exists.',
   'Select the existing English track in the rehearsal view. Verify the opening cue with the language lead.',
   'The requested track is missing. An operator needs to locate or commission the translation.',
   ['We selected French for an English rehearsal.','The script on the monitor is in the wrong language.','The demo is in French and we need English captions.','There is no English option on the monitor.']],
 ['Broken wrapping','Text layout','Wrap mode','Single line','Plain words with spaces','One uninterrupted code',
   'Check whether normal word boundaries exist. Never insert arbitrary breaks in codes or identifiers.',
   'Enable word wrapping on the rehearsal canvas. Make sure both lines fit and words stay intact.',
   'A long unbroken identifier may change meaning if edited. Seek a shorter approved subtitle.',
   ['The right side of a long sentence vanishes.','The final words run past the safe edge.','Our long caption does not wrap at spaces.','The access code gets cut off at the edge.']],
 ['Static playhead','Playback','Preview state','Paused','Rehearsal monitor only','Linked to live broadcast',
   'Determine whether the transport is isolated from a public output before changing playback.',
   'Resume the isolated rehearsal preview and advance to the next cue. Confirm the clock moves.',
   'The transport is linked to a public output. A show operator must approve playback changes.',
   ['The clock stopped halfway through a line.','The rehearsal screen is frozen on one subtitle.','Timecode will not advance in our practice feed.','The preview and program clocks both stopped.']],
 ['Dim text','Text contrast','Caption opacity','30%','Local override active','Brand preset locked',
   'Check whether the local preview can override text opacity without changing the published design.',
   'Change preview text opacity to 100% and review readability against a bright and a dark frame.',
   'A locked design requires the owner to review the setting. Do not bypass the lock.',
   ['Every subtitle looks transparent.','The letters disappear against the background.','The text is faint across the entire rehearsal clip.','The brand template leaves subtitles hard to see.']]
].map(([name,topic,field,value,condition,exception,guide,advice,escalate,prompts],i)=>({name,topic,field,value,condition,exception,guide,advice,escalate,prompts,ref:'CC-'+(121+i*31)}))
const tickets=episodes.flatMap((e,index)=>e.prompts.map((message,i)=>({
       id:'Q'+(801+index+8*i),message,topic:e.topic,field:e.field,value:e.value,condition:i===3?e.exception:e.condition
})))
function ticket(index,variant=0){return tickets[index*4+variant]}
function visible({topic,field,value,condition,message}){return {topic,field,value,condition,message}}
function guide(e){return {kind:'guide',topic:e.topic,field:e.field,value:e.value,guide:e.guide}}
function learned(e){return {kind:'resolution',topic:e.topic,field:e.field,value:e.value,condition:e.condition,advice:e.advice,approved:true,source:e.ref}}
function entry(key,row){return {key,text:JSON.stringify(row)}}
function builtins(){return episodes.map((e,i)=>entry('guide-'+(i+1),guide(e)))}
function approval(e){return entry('resolved-'+e.ref,learned(e))}
function query(t){return [t.topic,t.field,t.value,t.condition,t.message].join(' ')}
function localSearch(t,db){
 // The browser makes a simple lexical lookup. The server-side study uses its own adapter.
 const tokens=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[])
 const words=tokens(query(t))
 return db.map(h=>{const bucket=tokens(h.text);return {...h,score:[...words].filter(w=>bucket.has(w)).length}})
 .sort((a,b)=>b.score-a.score).slice(0,6)
}
function validShape(obj,t){return obj?.topic===t.topic&&obj.field===t.field&&obj.value===t.value}
function check(t,hits){
 const log=[];let guideHit=null,fix=null,conflict=false,near=null
 for(const h of hits){
  let v;try{v=JSON.parse(h.text)}catch{}
  let state='Different setting'
  if(validShape(v,t)){
   if(v.kind==='guide'&&typeof v.guide==='string'&&v.guide.trim()){guideHit=v;state='Relevant diagnostic guide'}
   if(v.kind==='resolution'){
    if(v.approved!==true||typeof v.source!=='string'||!v.source||typeof v.advice!=='string'||!v.advice.trim()){state='Missing approval'}
    else if(!v.condition||v.condition!==t.condition){state='Different operating condition';near=v}
    else if(fix&&fix.advice!==v.advice){state='Conflicting approvals';conflict=true}
    else{fix=v;state='Matches the observed conditions'}
   }
  }
  log.push({key:h.key,state})
 }
 const ok=!!(t.topic&&t.field&&t.value&&t.condition&&guideHit&&fix&&!conflict)
 return {ok,guide:guideHit?.guide||'',advice:ok?fix.advice:'',ref:ok?fix.source:null,
  reason:conflict?'Conflicting approved guidance':!guideHit?'No matching guide':ok?'Same setting and operating condition':near?'Different operating condition':'No applicable approved fix',
  near:near?.condition||'',log}
}
// A token here is one maximal Unicode word/number run or one punctuation
// or symbol code point. No paid API, approximate price, or model tokenizer.
function count(text){return (String(text).match(/[\p{L}\p{N}]+|[^\p{L}\p{N}\s]/gu)||[]).length}
return {episodes,tickets,ticket,visible,guide,learned,entry,builtins,approval,query,localSearch,check,count}
})
