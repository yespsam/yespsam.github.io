import {recall} from './reader.mjs';
import {pairs} from '../trust/reader.mjs';
import {digest} from '../../room/memory.mjs';

const seal='253354682c103604ea17a1a1f98456c16963d18572075a0aad98e0c5b2c61677';
const $=id=>document.getElementById(id);
const set=(id,s)=>{$(id).textContent=s};
const el=(tag,text,cls='')=>{
  const n=document.createElement(tag);
  n.textContent=text;
  n.className=cls;
  return n;
};
const check=ok=>{if(!ok)throw Error('verification failed')};
const q=new URLSearchParams(location.search);
const en=q.get('lang')==='en', t=(zh,english)=>en?english:zh;
const people=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const items=t(['杯子','台灯','盆栽','书本'],['Cup','Lamp','Plant','Book']);
const notices={
  b:t('B 的原档已核对。这里没有外来记录。','B’s original archive verified. No imported records.'),
  mix:t('导入片段已核对。试试切换「只用亲见」，看看 B 会借给谁。','Import verified. Switch to “B’s own” to see who gets the item without the import.'),
  undo:t('已撤回。冷片与答复都与 B 的原件逐字节一致。','Undone. Both the image and response match B’s originals byte for byte.'),
  sham:t('导入的是 B 自己的五次记录。两行内容相同，同一次只算一遍。','B reimported its own five records. Both rows match. Each date counts only once.'),
  flip:t('拒读。混合片副本翻了一位，校验值不符。没有输出选择。','Rejected. One bit flipped in the combined image. No choices emitted.'),
  misdelivery:t('拒读。收到的是完好的 B 原片，和指定混合片的校验值不符。没有输出选择。','Rejected. B’s intact original did not match the requested combined image. No choices emitted.')
};

if(en){
  document.documentElement.lang='en';
  document.title='Sam · Selective transfer · RE:ME';
  for(const n of document.querySelectorAll('[data-en]'))n.textContent=n.dataset.en;
  $('home').href='../../../en.html';
  $('town').href='../?lang=en';
  $('trust').href='../trust/?lang=en';
  set('lang','中文');
}

let batch=q.get('batch')==='r'?'r':'i';
let mode=Object.hasOwn(notices,q.get('mode'))?q.get('mode'):'mix';
let view=q.get('view')==='personal'?'personal':'combined';
let reply, epoch=0;
const buttons=id=>$(id).querySelectorAll('button');
function sync(){
  $('retainLink').href='../retain/?batch='+batch+(en?'&lang=en':'');
  const params=new URLSearchParams({batch,mode,view});
  if(en)params.set('lang','en');
  history.replaceState(null,'','?'+params);
  if(en)params.delete('lang');else params.set('lang','en');
  $('lang').href='?'+params;
  for(const [id,value] of [['batch',batch],['modes',mode],['view',view]]){
    for(const b of buttons(id))b.setAttribute('aria-pressed',String(b.value===value));
  }
}

function recordRow(title,rows,used){
  const label=el('div','','origin'+(used?' on':''));
  label.append(el('strong',title),el('span',used?t('参与计算','In use'):''));
  $('timeline').append(label);
  for(let i=0;i<5;i++){
    const row=rows[i];
    const cell=el('div','','entry'+(used?' on':''));
    if(row){
      const [,kept,mood]=row;
      cell.classList.toggle('kept',!!kept);
      cell.append(el('strong',kept?t('守约','Kept'):t('失约','Missed')),
        el('small',mood?t('愉快','Pleasant'):t('不愉快','Unpleasant')));
    }else{
      cell.classList.add('none');
      cell.textContent='—';
    }
    $('timeline').append(cell);
  }
}

function pick(i,before,after,brief){
  const a=people[before],b=people[after],changed=a!==b;
  const title=pairs[i%3].map(x=>people[x]).join(t(' 或 ',' or '));
  const line=el('div','','pick');
  const question=el('span','');
  question.append(el('small','#'+String(i+1).padStart(2,'0')),
    (brief?'':items[Math.floor(i/3)]+' · ')+title);
  line.append(question,el('strong',changed?a+' → '+b:b,changed?'change':''));
  return line;
}

