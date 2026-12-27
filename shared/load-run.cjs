const fs=require('node:fs')
const folder=process.argv[2]
for(const f of fs.readdirSync(folder).filter(x=>x.endsWith('.json'))){
 const data=JSON.parse(fs.readFileSync(folder+'/'+f,'utf8'))
 const slug=f.slice(0,-5)
 if(data.mode!=='meko'||data.project!==slug||!data.events?.length||!fs.existsSync(slug+'/study.cjs'))continue
 fs.writeFileSync(slug+'/study.js','window.STUDY='+JSON.stringify(data)+';\n')
 console.log(slug,data.events.length)
}