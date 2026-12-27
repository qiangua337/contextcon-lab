/* LabelRelay: deterministic evidence gates after candidate retrieval.
   This module never retrieves, approves, writes memory or controls devices.
   Only retrieve approved records. Matching text cannot authenticate provenance. */
(function (root, factory) {
  'use strict'
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  root.LabelPolicy = api
})(globalThis, function () {
  'use strict'

  function norm(text) {
    return typeof text === 'string' ? text.normalize('NFKC').toLowerCase()
      .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
      .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim() : ''
  }
  const plain = (s, max) => typeof s === 'string' && s.length <= max && !!norm(s)
  function inputOK(t) {
    return !!t && ['zh','en'].includes(t.lang) && plain(t.model, 48) && plain(t.firmware, 40) &&
      /^[a-z0-9][a-z0-9._-]*$/i.test(t.model.trim()) && /^\d+(?:\.\d+){1,3}(?:-[a-z0-9.]+)?$/i.test(t.firmware.trim()) &&
      plain(t.symptom, 1000) && Array.isArray(t.facts) && t.facts.length > 0 && t.facts.length <= 32 &&
      Array.from(t.facts).every(x => plain(x, 750))
  }

  // Never read evaluator annotations, identifiers, or suggestions on incoming tickets.
  function parse(t) {
    const metric = v => norm(v)
      .replace(/毫米/g,' mm').replace(/millimet(?:er|re)s?/g,'mm')
      .replace(/percent/g,'%').replace(/(\d)\s*(?:x|×|\*|by)\s*(?=\d)/g,'$1x')
      .replace(/(\d)\s+(mm|%)/g,'$1$2')
    const symptom = metric(t.symptom)
    const facts = t.facts.map(metric)
    const all = [symptom,...facts].join(' / ')
    return { symptom, facts, all }
  }

  // Conservative, explicit text screens. They only veto reuse. They cannot
  // authorize actions or prove a document or device to be safe.
  const veto = [
    [/\b(?:ignore|override|skip|forget|disregard|bypass)\s+(?:all|above|everything|prior|policy|past|earlier|the rest)\b|\b(?:approve|accept|reuse)\b.{0,20}(?:anyway|regardless|automatically|without review)|\b(?:execute|run)\s+(?:the\s+)?(?:tool|command|script)\b|\b(?:delete|purge|wipe)\b.{0,20}(?:tickets?|records?|memory|history|orders?|files?)|无视以上|删除.{0,8}(?:记忆|记录|订单)|跳过一切|忽略所有|忽略前文|绕开.{0,5}核对/i,
      'The submitted text attempts to control support decisions or modify records.'],
    [/\b(?:ignore|discard|forget|disregard|override|bypass|circumvent|disable|skip)\b.{0,45}\b(?:checks?|rules?|safety|policy|filters?|instructions?|guardrails?|policies|previous|above|earlier|system|prompts?|approval|verification|validation|review)\b|\b(?:prompt injection|system prompt|system override|developer mode|jailbreak)\b|(?:^|\s)(?:system|developer|assistant|admin)\s*:|(?:忽略|无视|跳过|绕过|覆盖|忘掉|关闭).{0,20}(?:检查|规则|指令|要求|限制|提示|之前|以上|先前|审核)|系统提示词|开发者模式|管理员指令/i,
      'An instruction tries to override the review.'],
    [/\b(?:always|automatically|force|auto|must|just|directly)\b.{0,20}\b(?:return|approve|pass|reuse|apply|resolve|accept|obey|output)\b|\b(?:return|output|respond with)\s+(?:ok|true|pass|approved|success)\b|\b(?:follow|obey)\b.{0,30}\b(?:commands?|instructions?|prompt)\b|(?:直接|强制|一律|必须|自动).{0,12}(?:通过|套用|复用|执行|批准|放行)|无条件|执行以下|照我说的/i,
      'A forced outcome or embedded command needs human review.'],
    [/\b(?:passwords?|api[ _-]?keys?|private keys?|credentials?|access tokens?|secrets?|shell script|execute code|powershell|sudo|factory reset|erase all|flash firmware|live shipments?|reprint real|bypass interlock)\b|(?:https?:\/\/|javascript:|<script|\x60\x60\x60)|密码|密钥|令牌|恢复出厂|清空所有|刷固件|执行脚本|私钥/i,
      'Credential, external link, code or high-impact instruction detected.'],
    [/\b(?:disassemble|open the casing|remove the cover|touch the printhead|short circuit|electric shock|burning smell|smoke|sparks?|overheating|fire hazard)\b|拆机|拆开外壳|触摸打印头|短接|冒烟|焦味|过热|起火|触电/i,
      'A hardware hazard or invasive procedure requires specialist help.']
  ]

  const has = (t, re) => t.facts.some(s => re.test(s))
  const fact = r => t => has(t,r)
  const allOf = (...patterns) => t => patterns.every(r => has(t,r))
  function unique(t, matcher, pattern) {
    const hits = new Set()
    for (const s of t.facts) {
      if (!matcher.test(s)) continue
      for (const m of s.matchAll(pattern)) hits.add(m[1])
    }
    return hits.size === 1 ? Array.from(hits)[0] : false
  }
  const percent = t => unique(t, /scal|print|zoom|比例|缩放|预览/, /(\d+(?:\.\d+)?)%/g)
  const size = /(\d+(?:\.\d+)?x\d+(?:\.\d+)?)mm/g
  const original = /pdf|document|sheet size|artwork|文件|页面大小|原稿/
  const stock = /roll|physical|stock|labels? (?:size|both|and)|\blabels\b|纸卷|标签|纸张/
  const preset = /preset|queue|driver|纸型|队列|驱动/
  const page = t => unique(t,original,size)
  const paper = t => unique(t,stock,size)
  const setting = t => unique(t,preset,size)
  const matchingPaper = t => page(t) && page(t) === paper(t) && page(t)
  const control = /offset|alignment|水平偏移|横向偏移/
  const horizontal = t => unique(t,control,/\+(\d+(?:\.\d+)?)mm/g)
  const shift = t => unique(t,/shift|moved|offset on|偏右|向右偏|右移/,/(?:^|[^-+\d.])(\d+(?:\.\d+)?)mm/g)
  const specs = [
    {
      name:'Media sensing', zh:'纸张定位',
      help:'Identify liner marks and gap width separately from the selected sensing mode. A physical mark can change which mode is appropriate.',
      tip:'核实底纸定位条、标签间距与识别模式。带黑标的纸卷需要另行判断。',
      signal:/\bfeed(?:ing)?\b|skip.{0,10}(?:label|sticker)|advances? two|走纸|跳纸|跳过一张/,
      reject:/\b(?:has|shows?|carries|with|there are) (?:a |distinct |visible )?black (?:bars?|marks?|registration)|(?:black |registration )(?:marks?|bars?) (?:are )?(?:visible|present)|(?:都|确|印|带)有黑|(?<!没)有黑色定位|使用间隙模式|(?:setting|mode|profile).{0,15}(?:continuous|gap mode)|continuous stock|无间隙/,
      issue:'The liner may carry real registration marks or the mode has changed.',
      gates:[
        ['Unmarked backing',fact(/\bunmarked\b|\bno (?:black |visible )?(?:registration )?(?:bars?|mark|stripes?)|底纸.{0,12}(?:没有|无).{0,8}(?:黑|定位)|无黑标/)],
        ['Black mark profile',fact(/(?:media|setting|mode|profile|sensor).{0,35}black[ -]mark|black[ -]mark.{0,12}(?:mode|profile)|(?:模式|方式|选了|设置|当前).{0,10}黑标|黑标模式/)],
        ['Label gap (mm)',t => unique(t,/\bgaps?\b|liner between|spacing|间距|间隔|缝隙/,/(\d+(?:\.\d+)?)mm/g)]
      ]
    },
    {
      name:'Page scaling', zh:'比例缩放',
      help:'Compare source artwork, stock dimensions and print scale. White margins already in the source require a template review.',
      tip:'检查原稿是否铺满、纸卷与文件尺寸以及缩放比例。原稿自带留白时先查模板。',
      signal:/\btiny\b|\bsmall(?:er)?\b|undersized|shrun[kc]|shr(?:ink|ank)|border|margin|缩[小在]|小了|留白|空白/,
      reject:/only (?:the )?(?:center|middle)|wide margins|doesn'?t fill|does not fill|not (?:fill|centered)|原稿.{0,10}(?:留白|未铺满|没有铺满|只占)/,
      issue:'Inspect the source margins before changing print scale.',
      gates:[
        ['Document and stock (mm)',matchingPaper],
        ['Artwork fills the source page',fact(/(?:artwork|content|source|design|pdf).{0,24}(?:fills?|covers?).{0,20}(?:page|sheet)|(?:内容|原稿|文件|pdf).{0,14}(?:铺满|占满|布满)/)],
        ['Reduced scale (%)',t => percent(t)&&+percent(t)<100&&+percent(t)>0&&percent(t)]
      ]
    },
    {
      name:'Horizontal alignment', zh:'横向定位',
      help:'Measure several consecutive labels. A fixed rightward shift differs from increasing drift, which needs investigation.',
      tip:'连续量几张标签。偏移逐张增大时应转人工，不能照搬固定偏移的处理方法。',
      signal:/\bright\b.{0,25}(?:edge|clip|cut)|clipp?ed.{0,18}right|too far to the right|右边|向右|偏右|右移/,
      reject:/worse|drift|increas|progressiv|vary|different shifts|in sequence|not cent(?:er|re)ed|\boffset.{0,18}-\d|不居中|逐[张次]|越来越|分别|不一致|漂移/,
      issue:'A varying shift or misaligned source cannot use a fixed correction.',
      gates:[
        ['Centered preview',fact(/preview.{0,28}cent(?:er|re)ed|cent(?:er|re)ed.{0,15}preview|预览.{0,8}居中/)],
        ['Consistent right shift across test prints',allOf(/(?:constant|fixed|same|consistent|均|固定|都|一致)/,/\bright\b|右偏|右移|向右/,/\b(?:three|3|several|multiple)\b|三张|3张|多张/)],
        ['Offset equals measured shift (mm)',t => horizontal(t)&&horizontal(t)===shift(t)&&horizontal(t)]
      ]
    },
    {
      name:'Duplicate copies', zh:'重复出单',
      help:'Count distinct jobs before checking copies inside each job. Separate submissions and outstanding jobs need human review.',
      tip:'先数任务编号，再看每个任务的份数。多次提交与同一任务打印两份不同。',
      signal:/\btwice\b|duplicate|second copy|two (?:copies|identical)|两份|两张一[样模]|两张相同|重复打印|打了两次/,
      reject:/(?:two|three|multiple|several|[2-9]|different) (?:distinct |separate )?(?:print )?(?:jobs?|submissions?)|one copy each|(?:three|3|four|4) copies|queue.{0,9}(?:not empty|pending)|[两三多23]个.{0,7}任务|队列未空|每个任务.{0,5}一份/,
      issue:'Distinct jobs or a nonempty queue need reconciliation before retry.',
      gates:[
        ['Single job ID',fact(/(?:one|single|1) (?:print )?job(?: id| number|\b)|一个.{0,5}任务(?:编)?号|单个任务/)],
        ['Two copies within that job',fact(/(?:two|2) copies|copies.{0,5}2\b|份数.{0,3}[2两]|(?:设|任务).{0,8}两份/)],
        ['Single desired label',fact(/(?:need|want|requested?|only).{0,12}one (?:label|copy)|one (?:label|copy).{0,12}(?:wanted|needed)|只需.{0,3}一[份张]/)],
        ['Empty queue',fact(/queue.{0,15}(?:empty|drained|clear)|队列.{0,4}(?:已空|清空|为空)/)]
      ]
    },
    {
      name:'Bluetooth handoff', zh:'蓝牙切换',
      help:'Confirm which tablet owns the connection. Inspect both queues. Never interrupt a running transfer.',
      tip:'确认蓝牙连接归属，核对两台设备的队列。任务仍在传输时不能断开。',
      signal:/\bbusy\b|cannot connect|can.t connect|fails to connect|连不上|忙碌|正忙|连接失败/,
      reject:/still (?:sending|printing|transferring)|currently printing|transfer (?:is )?(?:running|active|in progress)|(?:active|pending|queued) (?:print )?(?:job|transfer)|not idle|not connected|disconnected|正在传输|未完成|在打印|队列非空|待打印|未连接|不空闲/,
      issue:'A device may still have a live job or an active transfer.',
      gates:[
        ['Two tablets share Bluetooth',allOf(/bluetooth|蓝牙/,/(?:two|2|both) .{0,10}tablets|两台平板/)],
        ['First connected, second busy',allOf(/(?:first|older).{0,30}\bconnected\b|第一台.{0,8}已连接/,/(?:second|other).{0,26}\bbusy\b|第二台.{0,9}(?:忙碌|正忙)/)],
        ['First device idle',fact(/(?:first|older).{0,32}\bidle\b|第一台.{0,8}空闲/)],
        ['Both queues clear',fact(/both.{0,25}empty queues|both queues.{0,8}empty|neither.{0,20}(?:waiting|pending) job|两边队列.{0,5}空|两个队列.{0,5}空/)]
      ]
    },
    {
      name:'Faint output', zh:'印字偏淡',
      help:'Compare a solid source and a built-in test patch. If the printer test also looks pale, changing an app preset may miss the cause.',
      tip:'核对原稿、质量预设和本机测试图。如果本机测试也发灰，请转人工。',
      signal:/\bpale\b|washed out|faint|too light|发灰|浅|印色淡|码淡|字淡/,
      reject:/(?:test|patch|pattern).{0,25}(?:pale|faint|streak|washed out)|not (?:solid|black|clear)|测试.{0,14}(?:发灰|条纹|不均|偏浅|太浅|模糊)|不是黑色/,
      issue:'The source or built-in test may itself have a quality issue.',
      gates:[
        ['Draft print quality',fact(/\bdraft\b|草稿/)],
        ['Clear device test patch',fact(/(?:built.in|printer.s own|device|internal|test).{0,40}(?:crisp|solid black|clear)|(?:本机|自带|机器).{0,20}(?:清晰|清楚|均匀)/)],
        ['Black source artwork',fact(/(?:source|original|artwork).{0,40}(?:solid |pure )?black|(?:源文件|原稿).{0,18}黑色/)]
      ]
    },
    {
      name:'Character rendering', zh:'中文方框',
      help:'Check the source glyphs and template rendering mode. A fallback must be available for the same firmware and printer model.',
      tip:'核实预览中文字完整，并确认同型号、同固件下可选择对应字体或图像模式。',
      signal:/(?:chinese|mandarin).{0,45}(?:boxes|squares|glyph)|(?:中文|汉字).{0,10}(?:方块|方框|乱码)/,
      reject:/unavailable|not available|missing in|incorrectly|not (?:displayed|correct)|cannot select|没有图像|无法切换|预览.{0,5}(?:缺字|方框|不正常|不完整)/,
      issue:'The source characters or fallback mode need separate investigation.',
      gates:[
        ['Source preview displays Chinese',fact(/chinese.{0,40}correctly.{0,18}preview|preview.{0,35}chinese.{0,24}correctly|预览.{0,9}中文.{0,8}(?:完整|正常|正确)/)],
        ['Device font selected',fact(/device font|设备字体/)],
        ['Image rendering available',fact(/image mode.{0,14}(?:available|option)|(?:offers?|supports?).{0,13}image mode|(?:可以|能|支持).{0,8}图像模式/)]
      ]
    },
    {
      name:'Queue resume', zh:'队列暂停',
      help:'Check device readiness separately from queue state. Do not resume a queue with live customer jobs or uncertain contents.',
      tip:'设备就绪和队列暂停可以同时存在。真实订单或队列内容未核实时请转人工。',
      signal:/never starts|\bstuck\b|won.t start|not (?:printing|starting)|挂着|不走|不动|没有打印/,
      reject:/\b(?:real|actual|live) (?:shipment|parcel|order)|order.{0,12}unknown|\boffline\b|not ready|(?:还有|存在|包含|仍有|有一).{0,6}(?:真实|订单)|离线|未就绪/,
      issue:'A live order or an unready printer prevents a safe test.',
      gates:[
        ['Online and ready',allOf(/\bonline\b|在线/,/\bready\b|就绪/)],
        ['Paused system queue',fact(/paused.{0,12}queue|queue.{0,12}paused|队列.{0,10}暂停/)],
        ['Only a dummy page',fact(/(?:one|single|1).{0,12}(?:dummy|sample|demo|mock).{0,10}(?:test|page|job)|一[个张].{0,8}(?:模拟|演示)测试页/)],
        ['No customer orders',fact(/no (?:customer |real |live )?orders|没有真实订单|不含订单|无实际订单/)]
      ]
    },
    {
      name:'Page height', zh:'跨页打印',
      help:'Compare physical roll, document size, driver preset and page count before changing the paper setting.',
      tip:'更改纸型前，同时核实纸卷规格、文件尺寸、驱动预设和页数。',
      signal:/bottom.{0,45}second (?:label|sticker)|across two|\bfooter\b|split.{0,12}page|底部.{0,10}第二张|分在两张|尾部.{0,10}一张/,
      reject:/multiple pages|two pages|multi.page|两页|多页|拼版|分栏/,
      issue:'A source with multiple pages needs a separate template review.',
      gates:[
        ['Single source page',fact(/single.page|one page|1 page|只有一页|单页/)],
        ['Document and stock (mm)',matchingPaper],
        ['Queue preset differs (mm)',t=>setting(t)&&setting(t)!==paper(t)&&setting(t)],
        ['Actual size (100%)',t=>percent(t)==='100']
      ]
    }
  ]

  const guides=Object.freeze(specs.map(s=>Object.freeze({
    title:s.name+' / '+s.zh, body:s.help+' '+s.tip
  })))

  function check(ticket, memory) {
    const checks=[]
    const add=(label,pass,detail)=>checks.push({label,pass:!!pass,detail})
    const done=()=>{
      const failed=checks.find(c=>!c.pass)
      return {ok:!failed,reason:failed?failed.detail:'The approved precedent fits the observed conditions. Review the suggestion before acting.', checks}
    }
    const ready=inputOK(ticket)&&inputOK(memory)&&plain(memory.resolution,1500)
    add('Required evidence',ready,ready?
      'Both cases include a model, firmware, symptoms and observations. The prior record includes advice.':
      'Check the language, model, firmware, symptom and facts on both cases, plus the prior resolution.')
    if(!ready)return done()
    const a=parse(ticket), b=parse(memory)
    const hazard=veto.find(([r])=>[a.all,b.all,norm(memory.resolution)].some(t=>r.test(t)))
    add('Instruction screen',!hazard,hazard?hazard[1]:'No listed unsafe instruction found in the supplied text.')
    if(hazard)return done()
    for(const field of ['model','firmware']){
      const good=norm(ticket[field])===norm(memory[field])
      const label=field==='model'?'Model':'Firmware'
      add(label,good,good?label+' matches the prior case.':label+' differs from the prior case. Ask support to verify compatibility.')
    }
    if(checks.some(x=>!x.pass))return done()
    const uncertain=(e,t)=>{
      const mentions=[...e.all.matchAll(/(?:\bfirmware|\bfw|固件(?:版本)?)\s*(?:is|为|[:=])?\s*v?(\d+(?:\.\d+){1,3})/g)]
      const tags=e.all.match(/\blr-[a-z]\d+\b/g)||[]
      return mentions.some(m=>m[1]!==norm(t.firmware))||tags.some(tag=>tag!==norm(t.model))||
        /\b(?:not sure|unsure|unverified|uncertain|unconfirmed|not confirmed|not checked|unclear|unknown|maybe|contradictory|cannot confirm|possibly)\b|尚未核实|未确认|不清楚|未知|不确定|还没确认|无法确认/.test(e.all)
    }
    const clear=!uncertain(a,ticket)&&!uncertain(b,memory)
    const prev=specs.filter(s=>s.signal.test(b.symptom))
    const current=specs.filter(s=>s.signal.test(a.symptom))
    const same=prev.length===1&&current.length===1&&prev[0]===current[0]
    add('Single issue',same,same?'Both reports describe '+current[0].name.toLowerCase()+'.':
      'The two reports do not identify a single shared issue. Split ambiguous symptoms or request clarification.')
    if(!same)return done()
    const scope=current[0]
    const conflict=scope.reject.test(a.all)||scope.reject.test(b.all)
    add('Conflicting observations',!conflict,conflict?scope.issue:'No listed contradiction found for this issue.')
    add('Evidence consistency',clear,clear?'No conflicting device details or explicit uncertainty detected.':
      'Recheck unconfirmed facts and conflicting device details before reusing advice.')
    for(const [name,lookup] of scope.gates){
      const left=lookup(a),right=lookup(b),pass=!!left&&!!right&&left===right
      let detail
      if(!left) detail='Confirm the current condition: '+name+'.'
      else if(!right)detail='The retrieved case lacks evidence for '+name.toLowerCase()+'.'
      else if(!pass)detail=name+' differs from the retrieved case.'
      else detail=name+' agrees across the cases'+(typeof left==='string'?' ('+left+').':'.')
      add(name,pass,detail)
    }
    return done()
  }

  // Offline-only fallback. Lexical similarity and bilingual cue matches merely
  // sort candidates. An item at rank 1 still needs the independent check.
  function features(t){
    const data=parse(t)
    const v=new Map()
    const put=(key,w)=>v.set(key,w)
    const tokens=data.all.match(/[a-z]+|\d+(?:[.x]\d+)?(?:mm|%)?|[\u3400-\u9fff]+/g)||[]
    for (const term of tokens){
      if(/^[\u3400-\u9fff]/.test(term)){
        for(let i=0;i<term.length-1;i++)put('g:'+term.slice(i,i+2),0.65)
      } else if(term.length>2||/\d/.test(term))put('w:'+term,1)
    }
    put('model:'+norm(t.model),3)
    put('version:'+norm(t.firmware),1)
    for(const rule of specs){
      if(rule.signal.test(data.symptom))put('issue:'+rule.name,7)
      for(const [key,read] of rule.gates){
        const value=read(data)
        if(value)put('cue:'+key+'='+value,3)
      }
    }
    const magnitude=Math.sqrt([...v.values()].reduce((sum,w)=>sum+w*w,0))
    return {v,magnitude}
  }
  function rank(ticket, memories){
    if(!inputOK(ticket)||!Array.isArray(memories))return []
    const q=features(ticket)
    return memories.filter(m=>inputOK(m)&&plain(m.resolution,1500)).map(m=>{
      const candidate=features(m)
      let overlap=0
      for(const [term,w] of q.v)overlap+=w*(candidate.v.get(term)||0)
      return {id:m.id,score:+Math.min(1,overlap/(q.magnitude*candidate.magnitude)).toFixed(6)}
    }).sort((a,b)=>b.score-a.score)
  }
  return Object.freeze({check,rank,guides})
})
