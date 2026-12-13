import {digest} from '../../room/memory.mjs';
import {contributions,decide} from './reader.mjs';
import {bay} from './bay.mjs';

const receiptPin='5726fbf6c61e8564fb5d08a977a9891bca3fc587fa11df9472c41ca796612349';
const summaryPin='9e4eda2eb8f8af228fd97abb2470c4246b949981aa1702a00cf48f0699767504';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search), en=params.get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const modes=['learned','blank','wrong','shuffled','removed'];
const labels=t(['原样交接','空档','错港','错位','撤回'],['As learned','Blank','Other port','Shuffled','Removed']);
const meanings=t([
  '读回 A 从这个港口的成败里学到的 8 个数。',
  '从未学习过，8 个数都是零。平分时按规则选蓝船。',
  '换成下一个港口的学习状态。档案完整，但那里的规律可能不同。',
  '还是同一组数，每个数却都换了一条线索。',
  '把读回的 8 个数清零，重新写入，断电再读。'
],[
  'The eight values A learned from success and failure at this port.',
  'All values start at zero. A tie defaults to blue.',
  'The learned state from the next port, where the rule can differ.',
  'Same values, each assigned to a different cue.',
  'Clear all eight values, write again, power cycle and read back.'
]);
const cues=t([['西风','东风'],['低潮','高潮'],['浪小','浪大'],['有雾','清晰'],['云少','云多'],['浮标暗','浮标亮'],['船少','船多'],['单响','双响']],
  [['West wind','East wind'],['Low tide','High tide'],['Calm','Swell'],['Fog','Clear'],['Sunny','Cloudy'],['Dim buoy','Lit buoy'],['Quiet','Busy'],['One bell','Two bells']]);
const txt=(id,value)=>$(id).textContent=value;
const check=ok=>{if(!ok)throw Error('ferry integrity')};
const node=(tag,value,cls='')=>{const el=document.createElement(tag);el.textContent=value;el.className=cls;return el};
const signed=x=>x>0?'+'+x:String(x);
const color=x=>x>0?'var(--orange)':x<0?'var(--blue)':'var(--secondary)';
const portIndex=(name,limit)=>Math.max(1,Math.min(limit,Number.parseInt(params.get(name),10)||1))-1;
let k=portIndex('port',24),q=portIndex('q',64),mode=modes.includes(params.get('mode'))?params.get('mode'):'learned';
let batch=params.get('batch')==='r'?'r':'i';
let scene,receipt,summary,bank;
const cache=new Map();