function display(){
  const {personal,imported}=reply;
  const hasImport=imported.length>0;
  const use=hasImport&&view==='combined';
  const selected=use?reply.combined:personal;
  // The protocol specifies which five dates to inspect even on the original and undo images.
  const [start,resident,item]=batch==='i'?[44,0,3]:[62,1,1];
  const days=Array.from({length:5},(_,j)=>start+4*j);
  const rows=days.map(d=>personal.events[(d-1)*3+resident]);
  const extra=imported.map(([day,who,object,seen,kept,mood],i)=>{
    check(day===days[i]&&who===resident&&object===item&&seen===1);
    return [object,kept,mood];
  });
  set('subject',people[resident]+' · '+items[item]+t('归还记录',' returns'));
  $('timeline').replaceChildren(...days.map(d=>el('div','D'+d,'day')));
  recordRow(t('B 自己亲见','B’s own records'),rows,!use);
  recordRow(hasImport?(mode==='sham'?t('从 B 导入','Imported from B'):t('从 A 导入','Imported from A')):t('没有导入记录','No import'),extra,use);
  $('apply').hidden=!hasImport;
  set('rule',t('同一天只用一行。B 原来的 '+personal.events.length+' 条亲见记录全部保留。',
    'Each date counts once. All '+personal.events.length+' of B’s own observations remain in the archive.'));
  set('question',t(people[resident]+' 守约了几次？','How often did '+people[resident]+' keep the promise?'));
  const prev=personal.scores[item][resident], total=selected.scores[item][resident];
  const part=(use?extra:rows).filter(row=>row[1]).length;
  $('total').replaceChildren();
  if(prev!==total)$('total').append(el('span',prev),el('small','→'));
  $('total').append(el('b',total),el('small','/ 10'));
  $('meter').replaceChildren(...Array.from({length:10},(_,i)=>el('i','',i<total?'lit':'')));
  check(total-part===prev-rows.filter(row=>row[1]).length);
  set('math',t('这五次中守约 '+part+' 次，加上 B 另外五次中的 '+(total-part)+' 次。谁守约更多，就借给谁。',
    part+' kept in these five, plus '+(total-part)+' in B’s other five. The higher count wins.'));
  $('effect').replaceChildren();
  $('all').replaceChildren();
  let changed=0;
  selected.choices.forEach((answer,i)=>{
    const old=personal.choices[i];
    if(answer!==old)changed++;
    if(Math.floor(i/3)===item&&pairs[i%3].includes(resident))$('effect').append(pick(i,old,answer,true));
    $('all').append(pick(i,old,answer,false));
  });
  set('summary',t('查看全部 '+selected.choices.length+' 道选择 · 相比 B 原答改变 '+changed+' 道',
    'All '+selected.choices.length+' choices · '+changed+' changed from B’s original'));
  if(mode==='mix')set('status',use?notices.mix:t('只用 B 亲见的记录。A 的片段仍在档案里，这次不参与选择。','Using only B’s observations. The imported records stay in the archive.'));
  $('result').hidden=false;
}

async function fetchBytes(url){
  const res=await fetch(url);
  check(res.ok);
  return new Uint8Array(await res.arrayBuffer());
}

async function readOne(key,step){
  const raw=await fetchBytes('log/receipt.json');
  check(await digest(raw)===seal);
  const receipt=JSON.parse(new TextDecoder().decode(raw));
  check(receipt.source==='synthetic');
  const rec=receipt.batches[key];
  const name=step==='flip'?'mix':step==='misdelivery'?'b':step;
  const run=rec.runs[name], delivery=rec.deliveries[step];
  check(run.cmp===0&&run.power.off_ns>=5000000000);
  const file=await fetchBytes('log/'+key+name+'.bin');
  const stream=new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bank=new Uint8Array(await new Response(stream).arrayBuffer());
  check(await digest(bank)===run.image);
  if(step==='flip')bank[4096]^=1;
  check(await digest(bank)===delivery.input);
  const fault=name!==step;
  check(delivery.pin===(fault?rec.runs.mix.image:run.image));
  let answer=null;
  try{
    answer=await recall(bank,delivery.pin);
  }catch(error){
    if(!fault||error.message!=='integrity')throw error;
  }
  check(fault?(!answer&&delivery.exit!==0&&delivery.input!==delivery.pin):(answer&&delivery.exit===0));
  const bytes=new TextEncoder().encode(answer?JSON.stringify(answer)+'\n':'');
  check(bytes.length===delivery.stdout_bytes&&await digest(bytes)===delivery.reply);
  if(step==='undo')check(run.image===rec.runs.b.image&&delivery.reply===rec.deliveries.b.reply);
  return {answer,delivery,run};
}

function clear(){
  reply=null;
  $('proof').hidden=$('result').hidden=true;
  for(const id of ['summary','subject','question','timeline','total','meter','math','effect','all','rule','hashes','clockInfo'])$(id).replaceChildren();
}

async function load(){
  const token=++epoch;
  clear();
  sync();
  $('status').className='';
  set('status',t('正在核验冷片与答复…','Checking the cold image and response…'));
  try{
    const {answer,delivery,run}=await readOne(batch,mode);
    if(token!==epoch)return;
    reply=answer;
    set('status',notices[mode]);
    if(reply)display();
    $('status').className=reply?'ok':'fault';
    set('clockInfo',t('投送前的源片 · 模拟断电下限 5 秒 · 记录计时 ',
      'Source image before delivery · Simulated power-off minimum 5 s · Recorded ')+
      (run.power.off_ns/1e9).toFixed(9)+' s · cmp '+run.cmp+' · stdout '+delivery.stdout_bytes+' B');
    for(const [title,value] of [[t('回执','Receipt'),seal],[t('预期冷片','Expected image'),delivery.pin],
      [t('实际收到','Received image'),delivery.input],[t('读端输出','Response'),delivery.reply]]){
      $('hashes').append(el('span',title),el('code',value));
    }
    $('proof').hidden=false;
  }catch{
    if(token!==epoch)return;
    clear();
    $('status').className='fault';
    set('status',t('读取或校验失败。已停止，未展示选择。','Load or verification failed. No choices displayed.'));
  }
}
for(const b of buttons('batch'))b.onclick=()=>{batch=b.value;load()};
for(const b of buttons('modes'))b.onclick=()=>{mode=b.value;view='combined';load()};
for(const b of buttons('view'))b.onclick=()=>{if(reply){view=b.value;sync();display()}};
load();
