import {recall,pairs,dateOf} from './reader.mjs';
import {digest} from '../../room/memory.mjs';

const seal='f48bb665481696bf84a79719f0900772d0f7ff76d9094c7e04f8869ca0683b51';
const $=id=>document.getElementById(id);
const set=(id,value)=>{$(id).textContent=value};
const el=(tag,s)=>{const node=document.createElement(tag);node.textContent=s;return node};
const check=v=>{if(!v)throw Error('verification failed')};
const q=new URLSearchParams(location.search), en=q.get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const names=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const objects=t(['杯子','台灯','盆栽','书本'],['Cup','Lamp','Plant','Book']);
const labels=pairs.map(([a,b])=>names[a]+t(' 和 ',' or ')+names[b]);
const notes={
  own:t('自己档。新程序重建的答复与旧程序退出前的答复逐字节相同。','Original archive. The new reply matches the old process’s reply byte for byte.'),
  swap:t('授权换档。连同校验值一起换成另一份档案，答复与对侧的旧程序一致。','Authorized swap. The other archive and its checksum traveled together. The reply matches that archive’s original.'),
  gap:t('只删了第 64 天米拉还书的亲见记录。转述还在，不能拿来补缺。','Only Mira’s first-hand book record on day 64 is missing. The rumor cannot fill the gap.'),
  rumor:t('档案中只有转述，没有亲见记录。新 sam 不选人。','Only hearsay remains. With no first-hand observations, sam abstains.'),
  blank:t('这是一张校验过的空白片，没有能用来选择的经历。','A verified blank image contains no experiences to draw on.'),
  flip:t('已拒读。副本翻了一位，和原先的校验值不符。没有输出任何选择。','Rejected. A single flipped bit changed the checksum. No choices were emitted.'),
  wrong:t('已拒读。另一张完好片被误投，校验值仍属于原片。没有输出任何选择。','Rejected. An intact but different image arrived with the original checksum. No choices were emitted.')
};
if(en){
  document.documentElement.lang='en'; document.title='sam · Experience handoff · RE:ME';
  for(const n of document.querySelectorAll('[data-en]'))n.textContent=n.dataset.en;
  for(const n of document.querySelectorAll('[data-label]'))n.setAttribute('aria-label',n.dataset.label);
  $('graftLink').href='../graft/?lang=en';
  $('home').href='../../../en.html';$('town').href='../?lang=en';set('lang','中文');
}
objects.forEach((s,i)=>$('item').add(new Option(s,i)));
labels.forEach((s,i)=>$('pair').add(new Option(s,i)));
for(const [id,fallback] of [['batch','i'],['room','a'],['item','3'],['pair','0']]){
  $(id).value=q.get(id)??fallback;
}
let mode=q.get('mode')??'own', reply=null, epoch=0, column=15, person=0;

function sync(){
  const params=new URLSearchParams({batch:$('batch').value,room:$('room').value,mode,item:$('item').value,pair:$('pair').value});
  if(en)params.set('lang','en');
  history.replaceState(null,'','?'+params);
  if(en)params.delete('lang');else params.set('lang','en');
  $('lang').href='?'+params;
}
function record(day,r){return reply.events[(day-1)*3+r]}
function select(who,index){
  person=who;column=index;
  const day=Number($('item').value)+1+4*index;
  const entry=record(day,who);
  const title=t('第 '+day+' 天','Day '+day)+' · '+dateOf(day)+' · '+names[who];
  const line=entry?[objects[entry[0]], entry[1]?t('守约','Kept'):t('失约','Missed'),
    entry[2]?t('感受记录：愉快','Marked pleasant'):t('感受记录：不愉快','Marked unpleasant')]:
    [t('没有亲见记录，结果和感受未知。','No first-hand record. Outcome and feeling unknown.')];
  $('event').replaceChildren(el('strong',title),el('span',line.join(' · ')));
  [...$('grid').querySelectorAll('button')].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===who*20+index)));
}

function display(){
  if(!reply)return;
  const item=Number($('item').value), pair=Number($('pair').value);
  const people=pairs[pair], choice=reply.choices[item*3+pair], scores=reply.scores[item];
  set('question',t('把'+objects[item]+'借给谁？','Who gets the '+objects[item].toLowerCase()+'?'));
  set('choice',choice===null?t('暂不选择','No choice'):names[choice]);
  $('choice').parentElement.classList.toggle('wait',choice===null);
  const explanation=people.map(r=>names[r]+' '+(scores[r]===null?t('记录不全','incomplete'):scores[r]+' / 10'));
  set('why',explanation.join('  ·  '));
  set('ledgerTitle',objects[item]+t(' · 逐次亲见记录',' · First-hand records'));
  const key=el('div','');key.className='line divider';
  key.append(el('span',''),el('div',t('前十次','First ten')),el('div',t('后十次 · 本次选择依据','Last ten · Used for this choice')));
  $('grid').replaceChildren(key);
  names.forEach((name,r)=>{
    const line=el('div','');line.className='line'+(people.includes(r)?' candidate':'');
    const title=el('b',name), first=el('div',''),last=el('div','');
    let known=0,total=0;
    for(let j=0;j<20;j++){
      const day=item+1+j*4, e=record(day,r), btn=el('button',day);
      const status=e?(e[1]?t('守约','Kept'):t('失约','Missed')):t('未知','Unknown');
      if(e){check(e[0]===item);known++;total+=e[1];btn.className=e[1]?'ok':'miss'}
      btn.title=name+' · '+t('第 '+day+' 天','Day '+day)+' · '+status;
      btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>select(r,j);
      (j<10?first:last).append(btn);
    }
    title.append(el('small',known===20?t('总计 ','Total ')+total+' / 20':t('已知 ','Known ')+known+' / 20'));
    line.append(title,first,last);$('grid').append(line);
  });
  select(person,column);sync();
}

