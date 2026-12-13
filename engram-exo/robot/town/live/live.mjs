import {createHarbor} from '../harbor.mjs?v=reef1';
import {endpoint,verify,trip,moment} from './channel.mjs';

const $=id=>document.getElementById(id);
const en=new URLSearchParams(location.search).get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const names=t(['咖啡馆','灯塔','温室','图书馆','米拉家','阿洛家','诺瓦家','家','钟楼广场'],
 ['Café','Lighthouse','Greenhouse','Library','Mira’s','Arlo’s','Nova’s','Home','Clock plaza']);
const friends=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const objects=t(['杯子','台灯','盆栽','书本'],['cup','lamp','plant','book']);
const moods=t(['低落','紧张','安心','兴奋'],['Low','Tense','At ease','Excited']);
const feeling=(v,a)=>v===null||a===null?t('不确定','Unsure'):moods[2*v+a];
const met=x=>x?t('按时','on time'):t('迟到','late');
const pad=x=>String(x).padStart(2,'0');
const signed=x=>x>0?'+'+x:String(x);
const set=(id,x)=>{if($(id).textContent!==x)$(id).textContent=x};
const elem=(tag,s='',cls='')=>{const node=document.createElement(tag);node.textContent=s;node.className=cls;return node};
const pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(v));
const time=ms=>new Date(ms).toLocaleTimeString(en?'en-GB':'zh-CN',{hour12:false});
const harbor=createHarbor($('map'),i=>{set('detail',names[i]);$('detail').hidden=false});
if(en){
  document.documentElement.lang='en';document.title='Live simulation · Tidehaven · RE:ME';
  document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset.en);
  document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',e.dataset.label));
  for(const link of document.querySelectorAll('.townLabs a')){
    const u=new URL(link.href);u.searchParams.set('lang','en');link.href=u;
  }
  $('home').href='../../../en.html';$('lang').href='./';set('lang','中文');
  $('archive').href=$('back').href='../?day=1&lang=en';$('echo').href='../echo/?day=7&lang=en';$('labs').href='../?lang=en#labs';
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let feed,journey,anchor,frame,timer,active,lastDraw=-Infinity,lastRead=0;
let follow=false,trace=true,labels=false,still=reduced.matches,filtered=false,expanded=false,connected=false;
function report(){
  const {visits,plan}=feed;
  const changed=plan.who!==plan.neutral;
  set('count','#'+(feed.slot-feed.birth+1));
  set('stamp',t('服务器更新 ','Server update ')+time(feed.savedAt));
  set('policy',plan.explore?t('自由探索','Exploring'):changed?t('合成读数改变了选择','Readouts changed it'):t('选择一致','Same choice'));
  $('policy').classList.toggle('changed',changed);
  const pair=[[t('只看履约','Past returns'),plan.neutral],[t('加入合成读数','With readouts'),plan.who]];
  $('decision').replaceChildren(...pair.map(([label,who])=>{
    const el=elem('div');el.append(elem('small',label),elem('strong',friends[who]));return el;
  }));
  const ref=plan.options.find(o=>o.who===plan.neutral);
  const selected=plan.options.find(o=>o.who===plan.who);
  let why=t('这次两种算法选了同一个人。','Both rules picked the same person.');
  if(plan.explore)why=t('这次是随机探索，暂时不按过去的经历排名。','This is a random exploration. Past encounters do not determine this choice.');
  else if(changed){
    const o=selected.affect>0?selected:ref;
    why=t('读取第 '+o.prior+' 次和'+friends[o.who]+'的合成记录，读数贡献 '+signed(o.affect)+' 分。',
      'Reading record #'+o.prior+' with '+friends[o.who]+' contributed '+signed(o.affect)+' to this choice.');
  }else if(!plan.options.some(o=>o.prior))why=t('这件物品暂时没有可参考的记录，按本次抽签顺序选择。','No past record for this item yet. A draw breaks the tie.');
  set('whyNow',why);
  $('options').replaceChildren(...plan.options.map(o=>{
    const box=elem('div','','option'+(o.who===plan.who?' chosen':''));
    const left=elem('div');
    let memory=t('暂无这件物品的经历','No encounter for this item');
    if(o.prior)memory='#'+o.prior+' · '+met(o.met)+' · '+t('读数','Readout ')+feeling(o.v,o.a);
    left.append(elem('b',friends[o.who]),elem('small',memory));
    box.append(left,elem('span',plan.explore?'—':signed(o.fact+o.affect)));
    return box;
  }));
  const last=visits.at(-1);
  if(last){
    const [n,who,item,m,v,a]=last;
    set('last','#'+n+' · '+friends[who]+' · '+objects[item]+' · '+met(m)+' · '+feeling(v,a));
  }else set('last',t('第一场约定正在进行。','The first appointment is underway.'));
  const shifts=visits.filter(r=>r[1]!==r[6]).length;
  set('summary',t('最近 '+visits.length+' 次见面中，加入合成读数后选了不同的人共 '+shifts+' 次。下方是见面时的记录。',
    'Synthetic readings changed the choice in '+shifts+' of the last '+visits.length+' encounters. These are the original reports.'));
  const rows=visits.slice().reverse().filter(r=>!filtered||r[1]!==r[6]);
  $('events').replaceChildren(...rows.slice(0,expanded?48:6).map(([n,who,item,m,v,a,neutral])=>{
    const row=elem('div','','event');
    const changed=neutral!==who;
    row.append(elem('small','#'+n),elem('b',changed?friends[neutral]+' → '+friends[who]:friends[who],changed?'changed':''),
      elem('span',objects[item]+' · '+met(m)),elem('span',feeling(v,a),'mood mood'+(2*v+a)));
    return row;
  }));
  if(!rows.length)$('events').append(elem('p',t('暂时没有符合条件的相遇。','No matching encounters yet.')));
  $('more').hidden=rows.length<=6;
  $('more').setAttribute('aria-expanded',String(expanded));
  set('more',expanded?t('收起','Show less'):t('展开更多','Show more'));
  set('receipt',t('模拟开始于 ','Started ')+new Date(feed.birth*60000).toLocaleString(en?'en-GB':'zh-CN')+
      t(' · 本次补算 ',' · Missed steps recovered ')+feed.caughtUp);
  set('hash','SHA-256  '+feed.sha256);
}
function signal(kind){
  const caption={
    live:t('实时模拟中','Simulation running'),waiting:t('等下一次更新','Waiting for update'),
    stale:t('更新延迟','Delayed'),down:t('连接中断','Disconnected'),sync:t('正在同步','Syncing')
  }[kind];
  $('status').dataset.state=kind;set('status',caption);
  $('error').hidden=kind!=='down'&&kind!=='stale';
  if(!$('error').hidden)set('error',feed?t('画面已停在上一次核验的位置，正在自动重连。','Stopped at the last verified position. Reconnecting automatically.'):
     t('暂时无法取得实时模拟记录，正在重试。','Simulation data unavailable. Retrying automatically.'));
}
function paint(ts=performance.now()){
  if(!feed)return;
  const now=anchor+ts;
  const m=moment(feed,journey,now);
  const {phase,age,day,hour,mins,step,minutes,active:target}=m;
  const {item,who}=feed.plan;
  if(connected)signal(age>=80000?'stale':age>=60000?'waiting':'live');
  set('clock',t('第 '+day+' 天','Day '+day)+' · '+pad(hour)+':'+pad(mins));
  set('action',phase==='waiting'?t('正在等'+friends[who]+'归还'+objects[item],'Waiting for '+friends[who]+' to return the '+objects[item]):
      phase==='away'?t('正在前往'+names[item],'Heading to '+names[item]):t('去找'+friends[who]+'取回'+objects[item],'Meeting '+friends[who]+' for the '+objects[item]));
  set('journey',names[feed.from]+'  →  '+names[item]+'  →  '+names[4+who]);
  set('eta',!connected||age>=80000?t('已暂停','Paused'):m.remaining?t(m.remaining+' 秒后结算',m.remaining+'s to next visit'):t('等待服务器','Waiting for server'));
  $('progress').style.width=Math.min(100,age/600)+'%';
  harbor.draw({minutes,path:journey.path,step,trace,active:target,names,labels,blocked:null,
      walking:!still&&connected&&phase!=='waiting',delivery:false,finished:false,lamps:minutes>=1060?23:0});
}
function animate(ts){
  if(!connected||document.hidden)return;
  if(ts-lastDraw>=(still?1000:50)){
    lastDraw=ts;paint(ts);
    if(ts-lastRead>85000){signal('stale');return}
  }
  frame=requestAnimationFrame(animate);
}
function stop(){
  clearTimeout(timer);cancelAnimationFrame(frame);
  if(active)active.abort();
  active=null;connected=false;
}
async function sync(){
  stop();
  if(document.hidden)return;
  const controller=new AbortController();
  active=controller;
  const started=performance.now(),timeout=setTimeout(()=>controller.abort(),9000);
  let delay=7000;
  try{
    const response=await fetch(endpoint,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('unavailable');
    const message=await response.json(),end=performance.now();
    const next=await verify(message,feed);
    if(controller!==active)return;
    const changed=next.slot!==feed?.slot;
    feed=next;lastRead=end;
    anchor=message.now-(started+end)/2;
    journey=trip(feed);
    if(changed)report();
    $('session').hidden=false;$('loading').hidden=true;
    connected=true;paint();
    const age=anchor+end-feed.slot*60000;
    delay=age<60000?Math.max(2500,62500-age):age<80000?3500:15000;
    if(age<80000)frame=requestAnimationFrame(animate);
  }catch{
    if(controller!==active)return;
    connected=false;
    $('loading').hidden=true;signal('down');set('eta',t('已暂停','Paused'));
  }finally{
    clearTimeout(timeout);
    if(controller===active){
      active=null;
      timer=setTimeout(sync,delay);
    }
  }
}

$('detail').onclick=()=>$('detail').hidden=true;
$('follow').onclick=()=>{follow=!follow;pressed('follow',follow);harbor.follow(follow)};
$('zoomIn').onclick=()=>harbor.zoom(1.22);
$('zoomOut').onclick=()=>harbor.zoom(1/1.22);
$('reset').onclick=()=>{follow=false;pressed('follow',false);harbor.reset()};
$('trace').onclick=()=>{trace=!trace;pressed('trace',trace);if(connected)paint()};
$('labels').onclick=()=>{labels=!labels;pressed('labels',labels);if(connected)paint()};
$('still').onclick=()=>{still=!still;pressed('still',still);if(connected)paint()};
pressed('still',still);
$('filter').onclick=()=>{filtered=!filtered;pressed('filter',filtered);expanded=false;report()};
$('more').onclick=()=>{expanded=!expanded;report()};
$('expand').onclick=()=>{
  const on=document.querySelector('.viewer').classList.toggle('theater');
  document.body.classList.toggle('expanded',on);pressed('expand',on);
};
$('map').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();harbor.rotate(e.key==='ArrowLeft'?-.17:.17)}
};
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('expanded'))$('expand').click()});
function reconnect(){if(!document.hidden){signal('sync');sync()}}
document.addEventListener('visibilitychange',()=>document.hidden?stop():reconnect());
addEventListener('offline',()=>{stop();signal('down');set('eta',t('已暂停','Paused'));timer=setTimeout(sync,7000)});
addEventListener('online',reconnect);
addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
sync();
