const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const icons=[
'M9 14.5C9 12.4 5.7 11.7 5.7 8.2A6.3 6.3 0 1 1 18.3 8.2C18.3 11.7 15 12.4 15 14.5Z M9.5 18.1H14.5 M11 21.6H13',
'M3 4h18v13H9l-5 4v-4H3ZM7 9h10M7 13h6',
'M4 2v20M20 2v20M2 8h20M2 16h20M8 5v6M15 13v6',
'M12 2 22 7v10l-10 5-10-5V7ZM2 7l10 5 10-5M12 12v10',
'M2 12Q12-4 22 12Q12 28 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
'M4 5h16v14H4ZM8 1v4M16 1v4M8 19v4M16 19v4M1 9h3M1 15h3M20 9h3M20 15h3M9 9h6v6H9Z',
'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17v.2',
'M6 3h12v7a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5M7 21h10',
'M5 4h14v18H5ZM9 9h6M9 14h6',
'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M8 8h.3M12 12h.3M16 16h.3',
'M3 12h17M14 5l7 7-7 7']
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${i===11?2.5:1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=a=>a[Math.floor(Math.random()*a.length)]
const nickname=()=>pick(['量子','好奇的','星际','闪电','机智的','宇宙'])+pick(['水獭','海豹','小熊','土豆','企鹅','狐狸'])+Math.floor(Math.random()*100)
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data={}
try{data=JSON.parse(localStorage.humanbenchV1||'{}')}catch{}
let r=data.round,timer,active=false
function save(){data.round=r;try{localStorage.humanbenchV1=JSON.stringify(data)}catch{$('footer').textContent='存储不可用，请勿刷新页面'}}
function screen(html){clearTimeout(timer);active=false;main.innerHTML=html;window.scrollTo(0,0)}
$('nav').innerHTML=`<button title="评测说明" onclick="help()">${icon(6)}评测说明</button><button title="好友排行" onclick="rank()">${icon(7)}好友排行</button>`
function pop(title,html,actions='<button class="primary" onclick="modal.close()">知道了</button>'){
modal.innerHTML=`<div class="row"><h2>${title}</h2><button aria-label="关闭" onclick="modal.close()">✕</button></div>${html}${actions}`;modal.showModal()}
function help(){pop('评测说明',`<p>共 27 题，约 4 分钟。点选即提交，可以跳过或提前交卷。点击左上角标志回到首页，随时查看本轮报告或继续答题。新一轮会覆盖最近进度。</p>
<p>六维各占 12.5 分。前五维按对应题目正确率计算，深度思考超过 20 秒逐渐减分，阅读速度按每秒 8 字满分。运行稳定性按完成度计算，每次切页扣 5 分，单题超过 45 秒扣 3 分。跳过不算完成。</p>
<p>3 道常识与 2 道数学题每题 5 分，只看对错。总参数量从 11B 起，每答对一道难题增加 132B。激活量按总分比例计算，满 85 分点亮五星。</p><p>独立娱乐版，题目与算法自拟。仅全部作答后可选择加入公开的好友排行。联网失败时仍可查看本地报告。</p>`)}
function home(){if(online)$("footer").textContent="交卷后上传答案编号与用时核分，DeepSeek 根据匿名逐题答案、用时、切屏与工具使用点评 · 自愿公开上榜";
const ongoing=r&&!r.done
screen(`<section class="hero"><div class="intro"><div><div class="tag">HUMANBENCH v1.0</div><h1>碳基大模型<br><em>能力评测</em></h1><div class="meta">${icon(8)}27 道题<span>·</span>${icon(9)}约 4 分钟<span>·</span>${icon(5)}六维报告</div></div><img src="bot.svg" alt="挥手的小机器人"></div>
<form><label>${icon(10)}<input aria-label="昵称" maxlength="16" placeholder="输入昵称" value="${r?escapeHTML(r.name):nickname()}" ${ongoing?'readonly':''}>${ongoing?'':`<button type="button" title="随机昵称" onclick="$('input').value=nickname()">${icon(11)}</button>`}</label><button class="primary">${ongoing?'继续答题 · '+(r.answers.length+1)+'/27':'开始评测'}${icon(12)}</button></form>
${r?`<div class="row resume"><button class="soft" onclick="report()">查看本轮报告</button>${ongoing?'<button onclick="restart()">重新开始</button>':'<small>开始新一轮将覆盖本轮报告</small>'}</div>`:''}</section>
<section class="dims"><h2>六维能力</h2><div class="six">${['316aff','9052ed','e78a13','00a68b','e95886','428acb'].map((c,i)=>`<div style="--fg:#${c};--bg:#${c}13">${icon(i)}${dims[i]}</div>`).join('')}</div></section>`)
$('form').onsubmit=e=>{e.preventDefault();ongoing?question():start()}}
function restart(){pop('重新开始？','<p>本轮进度和报告将被替换。</p>','<button class="primary" onclick="modal.close();start()">确认开始新一轮</button>')}


