import {recall} from './reader.mjs';
import {digest} from '../../room/memory.mjs';
import {lab} from './lab.mjs';

const seal='d1badd4939036c57e3ac38d68d5a09b61881a376449f1f8e0f9e5b8b9c732fb9';
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=value};
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const check=x=>{if(!x)throw Error('integrity')};
const buttons=id=>Array.from($(id).querySelectorAll('button'));
const q=new URLSearchParams(location.search);
const en=q.get('lang')==='en', t=(zh,english)=>en?english:zh;
const names=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const things=t(['杯子','台灯','盆栽','书本'],['Cup','Lamp','Plant','Book']);
const finding=x=>x===null?t('暂时未知','Unresolved'):x?t('准时归还','On time'):t('逾期归还','Late');
const pad=x=>String(x).padStart(2,'0');
const stamp=v=>v===undefined?t('还未接入','Not connected'):v===null?t('没有记录','Missing'):
  (v>=30?'18:':'17:')+pad((30+v)%60);
const order=()=>mode==='swap'?'AB':'BA';
const support=row=>row.supports===null?'':order()[row.supports];
if(en){
  document.documentElement.lang='en';
  document.title='Two conflicting memories · sam · RE:ME';
  for(const n of document.querySelectorAll('[data-en]'))n.textContent=n.dataset.en;
  for(const n of document.querySelectorAll('[data-label]'))n.setAttribute('aria-label',n.dataset.label);
  $('town').href='../?lang=en';$('retain').href='../retain/?lang=en';$('home').href='../../../en.html';set('lang','中文');
}
const stage=lab($('lab'));
$('out').onclick=()=>stage.zoom(.87);
$('in').onclick=()=>stage.zoom(1.15);
$('reset').onclick=stage.reset;
const steps=buttons('modes').map(b=>b.value);
let mode=steps.includes(q.get('mode'))?q.get('mode'):'clash';
let batch=q.get('batch')==='r'?'r':'i',day=Number(q.get('day'));
if(!Number.isInteger(day)||day<1||day>24)day=1;
let ticket=0,answers,normal;
function sync(){
  const params=new URLSearchParams({batch,day,mode});
  if(en)params.set('lang','en');
  history.replaceState(null,'','?'+params);
  if(en)params.delete('lang');else params.set('lang','en');
  $('lang').href='?'+params;
  for(const [id,value] of [['batch',batch],['modes',mode],['visits',String(day)]])
    for(const b of buttons(id))b.setAttribute('aria-pressed',String(value===b.value));
}

function show(){
  const row=answers[day-1],who=support(row);
  const [d,p,item]=row.event;
  set('case','D'+pad(d)+'  ·  '+names[p]+'  /  '+things[item]);
  for(const name of ['A','B']){
    const pos=order().indexOf(name),[kept,mood]=row.accounts[pos];
    const quote=kept?t('“准时还了”','“On time”'):t('“还晚了”','“Late”');
    const label=mood?t('愉快','Pleasant'):t('不愉快','Unpleasant');
    $(name.toLowerCase()+'Claim').replaceChildren(el('b','sam '+name),el('strong',quote),
      el('small',t('感受标记 · ','Feeling · ')+label));
  }
  set('order',t('读入顺序 · ','Read order · ')+order().split('').join(' → '));
  set('later',row.later?t('第 '+(d+24)+' 天，'+names[p]+' 又借了'+things[item]+'，这次'+finding(row.later[0])+'。这是另一次借还。',
    'Day '+(d+24)+' · '+names[p]+' borrowed the '+things[item].toLowerCase()+' again. '+finding(row.later[0])+'. A separate visit.'):
    t('现在只有两份相反的记录。感受标记各自保留，不用来判定谁说得对。',
      'Only two opposing accounts are available. Both feeling tags are preserved without a vote.'));
  ['locker','intake'].forEach((id,i)=>{
    set(id,stamp(row.times[i]));
    $(id).classList.toggle('timed',Number.isInteger(row.times[i]));
  });
  set('finding',finding(row.finding));
  set('supports',who?t('与 sam '+who+' 相符','Matches sam '+who):t('不选边','No side taken'));
  $('supports').dataset.sam=who;
  const explanations={
    absent:t('这一次借还没有可用的时间记录。','No usable timestamps for this visit.'),
    single:t('只有一个时间，缺少另一路核对。','Only one timestamp. A second one is required.'),
    disputed:t('两份回执落在截止时间的两边，仍有冲突。','The two readings disagree about the deadline.'),
    matched:t('两份回执对是否准时的判断一致。','Both logs agree about the deadline.')
  };
  let why=explanations[row.reason];
  if(mode==='swap')why+=t(' 换了读入顺序，仍按回执判断。',' The order changed. The same evidence rule applies.');
  if(mode==='fast'&&row.reason==='matched'){
    const base=normal[d-1];
    why=t('正常回执为 '+stamp(base.times[0])+'。两路都快了 10 分钟，',
      'Original reading '+stamp(base.times[0])+'. Both clocks gained 10 minutes. ')+
      (base.finding===row.finding?t('这次没改变判断。','No change here.'):
        t('把准时错判为逾期。','An on-time return was misjudged as late.'));
  }
  if(mode==='both'&&row.reason==='matched')why+=t(' 试试让两路时钟一起快 10 分钟。',' Try shifting both clocks by 10 minutes.');
  set('why',why);
  const target={clash:'later',later:'one',one:'both',both:'fast',fast:'both',swap:'both'}[mode];
  set('next',({
    later:t('看后来那次借还 →','See the later visit →'),
    one:t('接入归还柜 →','Connect the return locker →'),
    both:mode==='one'?t('接入入库系统 →','Connect inventory →'):t('返回正常核对 →','Back to normal logs →'),
    fast:t('测试双钟偏快 →','Test both clocks running fast →')
  })[target]);
  $('next').onclick=()=>{mode=target;load()};
  sync();
  stage.set(item,who?Number(who==='B'):null);
}

