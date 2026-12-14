import {chart,compass,placeName,zoneName,logLine,discovery} from './chart.mjs';
import {at,island,cacheAt,keyOf} from './archipelago.mjs';
import {districtUI,story} from './district-ui.mjs';
import {nodes,home,pocket,siteAt,randomId} from './records.mjs';
import * as vault from './vault.mjs';
import {walk} from './walk.mjs';
import {actor,colors,portrait,interior,icon} from './art.mjs';
import {atlas} from './town-view.mjs';
import {svg} from './symbols.mjs';
import {t,english,places,people,things,tricks,choices,values,acts,atmosphere,chat,owner,
  privacy,question,note,describe} from './words.mjs';

const $=id=>document.getElementById(id);
const sheet=$('sheet');
function fitTown(){
  if($('welcome').hidden&&matchMedia('(orientation:landscape) and (max-height:540px)').matches){
    $('stage').scrollIntoView({block:'start'});
  }
}
addEventListener('resize',()=>requestAnimationFrame(fitTown));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(op,label,i=0,cls='')=>'<button class="'+cls+'" data-do="'+op+'" data-i="'+i+'">'+label+'</button>';
const line=s=>'<p>'+s+'</p>';
const group=s=>'<div class="group">'+s+'</div>';
const heading=s=>'<h3>'+s+'</h3>';
const lang=english?'en':'zh-CN';
document.documentElement.lang=lang;
if(english){
  document.title='RE:ME · Tidehaven';
  for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset.en;
  $('home').href='../../../en.html';
  $('lang').textContent='中文';$('lang').href='./';
  for(const e of document.querySelectorAll('[data-english-url]'))e.href=e.dataset.englishUrl;
  for(const e of document.querySelectorAll('[data-url]'))e.href=e.dataset.url;
  $('name').placeholder=$('name').dataset.placeholder;
  $('world').ariaLabel='Tidehaven streets';
}
for(const node of document.querySelectorAll('[data-icon]'))node.innerHTML=svg(node.dataset.icon);
for(const button of document.querySelectorAll('#top button,#bag'))button.ariaLabel=button.textContent.trim();
for(const [i,b] of [...document.querySelectorAll('[data-dir]')].entries())
  b.ariaLabel=t(['向上','向左','向右','向下'],['Up','Left','Right','Down'])[i];
$('pad').ariaLabel=t('移动','Move');
$('explain').textContent=privacy;
$('connection').textContent=vault.configured?t('仅在同意后发送。','Only sent with your consent.'):
  t('暂未设置接收地址。即使同意，记录也只在本机排队，尚未上传。','No receiver set. Even if you agree, records stay queued locally and unsent.');
$('resume').textContent=t('继续上次存档','Open last save');
$('resume').hidden=!vault.latest()?.id;
const swatches=t(['海松绿','柿子橙','风铃紫','蜂蜜黄'],['Marine','Coral','Iris','Honey']);
$('colors').ariaLabel=t('选择外套','Choose an outfit');
$('colors').innerHTML=swatches.map((label,i)=>'<button type="button" data-coat="'+i+
  '" aria-label="'+label+'" style="--coat:#'+colors[i]+'"></button>').join('');
const engine=walk($('world'),places,people,{ready,enter,talk,sam,map,journal,hud,
  builder:()=>district.actions.builder(),ring:()=>district.actions.promenade(),ledger:()=>district.actions.ledger(),
  paused:()=>sheet.open||!$('dark').hidden||busy,explore});
