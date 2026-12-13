import {digest} from '../../room/memory.mjs';
import {recall} from './reader.mjs';
import {diary} from './diary.mjs';

const receiptPin='4b8eec498d58f154db3b08fe629a7b7577c6a4b7446a5fe639e1a45921f99060';
const summaryPin='3a431e43a25a7683708ac04b68feb175a72c8d7223beeec3603e0ee0e56468f9';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),en=params.get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const modes=['original','swap','omit','facts'];
const names=t(['原样交接','交换感受','每组缺一次','只留事实'],['Original','Swap feelings','One missing','Facts only']);
const friends=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const items=t(['杯子','台灯','盆栽','书本'],['cup','lamp','plant','book']);
const moods=t(['低落','紧张','安心','兴奋'],['Low','Tense','At ease','Excited']);
const axes=t(['愉快度','激活度'],['Valence','Activation']);
const ends=t([['不愉快','愉快'],['低激活','高激活']],[['Unpleasant','Pleasant'],['Low','High']]);
const describe=t([
  'B 读取原始档案中这一天的合成标记。下方可查看同一个人归还同一件物品的四次记录。',
  '每组只交换两次归还结果相同的感受，再让 A 重新学习。其余日期也可能受到影响。',
  '每组抹去一天的感受，保留全部事实。B 在缺记录的那一天会停下，不借用另一天的感受。',
  '事件仍在，所有感受都已移除。B 不能根据是否按时猜感受。'
],[
  'B reads the labels for this day from the original archive. Compare four meetings with this person and object below.',
  'A relearns after swapping feelings on two days with identical outcomes per group. Other days can be affected.',
  'Remove the feelings for one day per group. B must not borrow a feeling from another day.',
  'All feelings were removed. The return time alone cannot supply a label.'
]);
const text=(id,s)=>$(id).textContent=s;
const el=(tag,s='')=>{const e=document.createElement(tag);e.textContent=s;return e};
const check=ok=>{if(!ok)throw Error('verification failed')};
const dayLabel=i=>t('第 '+(i+1)+' 天','Day '+(i+1));
const outcome=met=>met?t('按时','On time'):t('晚了','Late');
const mood=row=>row[3]===null||row[4]===null?
  (row[3]===row[4]?t('未知','Unknown'):t('不完整','Partial')):moods[2*row[3]+row[4]];
const mark=(btn,state)=>btn.setAttribute('aria-pressed',String(state));
let batch=params.get('batch')==='r'?'r':'i';
let mode=modes.includes(params.get('mode'))?params.get('mode'):'original';
let d=Math.max(1,Math.min(48,parseInt(params.get('day'),10)||7))-1;
let draw,receipt,summary,bank;
const cache=new Map();