async function bytes(url){
  const r=await fetch(url);check(r.ok);return new Uint8Array(await r.arrayBuffer());
}
async function load(){
  const ticket=++epoch, which=mode;
  reply=null;$('result').hidden=true;$('verified').hidden=true;$('loading').hidden=false;
  set('loading',t('正在核对封存的交接记录…','Checking the sealed transfer…'));
  for(const button of $('modes').children)button.setAttribute('aria-pressed',String(button.value===which));
  try{
    const batch=$('batch').value, room=$('room').value;
    check(batch&&room&&$('item').value&&$('pair').value&&Object.hasOwn(notes,which));
    const key=batch+room, src=['swap','wrong'].includes(which)?batch+(room==='a'?'b':'a'):key;
    const kind=['gap','rumor'].includes(which)?which:'full';
    const raw=await bytes('log/receipt.json');
    check(await digest(raw)===seal);
    const receipt=JSON.parse(new TextDecoder().decode(raw));
    const m=receipt.deliveries[key][which], run=receipt.runs[src][kind];
    let image;
    if(which==='blank')image=new Uint8Array(2097152).fill(255);
    else{
      check(run.power.off_ns>=5e9&&run.cmp===0);
      const compressed=await bytes('log/'+src+'-'+kind+'.bin');
      const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
      image=new Uint8Array(await new Response(stream).arrayBuffer());
      check(await digest(image)===run.image);
      if(which==='flip')image[4096]^=1;
    }
    check(await digest(image)===m.input);
    const refuse=which==='flip'||which==='wrong';
    let answer=null;
    try{answer=await recall(image,m.pin)}
    catch(err){if(!refuse||m.input===m.pin)throw err}
    check(refuse?answer===null&&m.exit!==0:answer!==null&&m.exit===0);
    const output=new TextEncoder().encode(refuse?'':JSON.stringify(answer)+'\n');
    check(output.length===m.stdout_bytes&&await digest(output)===m.reply);
    const prior=receipt.files[src+'-before.json'];
    if(which==='own'||which==='swap')check(prior===m.reply);
    if(ticket!==epoch)return;
    reply=answer;
    const blank=which==='blank';
    set('source',t('旧 sam ','Old sam ')+room.toUpperCase());
    set('drive',blank?t('空片','Blank'):t('冷读片 ','Image ')+src[1].toUpperCase());
    set('power',blank?t('未写入','Erased'):t('模拟断电 ','Power sim ')+(run.power.off_ns/1e9).toFixed(4)+' s');
    set('readout',refuse?t('拒读 · 无输出','Rejected · No output'):t('已恢复 ','Recalled ')+answer.events.filter(Boolean).length+' / '+answer.events.length);
    set('context',notes[which]);
    $('verified').classList.toggle('refused',refuse);
    const log=[
      [t('受信整片','Trusted image'),m.pin],[t('实际投送','Delivered image'),m.input],
      [t('原实例完整答复','Original full reply'),receipt.files[key+'-before.json']],
      ...(which==='swap'?[[t('对侧完整答复','Peer full reply'),prior]]:[]),
      [t('本次输出','Current output'),m.reply]
    ];
    $('hashes').replaceChildren(...log.map(([k,v])=>el('code',k+' SHA-256 · '+v)));
    if(refuse){$('grid').replaceChildren();$('event').replaceChildren();set('choice','');set('why','')}
    else display();
    sync();$('result').hidden=refuse;$('loading').hidden=true;$('verified').hidden=false;
  }catch{
    if(ticket!==epoch)return;
    reply=null;$('result').hidden=true;$('verified').hidden=true;$('loading').hidden=false;
    set('loading',t('数据或参数校验失败，已停止展示。','Verification failed. Results are hidden.'));
  }
}
for(const button of $('modes').children)button.onclick=()=>{
  mode=button.value;
  if(mode==='gap'){$('item').value='3';$('pair').value='0';person=0;column=15}
  load();
};
for(const id of ['batch','room'])$(id).onchange=load;
for(const id of ['item','pair'])$(id).onchange=()=>{person=pairs[Number($('pair').value)][0];display()};
load();