const {s,act,reset}=engine;
let id,startedAt,consent=false,archive=null,phase='new',busy=false,noticeTimer;
const W=()=>s.world;
const district=districtUI({$,W,s,act,reset,close,room,talk,travel,notice,panel,btn,group,line,heading});
const coat=n=>{
  s.coat=n;
  const g=$('avatar').getContext('2d');
  g.clearRect(0,0,144,144);
  actor(g,n,72,134,122);
  for(const b of $('colors').children)b.setAttribute('aria-pressed',+b.dataset.coat===n);
};
for(const b of $('colors').children)b.onclick=()=>coat(+b.dataset.coat);
coat(0);
$('name').oninput=()=>$('name').setCustomValidity('');
$('start').onsubmit=e=>{
  e.preventDefault();
  const nickname=$('name').value.trim();
  if(!nickname){
    $('name').setCustomValidity(t('起一个小镇昵称吧','Pick a nickname'));
    $('name').reportValidity();return;
  }
  id=randomId();startedAt=new Date().toISOString();s.name=nickname;
  consent=$('start').elements.consent.value==='yes';
  reset();engine.begin();$('welcome').hidden=true;$('intro').hidden=false;
  $('stage').scrollIntoView({block:'nearest'});
  $('world').focus({preventScroll:true});
};
function ready(){
  $('intro').hidden=true;$('hud').hidden=false;
  s.mode='play';s.zoom=1;fitTown();
  portrait($('cat').querySelector('canvas'));
  hud();$('world').focus({preventScroll:true});
  if(phase==='new')notice(t('从家门口往下走就能出海，也可以点右边的群岛海图。','Walk south from home to sail, or tap the sea chart.'),4800);
}
function hud(){
  const update=(key,val)=>{if($(key).textContent!==val)$(key).textContent=val};
  const here=siteAt(W().pos),who=engine.closest();
  const fmt=n=>String(Math.floor(n)).padStart(2,'0');
  update('day',t('第 '+W().day+' 天','Day '+W().day));
  update('cash',String(W().shells));
  $('route').classList.toggle('available',W().die!==-1);
  update('clock',fmt(s.minute/60)+':'+fmt(s.minute%60));
  update('place',places[here]||placeName(W().pos));
  compass($('radar'),W(),s.trail);
  const cache=cacheAt(W().pos);
  update('interact',s.routing?t('停下 · 还剩 '+s.trail.length+' 步','Stop · '+s.trail.length+' left'):cache&&!W().finds[keyOf(cache)]?t('打开宝箱','Open chest'):here>=0?t('进入','Enter ')+places[here]:who>=0?
    t('找','Talk to ')+people[who]:t('和 Sam 玩','Play with Sam'));
  $('compare').hidden=!['control','read','wake','saved'].includes(phase);
  update('compare',phase==='saved'?t('重启小镇','Restart town'):phase==='read'?t('本局回顾','Review'):t('读取存档','Load save'));
}
function notice(message,ms=2500){
  clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,ms);
}
function panel(title,html,kind=''){
  engine.cancel();$('notice').hidden=true;
  sheet.className=kind;
  $('panel').innerHTML='<header><h2 id="sheet-title">'+title+'</h2>'+
    '<button data-do="close" aria-label="'+t('关闭','Close')+'">'+svg('close')+'</button></header>'+html;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  const el=sheet.querySelector('.primary, [autofocus]')||sheet.querySelector('button');
  el.focus({preventScroll:true});
}
function close(){
  if(busy)return;
  if(W().inside>=0)act('exit',W().inside);
  sheet.close();hud();$('world').focus({preventScroll:true});
}
sheet.oncancel=e=>{e.preventDefault();close()};
sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
function explore(){
  const pos=W().pos,c=cacheAt(pos);
  if(!c||W().finds[keyOf(c)])return;
  act('explore',...pos);s.pulse=1;notice(discovery(pos),3300);
}
function comeHome(){
  close();act('ferry');reset(W(),s.minute);hud();engine.redraw();
  notice(t('已和 Sam 一起回家。游戏日期和物品不变。','Home with Sam. Same day, same supplies.'));
}
function voyage(i){
  if(!i.kind){travel(home);return}
  close();
  engine.go([i.x,i.z],()=>{
    notice(zoneName(i)+(W().finds[keyOf(i)]?t(' · 欢迎回来',' · Welcome back'):
      t(' · 点「打开宝箱」',' · Tap Open chest')));
  });
  notice(t('前往','Heading to ')+zoneName(i)+t('，随时可以改道。',' · Steer to change course.'));
}
const offsets=[[0,-1],[-1,0],[1,0],[0,1]];
function map(town=false){
  const w=W(),i=at(w.pos);
  const grid=places.map((label,j)=>btn('go',label+'<small>'+
    (siteAt(w.pos)===j?t('在这里','Here'):w.marks[j]?'✦':w.visits[j]?'✓':'↗')+'</small>',j)).join('');
  const jump=siteAt(w.pos)===home?'':btn('ferry',svg('boat')+t('立即返家','Return home'));
  const exits=offsets.map(([u,v],idx)=>btn('sailTo',['↑ ','← ','→ ','↓ '][idx]+zoneName(island(i.a+u,i.b+v)),idx)).join('');
  panel(town?t('镇内地图','Town map'):t('群岛海图','Sea chart'),
    group(btn(town?'map':'townMap',town?t('看群岛','See islands'):t('镇内地图','Town map'))+jump)+
    (town?'<canvas id="atlas"></canvas>'+line(t('点名字去镇内的地点。拖动地图可旋转。','Tap a name to visit. Drag to rotate.')):
      '<canvas id="chart" width="810" height="810"></canvas>'+
      line(t('点岛屿自动前往，按方向键改道。海图会随你移动，金色箭头指向家。','Tap an island to travel. Steer to change course. The chart moves with you. Gold points home.'))+
      '<div class="seaExits">'+exits+'</div>')+
    '<div class="destinations">'+grid+'</div>','map');
  if(town)atlas($('atlas'),travel,w,places,s.cat,s.minute);
  else chart($('chart'),w,voyage);
}
function travel(i){
  close();engine.go(nodes[i],()=>enter(i));
}
const item=(n,action,label)=>btn(action,'<canvas data-thing="'+n+'" width="80" height="80"></canvas>'+label,n,'thing');
function paintItems(){
  for(const c of sheet.querySelectorAll('[data-thing]'))c.getContext('2d').drawImage(icon(+c.dataset.thing),0,0);
}
function bag(){
  const items=things.map((label,n)=>{
    const loc=W().items[n];
    return item(n,loc===pocket?'near':'find',label+'<small>'+owner(loc)+(loc===pocket?'':' ↗')+'</small>');
  }).join('');
  panel(t('背包与物件','Bag & belongings'),line(t('点物件去找它。随身的物件可以在屋里放下，或送给邻居。',
    'Tap an item to visit its location. Leave carried items indoors or give them to a neighbour.'))+group(items));
  paintItems();
}
function enter(i){
  act('enter',i);room();
}
function room(message=''){
  const i=W().inside;
  const stock=things.map((label,j)=>W().items[j]===i?item(j,'take',t('拿起','Take ')+label):
    W().items[j]===pocket?item(j,'drop',t('放下','Leave ')+label):'').join('');
  const local=i>=4&&i<=6?btn('talk',t('和'+people[i-4]+'聊天','Talk to '+people[i-4]),i-4):'';
  panel(places[i],'<canvas id="inside" width="960" height="480"></canvas>'+
    line(message||atmosphere[i])+group(btn('act',acts[i],i,'primary')+local+btn('sam',t('叫 Sam','Call Sam')))+
    district.activities(i)+(stock?group(stock):'')+btn('close',t('回到街上','Back outside'),0,'quiet'),'room');
  interior($('inside'),i,W(),s.coat);paintItems();
}
let companion;
const back=()=>W().inside>=0?btn('room',t('回到','Back to ')+places[W().inside]):btn('close',t('继续散步','Keep walking'));
function talk(i,message=''){
  companion=i;
  const items=things.map((label,j)=>W().items[j]===pocket?item(j,'gift',t('送出','Give ')+label):
    W().items[j]===10+i?item(j,'return',t('拿回','Take back ')+label):'').join('');
  panel(people[i],'<div class="chat"><canvas id="friend" width="144" height="166"></canvas>'+
    line(message||t('“'+esc(s.name)+'，'+(W().talks[i]?'又见面了！':'你好呀！')+'”',
      '“'+(W().talks[i]?'Nice to see you again, ':'Hey, ')+esc(s.name)+'!”'))+'</div>'+
    group(btn('topic',t('聊聊今天','About today'),0,'primary')+btn('topic',t('聊聊小镇','About town'),1))+
    district.invitation(i)+(items?group(items):'')+back());
  actor($('friend').getContext('2d'),i+4,72,154,136);paintItems();
}
function sam(){
  const habit=W().habit;
  panel('Sam','<div class="chat"><canvas id="kitty" width="312" height="281"></canvas>'+
    line(habit<0?t('挑一个你们的暗号。下次再见，Sam 还会照做吗？','Pick a secret signal. Will Sam do it again next time?'):
      t('你们的暗号','Your signal')+' · '+tricks[habit])+'</div>'+
    group(tricks.map((v,i)=>btn('signal',v,i,habit===i?'chosen':'')).join(''))+
    district.forage()+group(btn('paw',t('一起留个爪印','Leave a paw print together')))+
    group(btn('play',habit<0?t('打招呼','Say hi'):t('发暗号','Use signal'),0,'primary')+back()));
  portrait($('kitty'));
}
function playWithCat(){
  act('sam',W().habit);s.pulse=1;
  const message=describe(W().events.at(-1));
  close();notice(message);
}

