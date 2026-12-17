function paint(g,full=false){
const lines=g.note.split(/\n+/).flatMap(s=>s.trim().match(/.{1,24}/gu)||[])
const c=full?document.createElement('canvas'):$('canvas')
c.width=920;c.height=full?1500+42*Math.max(0,lines.length-4):620
const p=c.getContext('2d')
p.scale(2,2);p.fillStyle='#fff';p.fillRect(0,0,460,750)
function text(s,x,y,size=16,color='#142c52'){p.fillStyle=color;p.textAlign='center';p.font='bold '+size+'px Arial, Microsoft YaHei';p.fillText(s,x,y,410)}
if(full){
text('HumanBench    /    碳基大模型评测',230,45,17,'#235aff')
text(r.name+' · '+g.title,230,94,23)
text(g.score+' 分',230,158,48,'#235aff')
text('★'.repeat(g.stars)+'☆'.repeat(5-g.stars),230,190,22,'#ed9b0b')
text('总参数 '+g.total+'B    ·    激活 '+g.activated+'B',230,226)
text('世界常识 '+g.world+'/3     数学 '+g.math+'/2     加分 '+g.bonus+'/25',230,260,14)
p.translate(0,270)}
const point=(i,d)=>[230+Math.sin(i*Math.PI/3)*d,155-Math.cos(i*Math.PI/3)*d]
function polygon(v,stroke,fill){
p.beginPath();v.forEach((x,i)=>p.lineTo(...point(i,x*1.07)));p.closePath()
p.strokeStyle=stroke;p.stroke();p.fillStyle=fill;p.fill()}
for(let i=5;i;i--)polygon(Array(6).fill(20*i),'#ccdcf8','#f5f8ff')
g.values.forEach((v,i)=>{p.beginPath();p.moveTo(230,155);p.lineTo(...point(i,107));p.stroke()})
p.lineWidth=2.5;polygon(g.values,'#2761ff','#2561ff30')
g.values.forEach((v,i)=>{
p.beginPath();p.arc(...point(i,v*1.07),4,0,Math.PI*2);p.fillStyle='#235aff';p.fill()
let [x,y]=point(i,i%3?177:133)
text(dims[i],x,y-4,15);text(v,x,y+16,16,'#235aff')})
if(full){text('完成 '+g.completed+'/27   ·   用时 '+clock(g.elapsed)+'   ·   切页 '+r.switches+' 次',230,339,14)

lines.forEach((s,i)=>text(s,230,373+i*21,14))
text('仅供娱乐 · 本地版',230,c.height/2-286,12,'#6781a1')}
return c}
function download(){const a=document.createElement('a');a.href=paint(grade(),true).toDataURL();a.download='HumanBench.png';pop('报告长图','<p>长按或右键图片即可保存。</p><img alt=报告长图 style=width:100% src='+a.href+' >','<a class=primary style=display:flex;align-items:center;justify-content:center;border-radius:12px;text-decoration:none download=HumanBench.png href='+a.href+'>下载 PNG</a>')}
function verifyExample(){
const checks=[
 [23,'车费分摊','先从 150 里拿出多付的 30，剩下 120 平分。陈默付 60，林鹿付 90。两人合计 150，相差 30。'],
 [22,'酒店折扣','三晚原价 480 × 3 = 1440。整笔九折，省下 144，实付 1296。'],
 [18,'袜子配对','拿到 6 只时，颜色可能分成 3、1、1、1，只能配出一双。再拿 1 只，四种颜色无论哪一种都能添一双。'],
 [3,'果盘计数','红苹果 12 个，青苹果 5 个，合计 17 个。按红色筛选会漏掉青苹果，还会混入 3 个番茄。'],
 [11,'键盘采购','把 73 拆成 70 和 3。246 × 70 = 17220，246 × 3 = 738，合计 17958。'],
 [12,'工位排序','甲不能坐中间，还要留出一个更小的编号给乙，所以甲在右。丙不能在左，只能在中间。']
]
const item=checks.find(([i])=>r.answers[i]?.n&&!r.answers[i].ok)
return item?'<div style="text-align:left;max-width:600px;margin:0 auto 20px"><b>验算 · '+item[1]+'</b><br><small>'+item[2]+'</small></div>':''
}
function breakdown(g){
const rows=g.values.map((v,i)=>[dims[i],(100-v)/8])
rows.push(['世界常识',(3-g.world)*5],['数学',(2-g.math)*5])
const missing=rows.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])
return missing.length?'各项失分 · '+missing.map(([k,v])=>k+' '+v+' 分').join('、')+'。总分四舍五入。':'全部项目满分。'
}
function report(){
const g=grade()
screen(`<section class="result"><div class="tag">${r.done?'检测报告':'实时报告'}</div>
<h2 style="margin:16px auto 0;overflow-wrap:anywhere">${escapeHTML(r.name)} · ${g.title}</h2>
<strong>${g.score}</strong> / 100 <div style="color:#e7a116;font-size:22px">${'★'.repeat(g.stars)+'☆'.repeat(5-g.stars)}</div>
<p>总参数量 <b>${g.total}B</b>　激活参数 <b>${g.activated}B</b></p>
<small>世界常识 ${g.world}/3　数学 ${g.math}/2　实测得分 ${g.bonus}/25</small>
<div><canvas role="img" aria-label="${g.values.map((v,i)=>dims[i]+v+'分').join('，')}"></canvas></div>
<small>已答 ${g.completed}/27 · 用时 ${clock(g.elapsed)} · 切页 ${r.switches} 次 · 充电 ${r.charge} 格</small>
<p style="background:#f3f7ff;border-radius:16px;padding:18px;text-align:left;max-width:600px;margin:18px auto"><b>主管点评</b><span id="note" style="display:block;white-space:pre-line;line-height:1.85;margin:8px 0">${escapeHTML(g.note)}</span><small id="reviewStatus">${r.reviewVersion===4?"DeepSeek · 已生成":online&&r.done&&g.completed?(pendingReview===r?"DeepSeek 正在生成点评…":"<button onclick=requestReview()>生成 AI 点评</button>"):"本地点评"}</small></p>
${verifyExample()}<p><small>${breakdown(g)}</small></p>
<div class="row"><button class="primary" onclick="${r.done?'home()':'question()'}">${r.done?'返回首页':'继续答题'}</button><button class="soft" onclick="download()">保存长图</button>
${g.completed===27?`<button class="soft" onclick="join()">${r.published?'查看好友排行':'加入好友排行'}</button><button class="soft" onclick="localJoin()">${r.joined?'查看本机排行':'加入本机排行'}</button>`:''}</div>
${r.done?`<details><summary>逐题解析</summary>${r.answers.map((x,i)=>{
const q=bank[i],status=!x.n?'跳过':dim(i)===5?'已记录':x.ok?'答对':'答错'
return `<div class="line"><em>第 ${i+1} 题 · ${status} · ${x.t.toFixed(1)} 秒${x.hidden==null?"":" · 切屏 "+x.hidden+" 次"}</em><br>${q[1]}<br><small>你的选择 · ${x.n?q[x.n]:'未答'}<br>${q[6]}</small></div>`}).join('')}</details>`:''}</section>`)
paint(g);if(online&&r.done&&r.reviewVersion!==4&&g.completed)requestReview()}
function localJoin(){
if(!r.joined&&grade().completed===27){
const {score,elapsed,title}=grade()
;(data.board??=[]).push({name:r.name,score,elapsed,title})
data.board.sort((a,b)=>b.score-a.score||a.elapsed-b.elapsed)
r.joined=true;save();report()}
localRank()}
function localRank(){pop('本机排行',data.board?.length?'<p>按总分排序，同分用时短者优先。</p>'+data.board.map((x,i)=>`<div class="row line"><span>${i+1}. ${escapeHTML(x.name)}<br><small>${x.title} · ${clock(x.elapsed)}</small></span><b>${x.score} 分</b></div>`).join(''):'<p>暂无成绩。答完全部 27 题后，可在报告里加入本机排行。</p>')}
const online=true
const endpoint='https://zzfevrnakdzqtppgvjwc.supabase.co/functions/v1/humanbench'
async function cloud(action){
 let body={action}
 if(action!=='rank'){
  r.uuid??=crypto.randomUUID()
  if(action==='review')r.reviewIdV4??=crypto.randomUUID()
  save()
  body={action,id:action==='review'?r.reviewIdV4:r.uuid,a:r.answers.map(({n,t})=>[n,t]),switches:r.switches,charge:r.charge,calc:!!r.usedCalc}
  if(action==='review'){body.hidden=r.answers.map(x=>x.hidden??null);body.tool=r.tool}
  if(action==='submit')body.name=r.name
 }
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(action==='review'?28000:11000)})
 if(!res.ok)throw Error(res.status===429?'limit':'network')
 return await res.json()
}
function join(){
 if(r.published)return rank()
 pop('加入公开排行','<p>其他人能看到你的昵称、分数、用时和称号。每轮只能提交一次。</p><p>本轮昵称　'+escapeHTML(r.name)+'</p>','<div class="row"><button onclick="modal.close()">取消</button><button class="primary" onclick="publishScore(this)">确认提交</button></div>')
}
async function publishScore(button){
 const round=r
 button.disabled=true;button.textContent='正在提交…'
 try{
  const result=await cloud('submit')
  if(round!==r||!result.ok)return
  r.published=true;save();report();rank()
 }catch(e){
  button.disabled=false
  button.textContent=e.message==='limit'?'已达限额，稍后重试':'提交失败，点此重试'
 }
}
async function rank(){
 pop('好友排行','<div id="remoteRank"><p>正在读取前 50 名…</p></div>','<div class="row"><button class="soft" onclick="localRank()">本机排行</button><button onclick="modal.close()">关闭</button></div>')
 const target=$('#remoteRank')
 try{
  const {rows}=await cloud('rank')
  target.innerHTML=rows.length?'<p>公开前 50 名 · 同分用时短者优先</p>'+rows.map((x,i)=>`<div class="row line"><span>${i+1}. ${escapeHTML(x.name)}<br><small>${escapeHTML(x.title)} · ${clock(x.elapsed)}</small></span><b>${x.score} 分</b></div>`).join(''):'<p>还没人上榜，完整答完 27 题后可自愿提交。</p>'
 }catch(e){target.innerHTML='<p>'+(e.message==='limit'?'查询次数达到上限。':'暂时无法连接排行榜。')+'</p><button class="soft" onclick="rank()">重新加载</button>'}
}


let pendingReview=null
async function requestReview(){
if(!online||!r.done||r.reviewVersion===4||pendingReview===r)return
const round=r,g=grade()
if(!g.completed)return
pendingReview=round
const status=$('#reviewStatus')
if(status)status.textContent='DeepSeek 正在生成点评…'
try{
const response=await cloud('review')
let note=String(response.note||'').trim()
if(!/[。！？]$/.test(note)){
const cut=Math.max(...['。','！','？','；'].map(c=>note.lastIndexOf(c)))
if(cut<1)throw Error('incomplete review')
note=note.slice(0,cut)+'。'
}
if(!note||r!==round)return
r.aiNote=note;r.reviewVersion=4;save()
if($('#note')){$('#note').textContent=note;$('#reviewStatus').textContent='DeepSeek · 已生成'}
}catch{
if(r===round&&$('#reviewStatus'))$('#reviewStatus').innerHTML='AI 点评暂不可用，已显示本地点评。 <button onclick="requestReview()">重试 AI 点评</button>'
}finally{if(round===pendingReview)pendingReview=null}
}
home()





