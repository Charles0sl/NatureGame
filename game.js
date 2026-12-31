const $=s=>document.querySelector(s), main=$('main'), names=['物理','地科','生物','化學','跨科'],icons=[
'<ellipse rx="18" ry="7"/><ellipse rx="18" ry="7" transform="rotate(60)"/><ellipse rx="18" ry="7" transform="rotate(-60)"/><circle r="2" fill="white"/>',
'<circle r="16"/><ellipse rx="7" ry="16"/><path d="M-16 0H16M-13 9H13M-13 -9H13"/>',
'<path d="M-12 -16C-12 1 12 -1 12 16M12 -16C12 1 -12 -1 -12 16M-10 -12H10M-7 -7H7M-7 7H7M-10 12H10"/>',
'<path d="M-7 -16H7M-4 -16V-5L-14 12Q-15 15 -11 15H11Q15 15 14 12L4 -5V-16M-8 3H8M0 8V9"/>',
'<path d="M0 -17Q2 -2 16 0Q2 2 0 17Q-2 2 -16 0Q-2 -2 0 -17ZM12 -15V-7M8 -11H16M-13 8V16M-17 12H-9"/>',
'<circle r="11" fill="#ae96ff"/><ellipse rx="20" ry="5" transform="rotate(-30)" stroke="#ffe598"/><path d="M13 -18V-10M9 -14H17"/>'
],icon=(i,w=40)=>'<svg width="'+w+'" height="'+w+'" viewBox="-22 -22 44 44" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round">'+icons[i]+'</svg>'
const palette=['#353674 #a69aff #5741dd','#164773 #68d7ff #1760cf','#155152 #81edc9 #099e83','#602f66 #ffa6d8 #cc3e96','#653442 #ffce76 #ec633b']
let db=[],s={xp:0,items:{},goal:10,date:'2027-01-22',best:0,days:{},...JSON.parse(localStorage.orbit3||'{}')},timer,mode=0,deck,pos,points,hits,run,stop,deadline,seconds,origin,flash,high,initial,subset
const today=()=>Math.floor((Date.now()+28800000)/86400000), save=()=>localStorage.orbit3=JSON.stringify(s), day=()=>s.days[today()]||0, level=()=>1+Math.floor(s.xp/1000)
const shuffle=list=>{let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const meter=n=>'<div class="meter"><i style="width:'+Math.min(100,n)+'%"></i></div>'
const read=file=>fetch(file).then(r=>r.text()).then(x=>x.trim().split(/\r?\n/))
const notes={'動能計算':'動能＝½mv²。質量成正比，速率要先平方。','波速計算':'波速＝波長 × 頻率＝波長 ÷ 週期。','力的計算':'合力＝質量 × 加速度。反向力要相減。','電能計算':'1 度電＝1 千瓦小時。千瓦數乘使用小時數就是度數。','光子計算':'單顆光子能量與頻率成正比，與真空波長成反比。','遺傳計算':'每個親代各傳一個等位基因。Aa 傳出 A 或 a 的機率各半。','顯微鏡計算':'總倍率＝目鏡倍率 × 物鏡倍率。','染色體計算':'正常人類有核體細胞有 22 對常染色體及 1 對性染色體，配子各取一條。','酸鹼計算':'稀溶液中氫離子濃度約為 10 的負 pH 次方 M。強酸稀釋十倍，pH 約增加 1。','稀釋計算':'莫耳濃度＝溶質莫耳數 ÷ 溶液公升數。加水前後溶質莫耳數不變。','原子計算':'質量數＝質子數＋中子數。中性原子電子數等於質子數。','反應計算':'係數比就是反應莫耳數比，氫氣、氧氣、水為 2：1：2。','莫耳計算':'將各元素的原子量乘上分子式中的個數再相加，即得莫耳質量的數值（g/mol）。','重量百分計算':'溶質質量 ÷（溶質質量＋水的質量）× 100%。'}
async function init(){
let m=-1
for(let line of await read('decks.txt')){
if(line.startsWith('#')){m++;continue}
let [t,...fields]=line.split(' '),pairs=fields.map(x=>x.split(':')),options=pairs.map(x=>x[1])
for(let [q,a] of pairs)db.push({id:db.length,m,t,q,a,options,pairs,n:notes[t]})}
for(let line of await read('cross.txt')){
let [t,q,a,b,c,d,n,chart]=line.split('|')
db.push({id:db.length,m:4,t,q,a,options:[a,b,c,d],n,chart})}
for(const line of await read('missions.txt')){
  const [subject,t,time,q,a,b,c,d,n,chart]=line.split('|')
  db.push({id:db.length,m:Number(subject),t,time:Number(time),q,a,options:[a,b,c,d],n,chart})
}
if(!s.migrated){for(let j of JSON.parse(localStorage.orbit||'[]')){let id=j<16?Math.floor(j/4)*100+j%4*4:400+j-16;s.items[id]={weak:true,wrong:1,due:today(),stage:0}}s.migrated=true;save()}
for(const item of Object.values(s.items)){
  if(item.weak && item.missed===undefined && Number.isInteger(item.due))item.missed=item.due
}
home()}
const record=c=>s.items[c.id]||{},weak=()=>db.filter(c=>record(c).weak),due=()=>db.filter(c=>record(c).due<=today()),seen=()=>db.filter(c=>record(c).stage>0)
function header(tab){
clearInterval(timer);window.scrollTo(0,0)
main.innerHTML='<header><button onclick="home()"><span class="mark"></span>自然星球</button><nav>'+['星圖','錯題區','成就','設定'].map((t,i)=>'<button class="'+(tab==i?'active':'')+'" onclick="'+['home()','mistakes()','stats()','prefs()'][i]+'">'+t+'</button>').join('')+'</nav><button onclick="stats()" class="lv">★ Lv.'+level()+'　'+s.xp+' XP</button></header>'}
function home(){
header(0)
let days=Date.parse(s.date+'T00:00:00Z')/86400000-today()
main.innerHTML+='<section class="hero"><div class="tag">✦　學測自然　 /　'+(days>0?'倒數 '+days+' 天':days===0?'今天上場':'自由練習')+'</div><h1>星潮遠征</h1><p>進階情境 10 題　·　答對 7 題脫離黑洞引力</p><button class="cta" onclick="start(-1)">▶　啟動遠征</button><div style="margin-top:14px"><small>今日目標　<b class="gold">'+day()+' / '+s.goal+'</b> 題 '+(day()>=s.goal?' ✓':'')+'</small>'+meter(day()*100/s.goal)+'</div></section>'+recallPanel()+hangar()+'<div class="row"><h2>選擇星球</h2><div class="switch">'+['限時挑戰','自由翻卡'].map((n,i)=>'<button class="'+(mode===i?'active':'')+'" onclick="mode='+i+';home()">'+n+'</button>').join('')+'</div></div><div class="decks">'+names.map((n,i)=>{
let [h,a,b]=palette[i].split(' ')
return '<button class="deck" style="--h:'+h+';--a:'+a+';--b:'+b+'" onclick="start('+i+')"><div class="planet"><div class="ball"></div></div><b>'+n+'</b><small>已掌握 '+seen().filter(c=>c.m===i).length+' / '+(i===4?24:104)+'</small></button>'}).join('')+'</div><div class="pair"><button class="box row" onclick="mistakes()"><div><b>錯題區　<span class="bad">'+weak().length+'</span></b><br><small>重練答錯與超時的題目</small></div>→</button><button class="box row" onclick="review()"><div><b>到期複習　<span class="mint">'+due().length+'</span></b><br><small>按記憶間隔安排練習</small></div>→</button></div><div class="center sub">遠征每類抽 2 題 · 星球混合進階與基礎題　·　單科與跨科可切換翻卡</div>'}
function review(){if(due().length)start(-3);else stats()}
function mistakes(m=-1,archive=false){
header(1)
const pool=archive?db.filter(c=>record(c).wrong):weak()
let list=pool.filter(c=>m<0||c.m===m)
main.innerHTML+=recallPanel()+'<div class="row"><h2>'+(archive?'歷史錯題':'待訂正')+'　'+list.length+' 張</h2><button onclick="mistakes('+m+','+!archive+')">'+(archive?'待訂正':'歷史錯題')+'</button></div><div style="display:flex;gap:6px;flex-wrap:wrap">'+['全部',...names].map((x,i)=>'<button class="'+(m===i-1?'active':'')+'" onclick="mistakes('+(i-1)+','+archive+')">'+x+'</button>').join('')+'</div>'+(archive?'':list.length?'<button class="cta" onclick="start(-2,'+m+')">重練 '+Math.min(10,list.length)+' 題 →</button><p class="sub" style="margin-top:12px">訂正後保留在歷史錯題。隔天隨機抽最多 5 題，每題加碼 50 XP。</p>':'<h2>這裡沒有待加強的題目 ✦</h2><button onclick="home()">回星圖</button>')+list.map(c=>'<details class="box"><summary><small>'+(record(c).weak?'待訂正':'已訂正')+' · '+c.t+' · 錯 '+record(c).wrong+' 次　'+(record(c).last||'')+'</small><br>'+c.q+'</summary>'+figure(c)+'<b class="mint">'+c.a+'</b><p>'+explain(c)+'</p><button onclick="start(-2,'+m+','+c.id+')">單題重練</button>'+tutorTools(c)+'</details>').join('')}
function stats(){
header(2);let earned=[['初次升空',s.xp>0,'首次答對'],['逃逸速度',s.boss,'每日挑戰答對至少 7 題'],['流星連擊',s.best>=5,'連對 5 題'],['完美登陸',s.perfect,'限時一輪全對 10 題'],['星際探險家',names.every((_,i)=>seen().some(c=>c.m===i)),'五類各答對一題'],['勤奮航員',Object.values(s.days).filter(n=>n>=10).length>=3,'累積 3 天各練 10 題'],['百星收藏家',seen().length>=100,'掌握 100 題']]
main.innerHTML+='<h2>我的航行紀錄</h2><section class="box"><div class="row"><b class="gold">Lv.'+level()+' ／ '+s.xp+' XP</b>最高連擊 '+s.best+'</div>'+meter(s.xp%1000/10)+'<small>再 '+(1000-s.xp%1000)+' XP 升級　·　已掌握 '+seen().length+' / 440</small><h2>間隔複習</h2><p>今天到期 '+due().length+' 張　明天到期 '+db.filter(c=>record(c).due===today()+1).length+' 張</p><p class="info">答對後依序間隔 1、3、7、14、30 天。答錯立即回到錯題區，重新計算。</p>'+(due().length?'<button class="cta" onclick="review()">開始複習</button>':'<button onclick="home()">回星圖練習</button>')+'</section><h2>成就收藏</h2><div class="pair">'+earned.map(([n,v,h])=>'<div class="box '+(v?'':'dim')+'"><b class="gold">'+(v?'★':'☆')+' '+n+'</b><br><small>'+h+(v?' · 已解鎖':'')+'</small></div>').join('')+'</div>'}
function prefs(){
header(3)
main.innerHTML+='<h2>航行設定</h2><form class="box"><label>學測首日 <input id="date" required type="date" value="'+s.date+'"></label><label>每日目標 <input required id="target" type="number" min="1" max="440" value="'+s.goal+'"> 題</label><button class="cta">儲存設定</button></form><section class="box info"><h3>遊戲規則</h3><p>進階題限時答對得 160 分與 1 能量，基礎題得 100 分，剩餘時間比例 × 50 為速度獎勵。從第二題連對起每次多 10 分，上限 50。每分累積 1 XP。答錯或超時連擊歸零，加入錯題區。</p><p>進階題依推理步驟給 50～90 秒。答對可存剩餘秒數的四分之一，同輪最多存 60 秒，每次可取 15 秒。基礎題 12 秒起，題目與選項每字加 0.35 秒，圖表加 10 秒，計算加 12 秒，跨科加 8 秒，總和向上取整。讀解析不限時。</p><p>翻卡自己評量，記得得 20 XP。兩種玩法都計入每日題數，進度只保存在這個瀏覽器。每日以臺灣時間零時重算。</p><h2>題庫依據</h2>參照<a target="_blank" href="https://www.ceec.edu.tw/xmdoc/cont?xsmsid=0J018585845010094026&sid=0J270516560005218952">大考中心學測自然考科考試說明</a>第 4 頁，依部定必修與探究實作自編 440 張練習卡，非官方試題，不含分科專題。預設日期為 116 學年度學測首日。</section>'
backupControls()
$('form').onsubmit=e=>{e.preventDefault();s.date=$('#date').value;s.goal=+$('#target').value;save();home()}}
function pick(pool,n){
let all=shuffle(pool).sort((a,b)=>(record(a).due||0)-(record(b).due||0)),topics=new Set(),fresh=[],rest=[]
for(let c of all){(topics.has(c.t)?rest:fresh).push(c);topics.add(c.t)}
return fresh.concat(rest).slice(0,n)}
function monster(){
  const remaining=Math.max(0,7-hits)
  return `<div id="monster" class="row">
    <div class="horizon"></div>
    <div class="flight"><div class="row"><b>${remaining?'脫離黑洞引力':'已進入安全軌道'}</b>
    <span>${Math.min(7,hits)} / 7</span></div>${meter(hits*100/7)}</div>
  </div>`
}

function yesterday(){
  const dayKey=today()
  if(s.recall?.day!==dayKey){
    const pool=db.filter(c=>record(c).missed===dayKey-1)
    s.recall={day:dayKey,ids:shuffle(pool).slice(0,5).map(c=>c.id)}
    save()
  }
  return s.recall.ids.map(id=>db[id]).filter(c=>record(c).rewarded!==dayKey)
}

function recallPanel(){
  const count=yesterday().length
  if(!s.recall.ids.length)return ''
  return `<section class="recall row"><div><b>昨日錯題 · 額外任務</b><br>
    <small>${count?'每題答對額外 +50 XP，答錯可重試':'今日獎勵已全數領取'}</small></div>
    ${count?'<button onclick="start(-4)">複習 '+count+' 題 →</button>':'✓'}</section>`
}

function correct(button){
  const c=deck[pos]
  if(button.dataset.a!==c.a){
    button.disabled=true
    $('#feedback').textContent='再想一次。'+explain(c,button.dataset.a)
    return
  }
  const item=record(c)
  item.weak=false
  item.stage=1
  item.due=today()+1
  save()
  $('#clock').textContent='訂正完成'
  $('#clock').className='mint'
  $('#repair').innerHTML='<p class="mint">已保留紀錄，明天可複習。</p>'
}

function repair(){
  const c=deck[pos]
  $('#repair').innerHTML='<b>重新選出正確答案</b><div class="choices"></div><p id="feedback"></p>'
  for(const option of shuffle(c.options)){
    const button=document.createElement('button')
    button.dataset.a=option
    button.textContent=option
    button.onclick=()=>correct(button)
    $('#repair .choices').append(button)
  }
  $('#actions').replaceChildren()
  $('#repair').scrollIntoView({block:'nearest'})
}

function start(m,sub=-1,id){
origin=m;subset=sub;flash=m>=0&&mode===1
deck=m===-4?yesterday():id!==undefined?[db[id]]:m===-1?shuffle(names.flatMap((_,i)=>pick(db.filter(c=>c.m===i&&c.time),2))):pick(m===-2?weak().filter(c=>sub<0||sub===c.m):m===-3?due():db.filter(c=>c.m===m),10)
if(!deck.length)return home()
bank=0;pos=points=hits=run=high=0;initial=level();ask()}
function figure(c){
let inner='',caption=''
if(c.chart){
let [labels,values,title]=c.chart.split(';'),v=values.split(',').map(Number),w=320/v.length
caption=title;inner=labels.split(',').map((l,i)=>{
let x=w*(i+.5),h=v[i]*83/Math.max(...v)
return '<rect x="'+(x-22)+'" y="'+(111-h)+'" width="44" height="'+h+'" rx="5" fill="#8e85ff"/><text x="'+x+'" y="'+(104-h)+'">'+v[i]+'</text><text x="'+x+'" y="132">'+l+'</text>'}).join('')}
if(c.id===200){caption='植物細胞示意圖 · 箭頭指向外層';inner='<rect x="50" y="15" width="210" height="110" rx="18" fill="#38716d" stroke="#91edb0" stroke-width="9"/><rect x="62" y="27" width="186" height="86" rx="12" stroke="#f8df96" stroke-width="3" fill="#51a7ac"/><ellipse cx="170" cy="70" rx="60" ry="35" fill="#91deed"/><circle cx="88" cy="60" r="17" fill="#776be8"/><path stroke="white" fill="none" stroke-width="3" d="M308 65H266l10 -9m-10 9 10 9"/>'}
if(c.id>=28&&c.id<32){let [x,y]=[['時間','位置'],['時間','速度'],['時間','速度'],['位置','力']][c.id-28];caption=c.id<30?'直線段示意':'陰影面積示意';inner='<path stroke="#ccc" d="M50 12V108H287" fill="none"/><path d="M50 108V86L250 24V108" fill="'+(c.id>=30?'#6478b9':'none')+'"/><path d="M50 86L250 24" stroke="#70efd1" stroke-width="4"/><text x="24" y="22">'+y+'</text><text x="270" y="132">'+x+'</text>'}
if(c.id===103){caption='由北極上空看 · 陽光自左向右';inner='<circle cx="150" cy="71" r="52" fill="none" stroke="#9796bf"/><circle cx="150" cy="71" r="17" fill="#7388ff"/><text x="150" y="77">地</text><circle cx="98" cy="71" r="9" fill="#ccc"/><text x="97" y="99">月</text><text x="42" y="76">☀ →</text>'}
return inner?'<div class="chart"><small>'+caption+'</small><svg viewBox="0 0 320 140" fill="white" font-size="15" text-anchor="middle">'+inner+'</svg></div>':''}
function explain(c,choice){
if(c.n)return c.n
const extra={
慣性:'合力為零時，加速度為零。速度方向改變也算加速，即使速率沒變。',
物理量:'速度看位移，速率看路徑長。加速度描述速度的變化，質量則衡量慣性。',
波動:'波速等於頻率乘波長。跨越靜止界面後，頻率不變，波速和波長則可能改變。',
地震:'震源在地下，震央在震源正上方地表。一次地震可有多地不同的震度。',
月相:'朔與太陽大致同升，之後每隔約四分之一月相週期，月出約晚 6 小時。',
四季:'地軸傾斜使太陽直射點在南北回歸線間移動。春分往北，秋分往南。',
細胞構造:'植物細胞吸水時液泡變大，細胞壁支撐細胞；細胞膜調節物質進出，細胞核儲存大部分遺傳資訊。',
演化:'突變提供新變異，天擇和人擇改變不同性狀的比例，族群分歧可能產生新物種。',
氧化還原:'失去電子是氧化，得到電子是還原。氧化劑自己被還原，還原劑則相反。',
探究設計:'主動調整的是操縱變因，觀測結果是應變變因，刻意固定的是控制變因。重複測量可提高結果的可靠性。'}
if(extra[c.t])return extra[c.t]
let other=c.pairs.find(([q,a])=>a===choice&&a!==c.a)||c.pairs.find(([q,a])=>a!==c.a)
return '一起分辨　'+other[0]+' → '+other[1]}
function ask(){
clearInterval(timer);stop=false;window.scrollTo(0,0)
let c=deck[pos],fig=figure(c)
seconds=c.time||Math.ceil(12+.35*[...c.q+c.options.join('')].length+(fig?10:0)+(/計算/.test(c.t)||[408,410,416,417,419].includes(c.id)?12:0)+(c.m===4?8:0))
main.innerHTML='<div class="game"><header><button onclick="leave()">‹ 返回</button><b>'+names[c.m]+'　'+(pos+1)+' / '+deck.length+(origin===-4?' · 昨日加碼':'')+'</b><span class="gold">★ '+points+(flash?' XP':' 分　⚡ '+run+' 連擊')+'</span></header>'+(origin===-1?monster():'')+'<section class="box pop"><div class="row"><span class="tag">'+c.t+'</span><b id="clock" class="mint">'+(flash?'自由翻卡':seconds+' 秒')+'</b></div>'+meter(flash?(pos+1)*100/deck.length:100)+'<h2>'+c.q+'</h2>'+fig+'<div id="actions" class="center">'+(flash?'<button class="cta" onclick="flip()">翻卡看答案 ↻</button>':'<div class="choices">'+shuffle(c.options).map((o,i)=>'<button data-a="'+o+'" onclick="answer(this.dataset.a)"><span>'+'ABCD'[i]+'</span>'+o+'</button>').join('')+'</div>')+'</div><div id="out" aria-live="polite"></div></section></div>'
if(!flash){
  $('#actions').insertAdjacentHTML('afterend','<button id="reserve" onclick="extendTime()">時間庫</button>')
  updateReserve()
  deadline=Date.now()+seconds*1000;timer=setInterval(tick,100)}}
function tick(){let left=(deadline-Date.now())/1000;if(left<=0)return answer(null);$('#clock').textContent=Math.ceil(left)+' 秒';$('.game section .meter i').style.width=(100*left/seconds)+'%';if(left<6)$('#clock').className='bad'}
function flip(){let c=deck[pos];$('#actions').innerHTML='<h2 class="mint">'+c.a+'</h2><p>'+explain(c)+'</p><div class="choices"><button onclick="answer(null)">再練習</button><button onclick="answer(deck[pos].a)">記得了 ＋20 XP</button></div>'}
function burst(){for(let i=0;i<14;i++){let el=document.createElement('i');el.className='spark';el.textContent='✦';let a=i*Math.PI/7;el.style.cssText='--x:'+Math.cos(a)*180+'px;--y:'+Math.sin(a)*175+'px';document.body.append(el);setTimeout(()=>el.remove(),900)}}
function answer(choice){
if(stop)return;stop=true;clearInterval(timer)
let c=deck[pos],r=record(c),left=deadline-Date.now();if(!flash&&left<=0)choice=null
let ok=choice===c.a
run=ok?run+1:0;high=Math.max(high,run)
const reward=ok&&origin===-4&&yesterday().includes(c)?50:0
if(reward)r.rewarded=today()
let speed=Math.round(50*left/(1000*seconds)),bonus=Math.min(50,(run-1)*10),add=ok?(flash?20:(c.time?160:100)+speed+bonus+reward):0
points+=add;s.xp+=add;s.days[today()]=day()+1
if(!flash)s.best=Math.max(s.best,high)
if(!flash){
  $('#reserve').remove()
  if(ok) bank=Math.min(60,bank+Math.floor(left/4000))
  if(c.time){
    s.energy=(s.energy||0)+(ok?1:0)
    const log=s.practice??={}
    const row=log[c.t]??={right:0,total:0}
    row.total++
    if(ok)row.right++
  }
}
if(ok){hits++;r.weak=false;r.stage=Math.min(5,(r.stage||0)+1);r.due=today()+[1,3,7,14,30][r.stage-1];if(run%3===0||day()===s.goal)burst()}
else{
  r.order=flash?c.options:Array.from(document.querySelectorAll('#actions [data-a]'),button=>button.dataset.a)
  r.missed=today();r.weak=true;r.wrong=(r.wrong||0)+1;r.stage=0;r.due=today();r.last=flash?'還不熟':choice?'上次選了 '+choice:'超時'}
s.items[c.id]=r
if(origin===-1){$('#monster').outerHTML=monster();if(hits>=7)s.boss=true;if(hits===7&&ok)burst()}
if(!flash&&hits===10)s.perfect=true
save()
if(flash)$('#actions').innerHTML=''
else document.querySelectorAll('[data-a]').forEach(b=>{b.disabled=true;if(b.dataset.a===c.a)b.className='yes';else if(b.dataset.a===choice)b.className='no'})
$('#clock').textContent=ok?'＋'+add+' XP':'已加入錯題區'
$('#clock').className=ok?'mint':'bad'
$('.game header span').textContent='★ '+points+(flash?' XP':' 分　⚡ '+run+' 連擊')
$('#out').innerHTML='<div class="pop"><b class="'+(ok?'mint':'bad')+'">'+(ok?(flash?'記住了！':'答對了！ '+(c.time?160:100)+' ＋ 速度 '+speed+' ＋ 連擊 '+bonus+(reward?' ＋ 昨日獎勵 50 XP':'')):(!choice&&!flash?'時間到！':'再試一次！'))+'　'+c.a+'</b><p class="info">'+explain(c,choice)+'</p><div class="row"><small>'+(ok?(r.due-today())+' 天後複習'+(c.time&&!flash?' · 能量 +1':''):'稍後可重練')+'</small><button class="cta" onclick="next()">'+(pos===deck.length-1?'看戰績':'下一題')+' →</button></div></div>'
if(!ok){
  $('#out').insertAdjacentHTML('beforeend','<div id="repair"><button onclick="repair()">立即訂正</button></div>'+tutorTools(c))
}
$('#out').scrollIntoView({block:'nearest'})}
function next(){if(++pos<deck.length)return ask();finish()}
function leave(){clearInterval(timer);if(origin===-2)mistakes(subset);else home()}
function finish(){
header(-1);if(hits===deck.length)burst()
main.innerHTML+='<section class="game box center pop"><div class="gold">'+(hits===deck.length?'★ ★ ★':hits>=deck.length/2?'★ ★ ☆':'★ ☆ ☆')+'</div><h1>'+(hits===deck.length?'完美登陸！':origin===-1?(hits>=7?'脫離黑洞引力！':'還差 '+(7-hits)+' 題脫離黑洞引力'):'任務完成！')+'</h1><h2>'+hits+' / '+deck.length+' 題答對　·　+'+points+' XP</h2><p>最佳連擊 '+high+'　'+(level()>initial?'升級！ ':'')+'Lv.'+level()+'</p>'+meter(day()/s.goal*100)+'<p>今日 '+day()+' / '+s.goal+' 題 '+(day()>=s.goal?'✓ 已達標':'')+'</p><div class="pair"><button onclick="home()">回到星圖</button><button onclick="'+(weak().length?'mistakes()':'start(-1)')+'">'+(weak().length?'複習錯題':'再挑戰一輪')+' →</button></div></section>'}
let bank=0
function updateReserve(){
  const button=$('#reserve')
  button.disabled=!bank
  button.textContent=bank?'時間庫 '+bank+' 秒 · 加時 '+Math.min(15,bank)+' 秒':'時間庫 0 秒 · 答對存時間'
}
function extendTime(){
  if(stop||!bank||Date.now()>=deadline)return
  const use=Math.min(15,bank)
  bank-=use
  seconds+=use
  deadline+=use*1000
  $('#clock').className='mint'
  updateReserve()
  tick()
}
function hangar(){
  const energy=s.energy||0
  const form=energy>=20?2:energy>=5?1:0
  const goal=[5,20][form]
  const pet=['原始星雲','原恆星','主序星'][form]
  const topics=Object.entries(s.practice||{}).sort(([,a],[,b])=>a.right/a.total-b.right/b.total)
  const rows=topics.map(([topic,row])=>'<div class="row"><span>'+topic+'</span><b>'+row.right+' / '+row.total+'</b></div>'+meter(100*row.right/row.total)).join('')
  return '<section class="hangar"><div class="companion phase'+form+'"  aria-hidden="true"></div><div><b>'+pet+' · '+energy+' 能量</b>'+meter(goal?energy*100/goal:100)+'<small>'+(goal?'再答對 '+(goal-energy)+' 題進階限時題進入下一階段':'最終型態已解鎖')+'</small></div><details><summary>進階戰報 ▾</summary>'+(rows||'完成進階限時題後，這裡會按答對率排列各主題。')+'</details></section>'
}
init().catch(()=>main.innerHTML='<button onclick="location.reload()">星圖載入失敗，點此重新整理</button>')

function tutorPrompt(card){
  const item=record(card)
  const options=item.order || card.options
  const lines=[
    '請用繁體中文，以高中學測自然程度帶我訂正。先說明題目在問什麼，再逐步推理、解釋我的選項與其他選項，最後出一題類似題讓我練習，先保留練習題的答案。',
    names[card.m]+' · '+card.t,card.q
  ]
  if(card.chart){
    const [labels,values,title]=card.chart.split(';')
    const data=values.split(',')
    lines.push(title+'：'+labels.split(',').map((label,i)=>label+'＝'+data[i]).join('、'))
  }else if(card.id===103){
    lines.push('示意圖從北極上空俯視，陽光從左向右，月球位於地球左側。')
  }else if(card.id===200){
    lines.push('植物細胞示意圖的箭頭指向最外層。')
  }else if(card.id>=28 && card.id<=31){
    const axes=['位置對時間','速度對時間','速度對時間','力對位置']
    lines.push(axes[card.id-28]+'圖，直線向右上方傾斜。'+(card.id>=30?'線段與橫軸之間有陰影。':''))
  }
  const label=option=>'ABCD'[options.indexOf(option)]+'. '+option
  lines.push(...options.map(label))
  const selected=item.last?.replace(/^上次選了 /,'')
  lines.push('我的作答：'+(options.includes(selected)?label(selected):selected||'未記錄'))
  lines.push('題庫答案：'+label(card.a)+'。請先獨立驗算，若條件不足請指出。')
  return lines.join('\n')
}

function tutorTools(card){
  const url=new URL('https://chatgpt.com/')
  url.searchParams.set('q',tutorPrompt(card))
  return `<div class="tutor">
    <a href="${url.href}" target="_blank" rel="noopener noreferrer">帶題目問 ChatGPT ↗</a>
    <button onclick="copyPrompt(this,${card.id})">複製完整提問</button>
    <small role="status">開新對話，或複製後貼到目前的對話。</small>
  </div>`
}

async function copyPrompt(button,id){
  const prompt=tutorPrompt(db[id])
  const panel=button.parentElement
  const status=panel.querySelector('small')
  try{
    await navigator.clipboard.writeText(prompt)
    status.textContent='已複製題目與選項，可以直接貼到對話中。'
  }catch{
    const field=panel.querySelector('textarea') || document.createElement('textarea')
    field.value=prompt
    field.readOnly=true
    field.setAttribute('aria-label','完整提問')
    panel.append(field)
    field.select()
    status.textContent='請複製下方已選取的文字，再貼到對話中。'
  }
}

function backupControls(){
  const panel=document.createElement('section')
  panel.className='box'
  panel.innerHTML=`<h3>學習紀錄</h3><p class="sub">在原本的瀏覽器匯出，再到新網址匯入。匯入會取代此處的進度。</p>
    <button id="downloadProgress">匯出進度</button> <button id="restoreProgress">匯入進度</button>
    <input type="file" hidden accept=".json" id="progressFile"><p role="status"></p>`
  $('form').after(panel)
  $('#downloadProgress').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify({version:3,progress:s})],{type:'application/json'}))
    link.download='NatureGame-'+new Date().toISOString().slice(0,10)+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  const input=$('#progressFile')
  $('#restoreProgress').onclick=()=>input.click()
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    input.value=''
    try{
      const data=JSON.parse(await file.text())
      const next=data.progress
      if(data.version!==3||!validProgress(next))throw Error()
      if(!confirm('以備份的 '+next.xp+' XP 取代目前的 '+s.xp+' XP 和全部學習紀錄？'))return
      localStorage.orbit3=JSON.stringify(next)
      location.reload()
    }catch{
      panel.querySelector('p[role]').textContent='匯入失敗，請檢查 3.0 備份格式與瀏覽器儲存空間。'
    }
  }
}

function validProgress(data){
  const count=n=>Number.isSafeInteger(n)&&n>=0
  const map=value=>value&&Object.getPrototypeOf(value)===Object.prototype
  if(!map(data)||!map(data.items)||!map(data.days)||!count(data.xp)||!count(data.best))return false
  if(!count(data.goal)||data.goal<1||data.goal>440||!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||!Number.isFinite(Date.parse(data.date)))return false
  if(!Object.values(data.days).every(count)||!count(data.energy??0))return false
  if(JSON.stringify(data).includes('<')||JSON.stringify(data).includes('>'))return false
  for(const [id,item] of Object.entries(data.items)){
    if(!count(+id)||!db[id]||!map(item)||!count(item.stage)||item.stage>5||!count(item.due))return false
    if(item.last!==undefined&&typeof item.last!=='string')return false
    if(item.order&&(!Array.isArray(item.order)||item.order.length!==4||!item.order.every(a=>db[id].options.includes(a))))return false
  }
  if(data.recall&&(!Array.isArray(data.recall.ids)||!data.recall.ids.every(id=>count(id)&&db[id])))return false
  return map(data.practice??{})&&Object.values(data.practice??{}).every(row=>map(row)&&count(row.right)&&count(row.total))
}