function traces(w){
  const items=things.map((label,i)=>'<li>'+label+'<b>'+owner(w.items[i])+'</b></li>').join('');
  const lights=places.filter((_,i)=>w.marks[i]).join(' / ');
  const steps=w.events.filter(e=>e[1]==='walk').length;
  return '<ul class="traces">'+items+'<li>Sam<b>'+(tricks[w.habit]||t('还没有暗号','No signal'))+'</b></li>'+
    '<li>'+t('和 Sam 留下的爪印','Paw prints with Sam')+'<b>'+w.paws.length+'</b></li>'+
    '<li>'+t('群岛宝箱','Island chests')+'<b>'+Object.keys(w.finds).length+'</b></li>'+district.summary(w)+'<li>'+t('亮起的串灯','Lights')+'<b>'+(lights||'—')+'</b></li></ul>'+
    line(t('走过 '+steps+' 步，进过 '+w.visits.filter(Boolean).length+' 个地点，聊过 '+w.talks.reduce((a,b)=>a+b,0)+' 次。',
    steps+' steps · '+w.visits.filter(Boolean).length+' places visited · '+w.talks.reduce((a,b)=>a+b,0)+' conversations.'));
}
function entries(events,hidden=W().hidden,plans=W().meetings){
  const lines=[];
  let steps=0,last;
  function flush(){
    if(!steps)return;
    const label=places[siteAt(last)]||placeName(last);
    lines.push(t('走了 '+steps+' 步，到达','Walked '+steps+' steps to ')+label);steps=0;
  }
  for(const e of events){
    if(e[1]==='walk'){steps++;last=e.slice(2);continue}
    flush();
    if(e[1]==='invite'&&hidden[e[2]]&&plans[e[2]]===e[3])continue;
    const text=describe(e)||story(e)||logLine(e);
    if(text)lines.push(text);
  }
  flush();
  return lines.length?'<ol class="entries">'+lines.map(v=>'<li>'+v+'</li>').join('')+'</ol>':
    line(t('还没有留下足迹。','No footsteps yet.'));
}
function journal(){
  panel(t('我的手记','My journal')+' · '+esc(s.name),traces(W())+entries(W().events)+
    group((phase!=='new'?btn('wake',t('读档与对照','Save & comparison')):'')+
    (phase==='read'?btn('review',t('本局回顾','Review')):'')+btn('close',t('继续探索','Keep exploring'),0,'primary')));
}
function digest(hex){
  return '<div class="hash">SHA-256<code>'+hex+'</code></div>';
}
const status=()=>({
  off:t('仅本地保存。不会发送新数据。','Local only. No new data will be sent.'),
  unconfigured:t('尚未上传。没有接收地址，已在本机排队。','Not uploaded. No receiver configured. Queued locally.'),
  sending:t('正在上传…','Sending…'),sent:t('已上传。','Uploaded.'),
  pending:t('尚未上传，已在本机排队。下次联网或打开时重试。','Not uploaded. Queued for retry when online or on next visit.')
})[vault.uploadStatus(id)];
const storage=()=>vault.ephemeral(id)?
  t('浏览器无法写入本地存储。存档和队列只留在本页内存，刷新或关闭后会丢失。',
    'Storage unavailable. Save and queue are in memory only. Reloading or closing this tab will lose them.'):
  t('已存入本机浏览器。','Saved in this browser.');