if(en){
  document.documentElement.lang='en';document.title='sam at the ferry · RE:ME';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',el.dataset.label));
  $('home').href='../../../en.html';$('town').href='../?lang=en#labs';txt('lang','中文');
}
async function read(path){
  const r=await fetch(path);
  check(r.ok);
  return new Uint8Array(await r.arrayBuffer());
}
async function json(path,pin){
  const raw=await read(path);
  check(await digest(raw)===pin);
  return JSON.parse(new TextDecoder().decode(raw));
}
async function load(b){
  const record=receipt.batches[b];
  const questions=await json('log/'+b+'-questions.json',record.questions);
  const data={questions};
  await Promise.all(modes.map(async m=>{
    const cold=await read('log/'+b+'-'+m+'.bin');
    const stream=new Blob([cold]).stream().pipeThrough(new DecompressionStream('gzip'));
    const raw=new Uint8Array(await new Response(stream).arrayBuffer());
    const item=record.archives[m];
    check(item.cmp===0 && item.power.off_ns>=5e9);
    const parsed=await decide(raw,item.image,questions);
    const answers=new TextEncoder().encode(JSON.stringify(parsed.answers)+'\n');
    check(await digest(answers)===item.reply);
    data[m]=parsed;
  }));
  return data;
}
function update(){
  const sel=bank[mode], choice=sel.answers[k][q], mask=bank.questions[k][q];
  const parts=contributions(sel.states[k],mask),sum=parts.reduce((a,b)=>a+b,0);
  scene(choice);
  const pick=x=>x===1?t('橙船','amber'):t('蓝船','blue');
  txt('choice',t('B 选了','B chose ')+pick(choice));
  $('choice').parentElement.style.color=color(choice);
  const other=mode==='learned'?'blank':'learned',opposite=bank[other].answers[k][q];
  txt('comparison',labels[modes.indexOf(other)]+' · '+pick(opposite)+'  /  '+
    (opposite===choice?t('选择相同','same choice'):t('选择改变','choice changed')));
  const idx=sel.answers[k].findIndex((_,i)=>{
    const j=(q+i+1)%64;
    return sel.answers[k][j]!==bank[other].answers[k][j];
  });
  $('different').disabled=idx<0;
  txt('different',idx<0?t('本港两份档案选择相同','No differences at this port'):
    t('找下一道与'+labels[modes.indexOf(other)]+'选择不同的题 →','Next difference vs. '+labels[modes.indexOf(other)]+' →'));
  $('different').onclick=()=>{
    if(idx<0)return;
    q=(q+idx+1)%64;
    update();
    if($('bay').getBoundingClientRect().top<0)$('bay').scrollIntoView({block:'start'});
  };
  txt('meaning',meanings[modes.indexOf(mode)]);
  txt('sum',t('合计 ','Sum ')+signed(sum));$('sum').style.color=color(sum);
  $('cues').replaceChildren(...parts.map((v,j)=>{
    const cell=node('div','','cue'),val=node('b',signed(v));
    val.style.color=color(v);
    cell.append(node('span',cues[j][(mask>>j)&1]),val);
    return cell;
  }));
  $('port').value=k+1;$('question').value=q+1;
  txt('number',String(q+1).padStart(2,'0')+' / 64');
  for(const btn of $('modes').children)btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
  const item=receipt.batches[batch].archives[mode];
  const duration=(item.power.off_ns/1e9).toFixed(9);
  txt('proof',labels[modes.indexOf(mode)]+t(' · 模拟断电 ',' · Simulated power-off ')+duration+
    t(' 秒 · 整片 cmp = 0 · 冷片和回答摘要均一致',' s · cmp = 0 · Image and reply hashes verified'));
  txt('sha','SHA-256  '+item.image);
  const state=new URLSearchParams({batch,port:k+1,q:q+1,mode});
  if(en)state.set('lang','en');
  history.replaceState(null,'','?'+state+location.hash);
  if(en)state.delete('lang');else state.set('lang','en');
  $('lang').href='?'+state+location.hash;
}
function scores(){
  const s=summary[batch];
  txt('title',(batch==='i'?t('初测','First run'):t('独立复验','Replication'))+t(' · 24 个港口的选船正确率',' · Accuracy across 24 ports'));
  txt('status',s.passed?t('软件检查通过 · 待用户确认','Software checks passed · Pending review'):t('未通过','Failed'));
  $('bars').replaceChildren(...modes.map((m,i)=>{
    const row=node('div','','line'+(i===0?' active':''));
    const count=s.correct[m],pct=(100*count/s.total).toFixed(2)+'%';
    const bg=node('div','','track'),fill=node('div','');
    fill.style.width=pct;bg.append(fill);
    row.append(node('span',labels[i]),bg,node('span',count+' / '+s.total,'ratio count'),node('span',pct,'ratio'));
    return row;
  }));
  const n=s.total-s.correct.learned;
  txt('interpret',t('原样交接后，B 和 A 有 '+s.matches+' 题选得一样，包括共同答错的 '+n+' 题。空档始终选蓝船，蓝橙各占一半，所以正好答对一半。',
    'After transfer B matched A on '+s.matches+' choices, including '+n+' mistakes. Blank always picks blue and the two colors are equally frequent.'));
  const [wins,ties,losses]=s.versus.shuffled;
  txt('exceptions',t('逐港比较，原样交接比错位得分高的有 '+wins+' 港，平手 '+ties+' 港，得分低的有 '+losses+' 港。',
    'Against shuffled cues, transfer won in '+wins+' ports, tied in '+ties+' and lost in '+losses+'.'));
}
function fail(){
  $('lab').hidden=true;$('loading').hidden=false;
  txt('loading',t('无法核对档案，请刷新或使用支持解压的新版浏览器。已停止回放。',
                  'Could not verify the archive. Replay stopped. Refresh or use a browser with gzip support.'));
}
async function select(b){
  $('lab').hidden=true;$('loading').hidden=false;
  batch=b;
  for(const btn of $('batches').children){
    btn.disabled=true;btn.setAttribute('aria-pressed',String(btn.dataset.b===b));
  }
  try{
    if(!cache.has(b))cache.set(b,await load(b));
    bank=cache.get(b);
    scores();update();
    $('lab').hidden=false;$('loading').hidden=true;
    for(const btn of $('batches').children)btn.disabled=false;
  }catch{fail()}
}
async function start(){
  for(const btn of $('batches').children)btn.disabled=true;
  [receipt,summary]=await Promise.all([json('log/receipt.json',receiptPin),json('summary.json',summaryPin)]);
  check(receipt.source==='synthetic');
  scene=bay($('canvas'));
  for(let i=0;i<24;i++)$('port').add(new Option(String(i+1).padStart(2,'0'),i+1));
  $('port').onchange=()=>{k=Number($('port').value)-1;update()};
  $('prev').onclick=()=>{q=(q+63)%64;update()};
  $('next').onclick=()=>{q=(q+1)%64;update()};
  $('question').oninput=()=>{q=Number($('question').value)-1;update()};
  for(const [i,m] of modes.entries()){
    const btn=node('button',labels[i]);btn.dataset.mode=m;
    btn.onclick=()=>{
      mode=m;update();
      if($('choice').getBoundingClientRect().top<0)$('bay').scrollIntoView({block:'start'});
    };
    $('modes').append(btn);
  }
  for(const btn of $('batches').children)btn.onclick=()=>select(btn.dataset.b);
  await select(batch);
}
start().catch(fail);
