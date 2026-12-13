import {recall} from './reader.mjs';
import {digest} from '../../room/memory.mjs';
import {pairs} from '../trust/reader.mjs';
import {quay} from './quay.mjs';

const seal='7f6ee6c73743185bfd8898cdc2fd11d609990c9bfa2ca87fe8e495e54108438c';
const $=id=>document.getElementById(id),set=(id,text)=>{$(id).textContent=text};
const el=(tag,text,cls='')=>{const node=document.createElement(tag);node.textContent=text;node.className=cls;return node};
const ensure=x=>{if(!x)throw Error('verification failed')};
const q=new URLSearchParams(location.search),en=q.get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const people=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const objects=t(['杯子','台灯','盆栽','书本'],['Cup','Lamp','Plant','Book']);
const names=x=>people[x]??t('不选','No choice');
if(en){
  document.documentElement.lang='en';document.title='sam · Records after five cold reads · RE:ME';
  for(const n of document.querySelectorAll('[data-en]'))n.textContent=n.dataset.en;
  for(const n of document.querySelectorAll('[data-label]'))n.setAttribute('aria-label',n.dataset.label);
  $('conflictLink').href='../conflict/?lang=en';
  $('home').href='../../../en.html';$('town').href='../?lang=en';$('graft').href='../graft/?lang=en';
  set('lang','中文');
}
const model=quay($('quay'));
$('out').onclick=()=>model.zoom(.86);
$('in').onclick=()=>model.zoom(1.16);
$('reset').onclick=model.reset;
const buttons=id=>Array.from($(id).querySelectorAll('button'));
const dates=[80,88,96,104,112,120];
let day=dates.includes(+q.get('day'))?+q.get('day'):120;
let batch=q.get('batch')==='r'?'r':'i', time=q.get('time')==='then'?'then':'now';
let mode=buttons('modes').find(b=>b.value===q.get('mode'))?.value??'mix';
let reply,epoch=0,slot=0;
const control=()=>!['mix','b'].includes(mode);

for(const date of dates){
  const b=el('button','D'+date);b.value=String(date);
  b.onclick=()=>{day=date;if(control())mode='mix';time='now';load()};
  $('days').append(b);
}
for(const b of buttons('batch'))b.onclick=()=>{batch=b.value;slot=0;load()};
for(const b of buttons('modes'))b.onclick=()=>{mode=b.value;load()};
for(const b of buttons('time'))b.onclick=()=>{if(reply){time=b.value;sync();display()}};
function sync(){
  const query=new URLSearchParams({batch,day,mode,time});
  if(en)query.set('lang','en');
  history.replaceState(null,'','?'+query);
  if(en)query.delete('lang');else query.set('lang','en');
  $('lang').href='?'+query;
  for(const [id,v] of [['batch',batch],['days',day],['modes',mode],['time',time]]){
    for(const b of buttons(id))b.setAttribute('aria-pressed',String(b.value===String(v)));
  }
}

function pick(i,a,b,brief){
  const line=el('div','','pick'),desc=el('span','');
  const pair=pairs[i%3].map(names).join(t(' 或 ',' or '));
  desc.append(el('small','#'+String(i+1).padStart(2,'0')),(brief?'':objects[Math.floor(i/3)]+' · ')+pair);
  line.append(desc,el('strong',a===b?names(a):names(a)+' → '+names(b),a===b?'':'change'));
  return line;
}