addEventListener('uploadstatus',()=>{if($('upload'))$('upload').textContent=status()});
async function save(){
  if(W().inside>=0){
    panel(t('未能保存','Save failed'),line(t('先回到街上再保存','Go back outside before saving.'))+
      group(btn('room',t('返回屋里','Back to room'))+btn('close',t('回到街上','Back outside'),0,'primary')));
    return;
  }
  engine.cancel();busy=true;$('save').disabled=true;
  try{
    // A subsequent day has its own revision history and never overwrites the comparison.
    const next=phase==='new'?id:randomId();
    const data={schema:'reme.tidehaven.save.v1',source:'synthetic_game',roundId:next,name:s.name,coat:s.coat,
      events:W().events,minute:Math.floor(s.minute),startedAt,savedAt:new Date().toISOString()};
    const hex=await vault.seal(data);
    id=next;
    vault.saved(id,consent,matchMedia('(pointer: coarse)').matches?'mobile':'desktop',lang);
    phase='saved';
    panel(t('这一段已保存','Day saved'),
      line(esc(s.name)+' · '+storage())+traces(W())+digest(hex)+
      '<p id="upload">'+status()+'</p>'+line(note)+
      group(btn('restart',t('重启小镇','Restart town'),0,'primary')+btn('stay',t('继续逛逛','Stay here'))));
  }catch{
    panel(t('未能保存','Save failed'),line(t('请在 HTTPS 或本机安全页面中重试，当前游戏还在。','Retry over HTTPS or localhost. Your game is still open.')));
  }finally{busy=false;$('save').disabled=false}
}
const restartKey='reme.play.v1.restarting';
function restart(){
  close();$('dark').hidden=false;$('hud').hidden=true;
  const old=id;
  setTimeout(()=>{
    if(!vault.ephemeral(old)){
      try{
        sessionStorage.setItem(restartKey,old);
        location.reload();return;
      }catch{/* Recreate the town without reloading if storage is blocked. */}
    }
    awake(old);
  },matchMedia('(prefers-reduced-motion: reduce)').matches?520:1220);
}
function clearWorld(){
  archive=null;reset();
  const profile=vault.latest();
  const same=profile?.id===id;
  s.name=same&&typeof profile.name==='string'?profile.name.slice(0,16):t('旅人','Traveler');
  s.coat=same&&[0,1,2,3].includes(profile.coat)?profile.coat:0;
  startedAt=new Date().toISOString();consent=vault.record(id)?.consent===true;
}
function awake(savedId){
  id=savedId;phase='wake';clearWorld();
  $('dark').hidden=true;$('welcome').hidden=true;
  ready();engine.redraw();wake();
}
function wake(error=false){
  const profile=vault.latest();
  const offer=!error&&profile?.id===id&&profile.hasPlans===true;
  panel(t('在家门口醒来','Wake up at home'),line(error?
    t('存档校验失败，没有应用任何记录。你仍然可以在空白小镇醒来。','Save verification failed. No records applied. You can still wake up without them.'):
    t('昵称和外套保留。读取会用存档替换眼前的世界。也可以先不读，去看看那些痕迹还在不在。','Keep your nickname and outfit either way. Load to replace this world, or start fresh and look for the traces you left.'))+
    group(btn('read',t('读取存档','Load save'),0,'primary')+btn('control',t('不读取，直接醒来','Wake without loading')))+
    (!offer?'':btn('partial',t('读档，但隐去手记中的约定','Load with plans hidden'))+
      line(t('建筑和邻居的记录仍在。可以向邻居问回约定。','Buildings and neighbours keep their records. Ask around to recover plans.')))+
    (error?btn('new',t('再玩一局','Play again')):''));
}
async function load(partial=false){
  busy=true;
  let verified;
  try{
    verified=await vault.openSave(id);
  }catch{
    vault.decide(id,'read','failed');wake(true);return;
  }finally{busy=false}
  const {data,world,digest:hex}=verified;
  // A verified reconstruction and the mutable, explorable town must not share arrays.
  archive={data,world:JSON.parse(JSON.stringify(world)),hex};
  reset(world,data.minute);s.name=data.name;s.coat=data.coat;startedAt=data.startedAt;
  partial=partial&&world.meetings.some(Boolean);
  if(partial)act('veil');
  archive.partial=partial;
  phase='read';vault.decide(id,'read','verified');
  if(partial)vault.decide(id,'plans','hidden');
  close();engine.redraw();ask();
}
function control(){
  vault.decide(id,'control',true);clearWorld();phase='control';close();engine.redraw();
  notice(t('这次没有读取。随时点「读取存档」找回痕迹。','No records loaded. Tap Load save to restore traces.'),4200);
}
function ask(){
  panel(question,(archive?.partial?line(W().hidden.some(Boolean)?
    t('手记里缺了约定。找头顶带 ! 的邻居交谈，或自己去赴约。','Plans are missing. Ask neighbours marked ! or find the meeting yourself.'):
    t('这份手记里没有待找回的约定。','No missing plans in this journal.')):'')+line(t('摘要一致，已读回 '+esc(s.name)+' 的记录。你可以先去看看，也可以现在回答。这里没有标准答案。',
    'Verified and restored the records of '+esc(s.name)+'. Explore first or answer now. No right or wrong answer.'))+
    '<div class="answers">'+choices.map((label,i)=>btn('answer',label,i)).join('')+'</div>'+
    group(btn('close',t('先看看小镇','Explore first'),0,'primary')+btn('review',t('本局回顾','Review'))));
}
function review(){
  const m=vault.record(id),a=archive;
  if(!a||!m){wake(true);return}
  const masked=a.partial?{...a.world,hidden:a.world.meetings.map((v,i)=>v===W().meetings[i]&&W().hidden[i])}:a.world;
  panel(t('本局回顾','Day in review'),
    line(esc(a.data.name)+' · '+t('摘要一致，已读回','Verified & loaded')+
      (m.noRead?t(' · 也试过不读档醒来',' · Also tried waking without loading'):''))+
    heading(question)+line(choices[values.indexOf(m.judgment)]||t('还没有回答','Not answered'))+
    group(btn('ask',m.judgment?t('改变判断','Change answer'):t('说说我的判断','Answer'))+
      btn('control',t('不读取，直接醒来','Wake without loading')))+
    (a.partial?group(btn('read',t('放弃当前进度，重新完整读档','Discard changes & reload all'))):
      a.world.meetings.some(Boolean)?btn('partial',t('重新读档并隐去约定','Reload with plans hidden')):'')+
    heading(t('你做过的事','Your day'))+entries(a.data.events,masked.hidden,masked.meetings)+
    heading(t('保存并重现的痕迹','Saved and restored'))+traces(masked)+
    line(t('还原了衣着、时间和位置。存档之后做的事没有写入这份存档。','Outfit, time and location restored. Later actions are outside this save.'))+
    digest(a.hex)+heading(t('没能重现的','What didn’t return'))+
    line(t('当时的心情、犹豫和想法没有记进游戏。这里保存和读取的是游戏里的合成记录，不能说明人的记忆或身份能否延续。',
      'Your feelings, hesitation and thoughts were not recorded. Saving and loading synthetic game records cannot tell us whether human memory or identity can persist.'))+
    heading(t('数据选择','Your data'))+line(privacy)+
    line(t('改变选择会影响后续发送，已发送的内容无法从本机撤回。','Changing your choice affects future uploads. It cannot undo completed uploads.'))+
    '<p id="upload" aria-live="polite">'+status()+'</p>'+btn('permission',m.consent?t('改为仅本地保存','Switch to local only'):t('同意上传','I agree to upload'))+
    line(note)+group(btn('close',t('留在小镇','Stay in town'),0,'primary')+btn('new',t('再玩一局','Play again'))));
}
function newRound(){
  close();phase='new';archive=null;reset();s.mode='welcome';s.zoom=0;s.name='';
  $('start').reset();coat(0);$('resume').hidden=false;
  $('hud').hidden=true;$('welcome').hidden=false;
  $('stage').scrollIntoView({block:'start'});
}
const actions={
  ...district.actions,
  close,save,restart,stay:close,map:()=>map(),townMap:()=>map(true),ferry:comeHome,bag,sam,journal,room:()=>room(),
  sailTo:k=>{const [u,v]=offsets[k],i=at(W().pos);voyage(island(i.a+u,i.b+v))},
  interact:engine.interact,go:travel,
  near:()=>{
    const i=siteAt(W().pos);
    if(i<0)map();else enter(i);
  },
  find:j=>{const loc=W().items[j];travel(loc>=10?loc-6:loc)},
  act:i=>{act('act',i);room(acts[i]+t('。彩灯亮起来了。',' · The lights are on.'))},
  take:j=>{act('take',j,W().inside);room(describe(W().events.at(-1)))},
  drop:j=>{act('drop',j,W().inside);room(describe(W().events.at(-1)))},
  talk:i=>talk(i),topic:k=>{act('talk',companion,k);talk(companion,'“'+chat[companion][k]+'”')},
  gift:j=>{act('gift',j,companion);talk(companion,t('“谢谢你！我会收好'+things[j]+'。”','“Thank you! I’ll keep it safe.”'))},
  return:j=>{act('return',j,companion);talk(companion,t('“拿好，下次再见。”','“Here you go! See you soon.”'))},
  play:playWithCat,signal:i=>{act('habit',i);playWithCat()},
  paw:()=>{act('paw',...W().pos);s.pulse=1;close();notice(t('路上多了一个爪印。','A paw print on the path.'))},
  wake:()=>phase==='saved'?restart():phase==='read'?review():phase==='control'?load():wake(),
  read:()=>load(),partial:()=>load(true),control,ask,review,
  answer:i=>{vault.decide(id,'judgment',values[i]);review()},
  permission:()=>{
    consent=!vault.record(id).consent;vault.permission(id,consent);
    const scroll=sheet.scrollTop;
    review();sheet.scrollTop=scroll;
  },
  new:newRound
};
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-do]');
  if(!b||busy||s.mode!=='play')return;
  actions[b.dataset.do](Number(b.dataset.i||0));
});
$('resume').onclick=()=>{
  const latest=vault.latest();
  if(latest?.id)awake(latest.id);
  else $('resume').hidden=true;
};
let boot;
try{
  boot=sessionStorage.getItem(restartKey);
  sessionStorage.removeItem(restartKey);
}catch{}
if(boot&&vault.latest()?.id===boot)awake(boot);