if(en){
  document.documentElement.lang='en';document.title='Sam · Four meetings · RE:ME';
  document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset.en);
  document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',e.dataset.label));
  $('live').href='../live/?lang=en';
  $('home').href='../../../en.html';$('town').href='../?lang=en#labs';text('lang','中文');
}
async function bytes(url){
  const result=await fetch(url);check(result.ok);
  return new Uint8Array(await result.arrayBuffer());
}
async function json(url,pin){
  const data=await bytes(url);check(await digest(data)===pin);
  return JSON.parse(new TextDecoder().decode(data));
}
async function openBatch(b){
  const data={};
  await Promise.all(modes.map(async m=>{
    const item=receipt.batches[b].archives[m];
    check(item.power.off_ns>=5e9 && item.cmp===0);
    const zipped=await bytes('log/'+b+'-'+m+'.bin');
    const stream=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
    const image=new Uint8Array(await new Response(stream).arrayBuffer());
    const answer=await recall(image,item.image);
    check(await digest(new TextEncoder().encode(JSON.stringify(answer)+'\n'))===item.reply);
    data[m]=answer;
  }));
  return data;
}
function axis(i,value,reading){
  const group=el('div'),label=el('div'),meter=el('div'),scale=el('div');
  label.className='axis';meter.className='meter';scale.className='ends';
  const name=value===null?t('未知','Unknown'):ends[i][value];
  label.append(el('span',axes[i]+' · '+name),el('b',reading===null?'—':(reading>0?'+':'')+reading));
  if(reading===null)meter.classList.add('empty');
  else{
    const pin=el('i');
    pin.style.left=Math.max(0,Math.min(100,50+reading*50/640))+'%';
    meter.append(pin);
  }
  scale.append(...ends[i].map(s=>el('span',s)));
  group.append(label,meter,scale);
  return group;
}
function showScene(){
  if($('canvas').getBoundingClientRect().bottom<80)$('canvas').scrollIntoView({block:'start'});
}
function show(){
  const record=bank[mode],visits=record.answers.visits,row=visits[d];
  const [who,obj,met,v,a]=row;
  $('friend').value=who;$('item').value=obj;$('day').value=d+1;
  text('dayLabel',dayLabel(d));
  text('event',t(friends[who]+(met?'按时还了':'过了约定时间才还了')+items[obj],friends[who]+' returned the '+items[obj]+(met?' on time':' late')));
  text('feeling',t('合成读数 · ','Synthetic value · ')+mood(row));
  draw(obj,[v,a]);
  text('explain',describe[modes.indexOf(mode)]);
  for(const btn of $('modes').children)mark(btn,btn.dataset.mode===mode);
  $('axes').replaceChildren(...record.evidence[d].map((score,i)=>axis(i,row[3+i],score)));
  $('pair').replaceChildren(...['original','swap'].map((m,i)=>{
    const btn=el('button'),r=bank[m].answers.visits[d],scores=bank[m].evidence[d];
    btn.append(el('small',names[i]),el('b',mood(r)),el('small',scores.map(x=>x>0?'+'+x:x).join(' / ')));
    btn.onclick=()=>{mode=m;show();showScene()};mark(btn,mode===m);
    return btn;
  }));
  text('notice',t('数值依次为愉快度、激活度。这里只对照 B 的回答，变化不一定表示当天的原始记录被改过。',
                 'Values show valence then activation. A change in B’s reply need not mean the source record for this day changed.'));
  const days=visits.map((r,i)=>r[0]===who&&r[1]===obj?i:-1).filter(i=>i>=0);
  $('dates').replaceChildren(...days.map(i=>{
    const btn=el('button'),heading=el('small');
    heading.append(el('span',dayLabel(i)),el('span',outcome(visits[i][2])));
    btn.append(heading,el('strong',mood(visits[i])));
    mark(btn,i===d);
    btn.onclick=()=>{d=i;show();showScene()};
    return btn;
  }));
  check(record.answers.undated[who*4+obj]===null);
  text('lost',t('如果只问“'+friends[who]+'还'+items[obj]+'那次呢？”，有四天都符合。B 按规则答未知。',
    '“When '+friends[who]+' returned the '+items[obj]+'” fits four dates. Without a date B must answer unknown.'));
  const item=receipt.batches[batch].archives[mode];
  text('proof',names[modes.indexOf(mode)]+t(' · 模拟断电 ',' · Simulated power-off ')+(item.power.off_ns/1e9).toFixed(9)+
    t(' 秒 · 整片 cmp = 0 · 冷片与盲答摘要一致',' s · cmp = 0 · Image and reply verified'));
  text('sha','SHA-256  '+item.image);
  const query=new URLSearchParams({batch,day:d+1,mode});
  if(en)query.set('lang','en');
  history.replaceState(null,'','?'+query+location.hash);
  if(en)query.delete('lang');else query.set('lang','en');
  $('lang').href='?'+query+location.hash;
  results();
}
function results(){
  const data=summary[batch],row=data.modes[mode],c=data.contrasts;
  text('title',(batch==='i'?t('初测','First run'):t('独立复验','Replication'))+' · '+names[modes.indexOf(mode)]);
  text('status',data.passed?t('本批软件检查通过 · 待用户确认','Checks passed · Pending review'):t('未通过','Failed'));
  const stats=[
    [t('事实答对','Facts correct'),row.facts+'/48'],
    [t('两项感受都对','Both correct'),row.total?row.correct+'/'+row.total:'—'],
    [t('两项都答了但有错','Complete but wrong'),row.total?row.wrong:'—'],
    [t('有记录但没答全','Partial or unknown'),row.total?row.incomplete:'—']
  ];
  $('numbers').replaceChildren(...stats.map(([label,count])=>{
    const block=el('div');block.append(el('b',count),el('span',label));return block;
  }));
  let note='';
  if(row.missing)note=t('缺感受的 '+row.missing+' 天，有 '+row.silent+' 天两项都答未知。 ',
    'B withheld both answers on '+row.silent+' of '+row.missing+' missing days. ');
  if(mode==='swap')note+=t('交换的 24 天中，有 '+c.swapped.both_correct+' 天前后都答对。没动的 24 天里有 '+c.unchanged.replies_changed+' 天回答变了。',
    'Of 24 swapped days, '+c.swapped.both_correct+' were correct both times. Replies changed on '+c.unchanged.replies_changed+' of 24 untouched days.');
  else if(row.pairs)note+=t('把人、物、归还结果都相同的两天配成一对。'+row.pairs+' 对里，两天感受都答对的有 '+row.both+' 对。',
    'B decoded both days correctly in '+row.both+' of '+row.pairs+' pairs with the same person, item and outcome.');
  text('contrast',note);
}
function fail(){
  $('lab').hidden=true;$('loading').hidden=false;
  text('loading',t('无法核验冷片或回答，回放已停止。请用支持解压的新版浏览器刷新页面。',
    'Verification failed. Replay stopped. Refresh in a browser with gzip support.'));
}
async function switchBatch(b){
  $('lab').hidden=true;$('loading').hidden=false;
  for(const btn of $('batches').children){btn.disabled=true;mark(btn,btn.dataset.b===b)}
  try{
    if(!cache.has(b))cache.set(b,await openBatch(b));
    batch=b;bank=cache.get(batch);
    show();
    $('lab').hidden=false;$('loading').hidden=true;
    for(const btn of $('batches').children)btn.disabled=false;
  }catch{fail()}
}
async function init(){
  for(const btn of $('batches').children)btn.disabled=true;
  [receipt,summary]=await Promise.all([json('log/receipt.json',receiptPin),json('summary.json',summaryPin)]);
  check(receipt.source==='synthetic');
  draw=diary($('canvas'));
  for(const [i,m] of modes.entries()){
    const btn=el('button',names[i]);btn.dataset.mode=m;
    btn.onclick=()=>{mode=m;show()};
    $('modes').append(btn);
  }
  for(const [id,labels] of [['friend',friends],['item',items]]){
    labels.forEach((s,i)=>$(id).add(new Option(s,i)));
    $(id).onchange=()=>{
      d=bank[mode].answers.visits.findIndex(([w,o])=>w===Number($('friend').value)&&o===Number($('item').value));
      show();
    };
  }
  for(const btn of $('batches').children)btn.onclick=()=>switchBatch(btn.dataset.b);
  $('day').oninput=()=>{d=Number($('day').value)-1;show()};
  $('prev').onclick=()=>{d=(d+47)%48;show()};
  $('next').onclick=()=>{d=(d+1)%48;show()};
  await switchBatch(batch);
}
init().catch(fail);