function select(index){
  slot=index;
  const who=batch==='i'?0:1,d=(batch==='i'?44:62)+4*index;
  const source=row=>row?(row[4]?t('守约','Kept'):t('失约','Missed'))+' · '+
    (row[5]?t('愉快','Pleasant'):t('不愉快','Unpleasant')):t('无记录','No record');
  const local=reply.seen[(d-1)*3+who];
  $('detailRow').replaceChildren(el('span',t('第 '+d+' 天','Day '+d)+' · '+people[who]+' · '+objects[local[2]]),
    el('span',t('B 亲见 · ','B saw · ')+source(local)),el('span',t('A 导入 · ','From A · ')+source(reply.imported[index])));
  buttons('slots').forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
}
function display(){
  const {used,personal,combined}=reply[time];
  const stored=reply.imported.length;
  const [r,item]=batch==='i'?[0,3]:[1,1];
  const before=personal.scores[item][r],after=combined.scores[item][r];
  set('clock','D'+reply.day);
  const n=(reply.day-80)/8;
  set('power',n?t('第 '+n+' 次重启','Restart '+n):t('交接起点','Handoff'));
  set('source',t('亲见 '+reply.seen.length+' · 转述 '+reply.hearsay.length,
    reply.seen.length+' seen · '+reply.hearsay.length+' heard'));
  for(const [id,val] of [['stored',stored],['used',used.length]]){
    $(id).replaceChildren(String(val),el('small',' / 5'));
  }
  set('subject',people[r]+t('守约次数',' · Promises kept'));
  set('counts',(before===after?'':before+' → ')+after+' / 10');
  $('picks').replaceChildren();
  $('all').replaceChildren();
  let diff=0;
  combined.choices.forEach((answer,i)=>{
    const old=personal.choices[i];
    if(answer!==old)diff++;
    if(Math.floor(i/3)===item&&pairs[i%3].includes(r))$('picks').append(pick(i,old,answer,true));
    $('all').append(pick(i,old,answer,false));
  });
  set('summary',t('查看全部 12 道选择 · '+diff+' 道因导入而改变',
    'All 12 choices · '+diff+' changed by the import'));
  let text;
  if(mode==='undo')text=t('已撤回导入片段。后来新增的 120 条亲见仍在，整片与从未导入的 B 一致。',
    'Import removed. All 120 new observations remain. This image matches B without the import.');
  else if(mode==='b')text=t('这份 B 从未接收 A 的片段。它和接收过片段的 B 经历了相同的新事件。',
    'This B never received A’s records. Both versions lived through the same new events.');
  else if(time==='then')text=t('仍从第 '+day+' 天的冷片读。只取截至第 80 天的记录，重建当时的选择。',
    'Still reading the day '+day+' image. Only records up to day 80 enter this decision.');
  else if(!used.length)text=t('五次记录都还在，只是已经排到最近十次之外。点「查第 80 天记录」再看。',
    'All five are still stored, but none is in the last ten. Try “Read day 80”.');
  else text=t('这次用到其中 '+used.length+' 条。'+(diff?'有 '+diff+' 道选择跟着改变。':'守约次数变了，借给谁没变。'),
    used.length+' records count today. '+(diff?diff+' of 12 choices changed.':'The total changed, but the choices stayed the same.'));
  set('explain',text);
  const active=[];
  $('slots').replaceChildren();
  for(let j=0;j<5;j++){
    const d=(batch==='i'?44:62)+j*4,live=used.includes(d);
    const btn=el('button','',live?'live':'');
    btn.append(el('b','D'+d),el('span',!stored?t('无导入','Absent'):live?t('在用','In use'):t('已保存','Stored')));
    btn.onclick=()=>select(j);
    if(live)active.push(j);
    $('slots').append(btn);
  }
  select(slot);
  $('result').hidden=false;
  model.set(batch==='r',active,stored>0);
}
async function bytes(url){
  const res=await fetch(url);
  ensure(res.ok);
  return new Uint8Array(await res.arrayBuffer());
}
async function openImage(k,d,m){
  const raw=await bytes('log/receipt.json');
  ensure(await digest(raw)===seal);
  const receipt=JSON.parse(new TextDecoder().decode(raw));
  ensure(receipt.source==='synthetic');
  const key=k+(m==='b'?'b':'mix');
  const step=['b','mix'].includes(m)?String(d):m;
  const trace=receipt.steps[key], {run,delivery}=trace[step];
  const fileDate=m==='stale'?112:d;
  const path=m==='undo'?'log/'+k+'undo':fileDate===80?'../graft/log/'+key:'log/'+key+fileDate;
  const zipped=await bytes(path+'.bin');
  const stream=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
  const image=new Uint8Array(await new Response(stream).arrayBuffer());
  if(run)ensure(run.power.off_ns>=5000000000&&run.cmp===0&&run.image===delivery.pin);
  if(m==='flip')image[4096]^=1;
  ensure(await digest(image)===delivery.input);
  const fault=m==='flip'||m==='stale';
  let answer=null;
  try{answer=await recall(image,delivery.pin)}
  catch(e){if(!fault||e.message!=='integrity')throw e}
  if(fault)ensure(!answer&&delivery.exit!==0&&delivery.pin===trace['120'].run.image&&delivery.input!==delivery.pin);
  else ensure(answer.day===d&&delivery.exit===0);
  const out=new TextEncoder().encode(answer?JSON.stringify(answer)+'\n':'');
  ensure(out.length===delivery.stdout_bytes&&await digest(out)===delivery.reply);
  if(m==='undo'){
    const ref=receipt.steps[k+'b']['120'].delivery;
    ensure(delivery.input===ref.input&&delivery.reply===ref.reply);
  }
  return {answer,run,delivery};
}
function clear(){
  reply=null;
  $('result').hidden=$('proof').hidden=true;
  $('loading').hidden=false;
  for(const id of ['stored','used','all','summary','explain','slots','detailRow','source','clock','picks','subject','counts','measurement','hashes'])$(id).replaceChildren();
}
async function load(){
  const ticket=++epoch;
  if(control())day=120;
  const height=$('result').offsetHeight;
  sync();clear();
  if(height)$('loading').style.minHeight=height+'px';
  set('loading',t('正在核验冷片与封存答复…','Verifying image and sealed reply…'));
  try{
    const {answer,run,delivery}=await openImage(batch,day,mode);
    if(ticket!==epoch)return;
    $('loading').style.minHeight='';
    reply=answer;
    if(reply){
      display();$('loading').hidden=true;
    }else set('loading',mode==='flip'?t('拒读。副本翻了一位，未输出选择。','Rejected. A bit flipped. No choices emitted.'):
      t('拒读。收到第 112 天的旧片，无法冒充第 120 天。未输出选择。','Rejected. Day 112 cannot stand in for day 120. No choices emitted.'));
    const label=run?t('本次写入 · 模拟断电下限 5 秒 · 计时 ','This write · Simulated minimum 5 s · Recorded ')+
      (run.power.off_ns/1e9).toFixed(9)+' s · cmp '+run.cmp:
      day===80?t('沿用原冷片，未新增断电。','Existing cold image. No new power cycle.'):
      t('在投送时测试拒读，未新增写入。','Delivery fault. No additional write.');
    set('measurement',label+' · stdout '+delivery.stdout_bytes+' B');
    for(const [name,val] of [[t('封存回执','Receipt'),seal],[t('预期整片','Expected image'),delivery.pin],
      [t('实收整片','Received image'),delivery.input],[t('答复','Reply'),delivery.reply]]){
      $('hashes').append(el('span',name),el('code',val));
    }
    $('proof').hidden=false;
  }catch{
    if(ticket!==epoch)return;
    $('loading').style.minHeight='';
    clear();set('loading',t('读取或核验失败，已停用展示。','Load or verification failed. Display disabled.'));
  }
}
load();
