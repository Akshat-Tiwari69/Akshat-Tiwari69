// Akshat's studio. Node 22+, no runtime packages. Run from the repository root.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const query = `query { user(login:"Akshat-Tiwari69"){
  login followers{totalCount}
  repositories(first:50,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){
    nodes{name isPrivate stargazerCount languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}
    }
  }
}}`
const source = process.argv[2] ? readFileSync(process.argv[2],'utf8') :
  execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8',maxBuffer:8e6})
const {data,errors} = JSON.parse(source.replace(/^\uFEFF/,''))
if(errors || !data?.user) throw Error('Cannot load GitHub activity')
const {login}=data.user
const repos=data.user.repositories.nodes.filter(r=>r.isPrivate===false && /^[A-Za-z0-9_.-]+$/.test(r.name))
if(!repos.length || login!=='Akshat-Tiwari69') throw Error('Incomplete GitHub data')
const langSize={}
for(const repo of repos) for(const {size,node} of repo.languages.edges)
  langSize[node.name]=(langSize[node.name]||0)+size
const langs=Object.keys(langSize).sort((a,b)=>langSize[b]-langSize[a]).slice(0,10)
const search='is:pr is:merged is:public author:Akshat-Tiwari69 -user:Akshat-Tiwari69 sort:updated-desc'
const prQuery=`query($endCursor:String){search(query:"${search}",type:ISSUE,first:100,after:$endCursor){
  issueCount pageInfo{hasNextPage endCursor}
  nodes{... on PullRequest{number url mergedAt repository{nameWithOwner isPrivate isFork licenseInfo{spdxId}}}}
}}`
const pages=JSON.parse((process.argv[3]?readFileSync(process.argv[3],'utf8'):
 execFileSync('gh',['api','graphql','--paginate','-f','query='+prQuery,'--slurp'],{encoding:'utf8',maxBuffer:5e6})).replace(/^\uFEFF/,''))
if(pages.some(p=>p.errors)) throw Error('Incomplete PR search')
const all=pages.flatMap(p=>p.data.search.nodes)
if(all.length!==pages[0].data.search.issueCount || new Set(all.map(p=>p.url)).size!==all.length)
  throw Error('PR results incomplete. Check pagination or split the date range before updating.')
// Conservative inclusion rule. Unlicensed, unidentified and private repos never reach the log.
const license=/^(?:MIT|Apache-2\.0|BSD-[23]-Clause|ISC|MPL-2\.0|Unlicense|0BSD|BSL-1\.0|Zlib|EPL-2\.0|EUPL-1\.2|Artistic-2\.0|(?:A?GPL|LGPL)-[23]\.\d(?:-only|-or-later)?)$/
const prs=all.filter(p=>{
 const r=p.repository, name=r?.nameWithOwner
 return r?.isPrivate===false && name?.split('/').at(-1)?.toLowerCase()!=='agent-sweep' && !r.isFork && license.test(r.licenseInfo?.spdxId) &&
  /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(name) && name.split('/')[0].toLowerCase()!==login.toLowerCase() &&
  Number.isSafeInteger(p.number) && p.mergedAt && p.url==='https://github.com/'+name+'/pull/'+p.number
}).sort((a,b)=>b.mergedAt.localeCompare(a.mergedAt))
if(!prs.length) throw Error('No eligible PRs. Existing artwork retained.')
const counts=new Map()
for(const p of prs)counts.set(p.repository.nameWithOwner,1+(counts.get(p.repository.nameWithOwner)||0))
const date=new Date().toISOString().slice(0,10)
const weather=process.env.STUDIO_WEATHER || 'clear'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ink='#100f24',cream='#ffe7b4',mint='#75f5ca',lav='#b4a0ff',gold='#ffb264',aqua='#67cdeb'
let markup='', seed=213
const rnd=n=>{seed=(seed*16807)%2147483647;return Math.floor(seed*n/2147483647)}
const add=s=>{markup+=s+'\n'}
const box=(x,y,w,h,c,a=1)=>add(`<path fill="${c}"${a<1?' opacity="'+a+'"':''} d="M${x} ${y}h${w}v${h}h-${w}Z"/>`)
const path=(d,c)=>add(`<path fill="${c}" d="${d}"/>`)
const line=(d,c,w=1)=>add(`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`)
const txt=(x,y,t,s=6,c=cream,extra='')=>add(`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${extra}>${esc(t)}</text>`)
const group=(cls='')=>add(`<g class="${cls}">`)
const end=()=>add('</g>')
function gradient(id,colors,radial=false){
 const tag=radial?'radialGradient':'linearGradient'
 add(`<${tag} id="${id}" ${radial?'':'x2="0%" y2="100%"'}>`+colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}" stop-opacity="${radial?1-i/(colors.length-1):1}"/>`).join('')+`</${tag}>`)
}
const glow=(x,y,w,h,id,a)=>add(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${id})" opacity="${a}"/>`)
function save(name,height,title,desc,w=480) {
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w*3}" height="${height*3}" shape-rendering="crispEdges" font-family="Consolas, 'Liberation Mono', monospace">
<title>${esc(title)}</title><desc>${esc(desc)}</desc>
${markup}</svg>\n`
 mkdirSync('studio',{recursive:true})
 writeFileSync('studio/'+name+'.svg',svg)
 markup=''
}
// Five by seven lettering for the illuminated wall sign.
const glyph={A:[14,17,17,31,17,17,17],K:[17,18,20,24,20,18,17],S:[15,16,16,14,1,1,30],H:[17,17,17,31,17,17,17],T:[31,4,4,4,4,4,4],I:[31,4,4,4,4,4,31],W:[17,17,17,21,21,21,10],R:[30,17,17,30,20,18,17]}
function sign(x,y,c){
 let d=''
 for(const ch of 'AKSHAT TIWARI'){
   if(ch===' '){x+=8;continue}
   glyph[ch].forEach((row,i)=>{for(let j=0;j<5;j++) if(row&(16>>j)) d+=`M${x+j*2} ${y+i*2}h2v2h-2Z`})
   x+=12
 }
 path(d,c)
}
function sparkle(x,y,c){box(x-2,y,5,1,c);box(x,y-2,1,5,c)}
function shelf(x,y,w){
 box(x-1,y-1,w+2,8,ink);box(x,y,w,2,'#f4a165');box(x,y+2,w,3,'#915057');box(x,y+4,w,1,'#623748')
 for(const a of [x+6,x+w-10]){box(a,y+6,4,6,ink);box(a+1,y+6,2,4,'#a45c4a')}
}
function plant(x,y,n=1){
 add(`<g transform="translate(${x} ${y}) scale(${n})">`)
 box(-7,-12,14,12,ink);box(-9,-13,18,5,ink);box(-6,-8,12,7,'#b45a46');box(-6,-8,4,7,'#f99760');box(-8,-12,16,3,gold)
 for(let i=0;i<8;i++){
   let dx=(i%2?1:-1)*(2+rnd(10)),dy=-14-rnd(16)
   line(`M0 -12 V${dy+4} H${dx}`,'#284759',2)
   box(dx-3,dy,7,5,'#1d615e');box(dx-2,dy-2,5,5,i%3?'#38ae83':'#257f78');box(dx-2,dy-2,3,2,'#8bdd8a')
 }
 end()
}
function cat(x,y){
 add(`<g transform="translate(${x} ${y})">`)
 box(-7,-1,66,3,'#1a1026')
 group('breath')
 path('M0 0v-7h3v-5h4v-4h6v-2h15v2h7v4h6v12Z',ink)
 path('M2 -1v-6h3v-5h4v-3h6v-2h13v2h5v4h6v10Z','#df6e42')
 path('M5 -6v-6h4v-3h6v-2h13v2h5v5h-5v3h-9v2Z',gold)
 box(14,-16,3,5,'#ca5735');box(20,-17,3,5,'#ca5735')
 path('M29 -2v-19h3v2h3v3h8v-3h3v-2h3v17h-3v3Z',ink)
 path('M31 -4v-14h2v2h2v2h9v-2h2v-2h1v14Z',gold)
 box(37,-14,2,4,'#d66438');box(41,-14,2,3,'#d66438')
 box(32,-8,5,1,ink);box(42,-8,4,1,ink);box(36,-6,7,4,cream);box(38,-6,3,1,ink)
 box(25,-4,8,3,cream);box(43,-4,8,3,cream)
 end()
 path('M-5 -9h4v4h18v4H-3v-3h-2Z','#f58b41');box(12,-5,6,4,cream);box(6,-5,2,4,'#b94335')
 end()
}
// The room
const pick=(name)=>repos.find(r=>r.name===name)?.name
const own=[pick('Trace'),pick('HireSense'),pick('samvidhan-rag')].filter(Boolean)
const featured=[...new Set(prs.map(p=>p.repository.nameWithOwner))].slice(0,5).map(n=>prs.find(p=>p.repository.nameWithOwner===n))
// Keep each command and its result in the same repository.
const screens=[]
for(let i=0;i<Math.max(own.length,featured.length);i++){
 const pr=featured[i]
 if(pr){
  const repo=pr.repository.nameWithOwner
  const day=pr.mergedAt.slice(5,10).replace('-','/')
  screens.push({
   folder:'~/oss/'+repo,
   cmd:['git fetch upstream','git log -1 --oneline','git status --short','git remote -v'][i%4],
   next:'gh pr view '+pr.number,
   status:'MERGED  #'+pr.number+'  '+day
  })
 }
 if(own[i]){
  const repo=repos.find(r=>r.name===own[i])
  const n=repo.stargazerCount
  screens.push({
   folder:'~/'+repo.name,
   cmd:['git push origin HEAD','git status --short','git log -1 --oneline'][i],
   next:['git log -1 --oneline','git push origin HEAD','git status --short'][i],
   status:'PUBLIC  /  '+n+' STAR'+(n===1?'':'S')
  })
 }
}
const period=screens.length*6
add(`<defs><clipPath id="sky"><path d="M14 24h112v103H14z"/></clipPath>
<style>
@keyframes blink{50%{opacity:.18}} @keyframes lift{to{transform:translate(3px,-10px);opacity:0}}
@keyframes breathe{50%{transform:translateY(-1px)}} @keyframes drift{to{transform:translateX(184px)}}
@keyframes rain{to{transform:translate(-4px,12px)}}
@keyframes type{0%,5%{transform:scaleX(1)}32%,100%{transform:scaleX(0)}}
@keyframes page{0%,${98/screens.length}%{opacity:1}${100/screens.length}%,100%{opacity:0}}
@media (prefers-reduced-motion:no-preference){
.star{animation:blink 3s steps(4) infinite}.led{animation:blink 1.2s steps(2) infinite}
.steam{animation:lift 2.4s steps(9) infinite}.breath{animation:breathe 3s steps(2) infinite}
.train{animation:drift 14s steps(184) infinite}.rain{animation:rain .6s steps(6) infinite}
.page{animation:page ${period}s linear infinite}
.typing{opacity:1;transform-origin:0 0;animation:type 6s steps(24) infinite}
}</style>`)
gradient('wall',['#161631','#302546','#47304b','#241c38'])
gradient('dusk',weather==='rain'?['#253265','#5d6998','#ab8aa7','#ffc895']:['#21265c','#7856ac','#f07c97','#ffb66e'])
gradient('plank',['#723c49','#45263e','#251a30'])
gradient('fire',['#ff953b','#ff9036'],true);gradient('cool',['#28dacc','#38a5cd'],true)
add('</defs>')
box(0,0,480,224,'url(#wall)')
for(let x=0;x<480;x+=12){box(x,0,1,184,ink,.25);box(x+1,0,1,184,'#a16995',.08)}
for(let i=0;i<130;i++)box(rnd(480),rnd(180),1+rnd(5),1,'#b17aa0',.09)
box(0,0,480,5,ink);box(0,5,480,2,'#61415a')
box(0,177,480,8,ink);box(0,177,480,2,'#996053')
box(0,185,480,39,'url(#plank)')
for(let y=187;y<224;y+=9){
 box(0,y,480,1,'#180f29');box(0,y+1,480,1,'#e28367',.23)
 for(let x=rnd(80);x<480;x+=95)box(x,y,1,10,ink,.6)
 for(let i=0;i<30;i++)box(rnd(470),y+2+rnd(6),3+rnd(17),1,'#ff997a',.11)
}
// Skyline, train and window
box(7,16,126,118,ink);box(9,18,122,114,'#744251');box(11,20,118,110,'#1e192e')
add('<g clip-path="url(#sky)">')
box(14,24,112,103,'url(#dusk)')
for(let i=0;i<40;i++) box(15+rnd(109),24+rnd(49),1,1,cream,.7)
group('star');for(const [x,y] of [[31,50],[52,30],[78,43],[115,52],[24,37]])sparkle(x,y,cream);end()
glow(96,44,22,22,'fire',.48)
path('M91 35h10v2h3v3h2v9h-2v3h-3v2H91v-2h-3v-3h-2v-9h2v-3h3Z',cream)
for(let i=0;i<22;i++)box(10+rnd(110),52+rnd(32),6+rnd(27),1+rnd(2),'#ffccad',.37)
for(let j=0;j<3;j++){
 for(let x=11;x<126;){
  const w=6+rnd(12),y=74+14*j-rnd(17),c=['#764675','#49335f','#252347'][j]
  box(x,y,w,130-y,c);box(x+1,y-3,w-4,3,c)
  if(rnd(3)===1){box(x+3,y-10,1,9,c);box(x+3,y-11,1,1,'#ff8491')}
  for(let a=x+2;a<x+w-1;a+=4)for(let b=y+3;b<121;b+=5)if(rnd(4)===1)box(a,b,2,2,rnd(2)?'#ffbd7e':'#ef8898')
  x+=w+1
 }
}
box(14,116,112,4,ink)
group('train')
for(let x=-54;x<12;x+=22){box(x,109,21,7,'#b6515c');box(x,109,21,1,'#ffc687');for(let a=2;a<20;a+=4)box(x+a,111,3,2,cream)}
end()
if(weather==='rain'){
 group('rain');for(let i=0;i<110;i++){let x=14+rnd(120),y=12+rnd(120);line(`M${x} ${y}l-1 3`,'#a5c1e8')};end()
}
end()
box(67,22,5,108,ink);box(67,22,1,108,'#b16565');box(12,66,116,4,ink);box(12,69,116,1,'#ef986e')
for(let i=0;i<3;i++){box(8,18+i*4,125,3,'#462841');box(8,18+i*4,125,1,'#a86562')}
shelf(4,129,132)
plant(28,129);plant(115,129,.8)
for(let i=0;i<5;i++){box(10+i*21,139,11,2,ink,.3)}
// Wall sign and draped lights
glow(240,31,130,46,'fire',.24)
box(154,13,172,37,ink);box(156,15,168,32,'#aa574c');box(157,16,166,29,'#ffbc71')
box(159,18,162,25,'#401f36');box(160,19,160,23,'#27172e')
sign(165,25,'#c65737');sign(165,23,'#ffda89')
for(const x of [161,317])for(const y of [20,39])box(x,y,2,2,'#f7a065')
for(let x=327;x<480;x++){
 let y=8+Math.floor(12*Math.abs(Math.sin((x-327)*Math.PI/76)))
 box(x,y,1,2,ink)
 if((x-327)%14===6){box(x-1,y+1,3,4,ink);glow(x,y+5,11,11,'fire',.68);box(x-1,y+4,3,4,gold);box(x,y+4,1,3,cream)}
}
// Books in descending order by bytes of code
shelf(354,81,116)
const colors=['#568dda','#ffca4b','#eb7350','#f39a59','#9e84e2','#fa8492','#5cc596','#4c82c4','#be9ee0','#73dbdc']
langs.forEach((l,i)=>{
 const h=19+rnd(14),x=359+i*8
 add('<g><title>'+esc(l)+'</title>');box(x-1,80-h,9,h+1,ink);box(x,81-h,7,h,colors[i])
 box(x+5,81-h,2,h,ink,.35);box(x,84-h,6,1,cream);box(x,77,6,1,ink,.5);box(x+2,87-h,2,5,cream,.74);end()
})
plant(454,81,1.15)
for(let j=0;j<2;j++)for(let i=0;i<5-j*2;i++){
 const x=462-j*8+(i%2?2:-1)
 box(x,88+i*5,2,6,'#26776c');box(x-2,88+i*5,5,4,'#55bb80')
}
shelf(368,142,102);cat(391,142)
group('breath');txt(443,123,'z',7,cream);txt(450,118,'Z',9,cream);end()
// Desk
box(113,189,252,6,ink,.55)
for(const x of [126,342]){box(x,156,13,36,ink);box(x+1,161,8,28,'#773c43');box(x+1,162,2,25,'#b46349')}
box(134,157,214,9,'#341d33');shelf(117,151,249)
glow(238,118,119,81,'cool',.2)
box(228,130,23,18,ink);box(230,137,17,9,'#4b4762');box(214,146,51,4,ink)
box(144,56,191,83,ink);box(146,58,187,78,'#5a526f');box(148,60,183,74,'#312d48');box(151,63,177,67,'#0a1526')
box(153,65,173,63,'#0d1e2d')
box(155,78,169,1,'#284054')
for(let i=0;i<3;i++)box(158+5*i,70,3,3,['#fc878e',gold,mint][i])
txt(178,74,'~/public',6,'#b3c9df')
txt(320,74,prs.length+' OSS MERGES',6.5,mint,'text-anchor="end" font-weight="bold"')
screens.forEach(({folder,cmd,next,status},i)=>{
 add(`<g class="page" opacity="${i?0:1}" style="animation-delay:${(i-screens.length)*6}s">`)
 const prompt=folder.length>34?folder.slice(0,21)+'…'+folder.slice(-12):folder
 txt(158,90,prompt,7.5,lav,'font-weight="bold"')
 txt(158,101,'$ '+cmd,7.8,cream)
 txt(158,112,'$ '+next,7.6,'#d3ecff')
 txt(158,123,status,7.6,mint,'font-weight="bold"')
 group('led');box(162+Math.ceil(status.length*4.65),117,4,7,mint);end()
 end()
})
add('<g transform="translate(322 0) scale(-1 1)"><g class="typing" opacity="0"><path d="M0 94h155v9H0Z" fill="#0d1e2d"/></g></g>')
group('led');box(319,132,6,2,mint);end()
box(199,148,82,3,ink);box(202,148,76,1,'#9385a7')
for(let x=205;x<278;x+=5)box(x,148,1,2,ink)
box(287,148,10,3,ink);box(289,147,6,2,'#9385a7')
// Lamp, mug and tower
line('M128 149v-38h-5V97h13V86','#181428',5);line('M127 148v-37h-5V96h13v-9','#b96246',2)
glow(135,98,37,44,'fire',.55)
path('M125 96v-6h3v-5h4v-3h7v3h4v5h3v6Z',ink)
box(127,91,17,5,'#e76836');box(130,87,11,5,gold);box(129,96,14,2,cream)
box(120,147,17,4,ink);box(121,147,15,1,gold)
box(348,137,8,9,cream);box(348,139,6,5,ink);box(335,134,15,17,ink);box(336,135,13,14,'#cb7857');box(336,135,9,14,cream);box(338,136,9,2,'#722c2e')
group('steam');line('M339 132v-4h2v-5m5 8v-6h-2v-4',cream);end()
box(302,166,33,26,ink);box(304,168,29,22,'#2a2842');box(308,172,21,2,'#110e20')
group('star');box(325,184,4,2,mint);end()
plant(55,190,2.18);plant(454,191,1.5)
box(151,202,179,12,'#24172e');box(145,204,191,8,'#24172e');box(152,204,177,8,'#874255');box(158,206,165,4,'#442441')
for(let i=0;i<16;i++)box(162+10*i,207,5,1,'#de8562')
save('room',224,'Akshat Tiwari • public Git terminal',`Illustrative commands and real open source merges. Books: ${langs.join(', ')}.`)

// The contribution calendar is fetched without credentials, as seen by visitors.
async function publicCalendar(){
 const response=await fetch('https://github.com/users/'+login+'/contributions',{
  headers:{'Accept-Language':'en-US'},signal:AbortSignal.timeout(20000)})
 if(!response.ok) throw Error('Public calendar unavailable: '+response.status)
 return response.text()
}
function parseCalendar(html){
 const totals=new Map()
 for(const m of html.matchAll(/<tool-tip\b[^>]*for="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[0-9,]+) contributions?/gi)){
  totals.set(m[1],m[2]==='No'?0:Number(m[2].replaceAll(',','')))
 }
 const result=[]
 for(const [cell] of html.matchAll(/<td\b[^>]+data-date="[^"]+"[^>]*>/g)){
  const iso=cell.match(/data-date="([0-9-]+)"/)?.[1]
  const id=cell.match(/\bid="([^"]+)"/)?.[1]
  const level=Number(cell.match(/data-level="([0-4])"/)?.[1])
  if(!iso || !totals.has(id) || !Number.isInteger(level))throw Error('Unexpected contribution cell')
  result.push({iso,level,n:totals.get(id)})
 }
 result.sort((a,b)=>a.iso.localeCompare(b.iso))
 if(result.length<365 || result.some((d,i)=>!Number.isFinite(d.n) ||
    (i>0 && Date.parse(d.iso)-Date.parse(result[i-1].iso)!==86400000)))
   throw Error('Incomplete calendar')
 return result.slice(-365)
}
const green='#45c75c',light='#f0f6fc',muted='#9da7b4',pale='#d5dbe3',panel='#161b22'
const pixelSet={...glyph,B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],J:[7,2,2,2,2,18,12],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],
 X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],'>':[16,8,4,2,4,8,16],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14]}
function pixel(x,y,label,scale=1,color=green){
 let d=''
 for(const ch of String(label)){
  if(ch!==' ')pixelSet[ch].forEach((row,j)=>{
    for(let i=0;i<5;i++)if(row&(16>>i))d+='M'+(x+i)+' '+(y+j)+'h1v1h-1Z'
  })
  x+=6
 }
 add('<g transform="scale('+scale+')">');path(d,color);end()
}
function label(x,y,s,k=1,c=green){
 add('<g transform="translate('+x+' '+y+')">');pixel(0,0,s,k,c);end()
}
function card(h,w=480){
 add(`<rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="7" shape-rendering="geometricPrecision" fill="${panel}" stroke="#29313c"/>`)
}
const sans=(x,y,s,size,c=light,weight=400)=>txt(x,y,s,size,c,`font-family="Segoe UI,Arial,Helvetica,sans-serif" font-weight="${weight}"`)
const mono=(x,y,s,size=7,c=muted)=>txt(x,y,s,size,c)
const stars=repos.reduce((acc,r)=>acc+r.stargazerCount,0)
const month=prs.filter(p=>p.mergedAt.slice(0,10)>=new Date(Date.parse(date)-29*86400000).toISOString().slice(0,10)).length
const profile=data.user
card(120)
label(19,17,'> ABOUT')
sans(19,52,'Akshat Tiwari',17,light,800)
sans(19,71,'I study computer science and AI at SRMIST. I use Python and Rust',9.3,pale)
sans(19,84,'to map roads from satellite images and search legal documents.',9.3,pale)
mono(19,103,profile.followers.totalCount+' followers  ·  '+repos.length+' public repos',7.2)
mono(192,103,'tiwaribabu.in ↗',7.6,green)
// Framed, five-by-five profile identicon.
box(395,25,69,69,light);box(396,26,67,67,panel);box(399,29,61,61,'#f1f1f1')
;[4,31,14,10,31].forEach((row,y)=>{for(let x=0;x<5;x++)if(row&(16>>x))
 box(404+x*10,34+y*10,10,10,'#d8da91')})
save('about',120,'Akshat Tiwari · About','Computer science and AI at SRMIST. Mapping, document search and data tools. Portfolio at tiwaribabu.in.')
card(49)
const statsLine=[[prs.length,'OSS MERGES'],[month,'LAST 30D'],[counts.size,'OSS REPOS'],[stars,'STARS']]
statsLine.forEach(([n,title],i)=>{
 const x=16+i*118
 label(x,8,n,2.2,light);label(x,32,title,1,muted)
})
const summary=prs.length+' OSS merges across '+counts.size+' repositories, '+month+' in the last 30 days. '+stars+' stars.'
save('merges',49,'Open source',summary)
label(0,6,'> PROJECTS',1.45)
for(let i=100;i<477;i+=6)box(i,11,3,.6,'#29313b')
save('projects',23,'Projects','Selected public projects')
// Project artwork uses a common grid and blue palette.
const blue='#418ac0',dim='#28587d',bright='#80c5f4'
const projectCards=[]
function languageIcon(x,y,language){
 const rust=language==='Rust'
 const grid=rust?[
  '...r.r.r...','.rrrrrrrrr.','.r.......r.','r.rrrrrr..r','.r.r...r.r.',
  'r..rrrr...r','.r.r..r..r.','r.rrr..rr.r','.r.......r.','.rrrrrrrrr.','...r.r.r...'
 ]:[
  '...bbbbb...','..b.bbbbb..','..bbbbbbb..','.bbbbbbbb.y','bbbbbbbbb.y',
  'bbbb...yyyy','b.byyyyyyyy','b.yyyyyyyy.','..yyyyyyy..','..yyyyy.y..','...yyyyy...'
 ]
 const palette={b:'#599fd5',y:'#ffda60',r:'#f7ae81'}
 grid.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(palette[ch])box(x+i,y+j,1,1,palette[ch])
 }))
}
function project(name,slug,lines,language,icon,title=name,width=236){
 const repo=repos.find(r=>r.name===name)
 if(!repo)return
 card(99,width)
 add('<rect x="9" y="21" width="56" height="56" rx="4" fill="#17334a" shape-rendering="geometricPrecision"/>')
 const draw=(x,y,w,h,c)=>box(11+x*3,23+y*3,w*3,h*3,c)
 icon(draw)
 sans(75,25,title,10,light,800)
 lines.forEach((s,i)=>sans(75,40+i*11,s,width===480?8.6:7.8,'#bac4ce'))
 path('M79 77h2v3h3v2h-2v3h-2v-2h-1v2h-2v-3h-2v-2h4Z',green)
 label(89,78,repo.stargazerCount,1,green)
 const langX=width-17-language.length*4.3
 languageIcon(langX-15,75,language);mono(langX,83,language,6.9)
 line('M'+(width-21)+' 15h6v6m0 -6l-7 7','#8996a7',1)
 save(slug,99,title,lines.join(' '),width)
 projectCards.push({name,slug,alt:title+' · '+lines.join(' ')+' '+language,width})
}
project('HireSense','hiresense',['AI recruiting platform with','résumé matching and live','video proctoring.'],'Python',b=>{
 b(2,3,12,12,dim);b(3,2,11,12,blue);b(4,3,9,10,'#17334a')
 b(5,5,3,3,bright);b(5,9,3,1,blue);b(9,5,3,1,blue);b(9,7,2,1,dim)
 b(5,11,5,1,blue);b(10,10,6,5,'#153149');b(10,12,2,1,bright);b(11,13,2,1,bright)
 for(let i=0;i<4;i++)b(12+i,14-i,1,1,bright)
 b(1,1,1,1,blue);b(15,4,1,1,blue)
})
project('Trace','trace',['Turns satellite images into','road maps and simulates','junction closures.'],'Python',b=>{
 for(let x=2;x<16;x+=4){b(x,1,1,15,dim);b(1,x,15,1,dim)}
 b(2,12,6,1,bright);b(7,7,1,6,bright);b(7,7,6,1,bright);b(12,3,1,5,bright)
 for(const [x,y] of [[2,12],[7,7],[12,3]]){b(x-1,y-1,3,3,blue);b(x,y,1,1,'#c1ebff')}
 b(10,13,5,1,blue);b(13,10,1,5,blue)
})
project('samvidhan-rag','samvidhan-rag',[
 'Ask a question about the Constitution of India in plain English.',
 'Search locally for the relevant rule, its exceptions and links to the official text.'
],'Rust',b=>{
 // Bound volume with a brass bookmark and a search lens.
 b(2,2,11,13,dim);b(3,1,10,12,blue);b(4,2,8,10,'#1e486e')
 b(3,13,10,2,bright);b(3,15,10,1,blue);b(4,1,1,12,bright)
 b(9,1,2,4,gold);b(6,6,5,1,bright);b(6,8,3,1,bright)
 b(10,8,4,6,'#133149');b(9,9,6,4,'#133149')
 b(10,8,4,1,'#bee8ff');b(9,9,1,4,'#bee8ff');b(14,9,1,4,'#bee8ff')
 b(10,13,4,1,'#bee8ff');b(11,10,2,1,blue)
 for(let i=0;i<3;i++)b(14+i,13+i,1,2,gold)
},'Samvidhan RAG',480)

// A one-year streak calculation, with the most recent 26 weeks in view.
function activity(days){
 let run=0,best=0,total=0,yesterday=0
 for(const d of days){
  yesterday=run
  run=d.n?run+1:0
  best=Math.max(best,run)
  total+=d.n
 }
 const current=run || (days.at(-1).iso===date?yesterday:0)
 card(144)
 label(19,19,'> ACTIVITY')
 const weekDay=new Date(days.at(-1).iso).getUTCDay()
 const last=days.slice(-(25*7+weekDay+1))
 const shades=['#212933','#0e4429','#006d32','#26a641','#39d353']
 last.forEach((d,i)=>box(19+Math.floor(i/7)*9,46+(i%7)*9,7.6,7.6,shades[d.level]))
 mono(19,127,'26 WEEKS',6.4)
 mono(167,127,'LESS',6.1)
 shades.forEach((color,i)=>box(187+8*i,121,6,6,color))
 mono(230,127,'MORE',6.1)
 const values=[['CURRENT STREAK',current+' days'],['BEST STREAK',best+' days'],['PAST 365 DAYS',total.toLocaleString('en-US')]]
 values.forEach(([title,value],i)=>{
  mono(294,46+i*35,title,6.5)
  sans(294,61+i*35,value,12,light,800)
 })
 save('activity',144,'GitHub activity',values.map(x=>x.join(' ')).join('. ')+'. Through '+days.at(-1).iso)
}
try{
 activity(parseCalendar(process.argv[4]?readFileSync(process.argv[4],'utf8'):await publicCalendar()))
}catch(err){
 if(process.argv[4] || !existsSync('studio/activity.svg'))throw err
 console.warn('::warning::Keeping previous public calendar. '+err.message)
}
const img=(name,alt,w='100%')=>`<img src="./studio/${name}.svg" width="${w}" alt="${esc(alt)}">`
const link=(href,image)=>`<a href="${href}">${image}</a>`
const tile=({name,slug,alt,width})=>link('https://github.com/'+login+'/'+name,img(slug,alt,width===480?'100%':'49%'))
const rows=[projectCards.filter(p=>p.width<480).map(tile).join(' '),
 ...projectCards.filter(p=>p.width===480).map(tile)].filter(Boolean)
const blocks=[
 img('room','Akshat Tiwari’s pixel studio with illustrative Git commands and real public OSS merges.'),
 link('https://tiwaribabu.in',img('about','Akshat Tiwari · Computer science and AI at SRMIST. I build mapping and document search tools. Visit my portfolio.')),
 img('merges',summary),
 ...(rows.length?[img('projects','Projects'),...rows]:[]),
 link('https://github.com/'+login+'?tab=overview',img('activity','GitHub contributions over 26 weeks, current and best streak, and annual total.'))
]
const start='<!-- studio:start -->',stop='<!-- studio:end -->'
const readme=readFileSync('README.md','utf8')
if(readme.split(start).length!==2 || readme.split(stop).length!==2 ||
   readme.indexOf(start)>readme.indexOf(stop)) throw Error('Missing or duplicate studio markers')
const sections=blocks.map(block=>'<p>'+block+'</p>')
writeFileSync('README.md',readme.slice(0,readme.indexOf(start))+[start,...sections,stop].join('\n\n')+readme.slice(readme.indexOf(stop)+stop.length))
console.log(summary)