function visits(){
  const count=letter=>answers.filter(row=>support(row)===letter).length;
  const changed=[];
  set('tally',t('与 A 相符 ','Matches A ')+count('A')+t('　·　与 B 相符 ','　·　Matches B ')+count('B')+t('　·　未知 ','　·　Unknown ')+count(''));
  const nodes=answers.map((row,i)=>{
    const b=el('button',pad(i+1)),s=support(row);
    b.value=String(i+1);
    const badge=el('b',s||'–');
    badge.dataset.sam=s;
    b.append(badge);
    b.setAttribute('aria-label',t('第 '+(i+1)+' 天','Day '+(i+1))+' · '+finding(row.finding));
    if(normal&&row.finding!==normal[i].finding){b.className='changed';changed.push(i+1)}
    b.onclick=()=>{day=i+1;show()};
    return b;
  });
  $('visits').replaceChildren(...nodes);
  set('guide',normal?t('橙线标出共同偏差改变判断的日期。第 '+changed.join('、')+' 天均把准时判成逾期。其余证据不全的日期保持原样。',
    'Orange lines mark changed decisions. Days '+changed.join(', ')+' were misjudged as late. Incomplete pairs were left untouched.'):
    t('数字是日号，字母表示判断与谁相符。短横线表示未知。','Numbers are dates. Letters show whose account matches the finding. A dash means unresolved.'));
}

async function bytes(path){
  const res=await fetch(path);
  check(res.ok);
  return new Uint8Array(await res.arrayBuffer());
}
async function verify(meta,key,step){
  const run=meta.runs[step],receipt=meta.deliveries[step];
  check(run.cmp===0&&run.power.off_ns>=5000000000&&run.image===receipt.pin&&receipt.input===run.image);
  const source=await bytes('log/'+key+'-'+step+'.bin');
  const stream=new Blob([source]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bank=new Uint8Array(await new Response(stream).arrayBuffer());
  const result=await recall(bank,receipt.pin);
  const raw=new TextEncoder().encode(JSON.stringify(result)+'\n');
  check(receipt.exit===0&&raw.length===receipt.stdout_bytes&&await digest(raw)===receipt.reply);
  return result;
}

async function load(){
  const key=batch,step=mode,id=++ticket;
  sync();
  const height=$('result').offsetHeight;
  $('result').hidden=true;
  $('loading').hidden=false;
  if(height)$('loading').style.minHeight=height+'px';
  answers=null;normal=null;
  for(const name of ['case','aClaim','bClaim','finding','supports','later','why','order','locker','intake',
    'visits','tally','guide','hashes','measurement'])$(name).replaceChildren();
  set('loading',t('核对冷片与封存答复…','Checking the image and sealed response…'));
  try{
    const raw=await bytes('log/receipt.json');
    check(await digest(raw)===seal);
    const receipt=JSON.parse(new TextDecoder().decode(raw));
    check(receipt.source==='synthetic');
    const meta=receipt.batches[key];
    const current=await verify(meta,key,step);
    // Compare two independently verified answers for display only. No grading log enters this page.
    const baseline=step==='fast'?await verify(meta,key,'both'):null;
    if(id!==ticket)return;
    const {power,cmp,image}=meta.runs[step];
    set('measurement',t('模拟断电下限 5 秒 · 软件计时 ','Simulated minimum 5 s · Recorded ')+
      (power.off_ns/1e9).toFixed(9)+' s · cmp '+cmp);
    const hashes=[[t('回执','Receipt'),seal],[t('整片','Image'),image],[t('答复','Reply'),meta.deliveries[step].reply]];
    if(baseline)hashes.push([t('另读正常片作显示对照','Reference image for comparison'),meta.runs.both.image]);
    for(const [name,value] of hashes)$('hashes').append(el('span',name),el('code',value));
    answers=current;normal=baseline;
    visits();show();
    $('loading').hidden=true;
    $('result').hidden=false;
  }catch{
    if(id!==ticket)return;
    $('result').hidden=true;
    $('loading').style.minHeight='';
    set('loading',t('冷片或答复核验失败，停止展示。','Image or response verification failed. Display disabled.'));
  }
}
for(const b of buttons('batch'))b.onclick=()=>{batch=b.value;load()};
for(const b of buttons('modes'))b.onclick=()=>{mode=b.value;load()};
load();
