import {digest} from '../../room/memory.mjs';
import {openTown, plan, points, closure, home} from '../life.mjs';
import {createHarbor} from '../harbor.mjs?v=reef1';

const pin='94d61bad595080ad43257871ea44b62b0b7ed9e549d5889399af10a419c264e5';
const $=id=>document.getElementById(id);
const check=ok=>{if(!ok)throw Error('integrity')};
const q=new URLSearchParams(location.search);
const en=q.get('lang')==='en';
const t=(zh,english)=>en?english:zh;
const places=t(['咖啡馆','灯塔','温室','图书馆','米拉家','阿洛家','诺瓦家','家','钟楼广场'],
              ['Café','Lighthouse','Greenhouse','Library','Mira’s','Arlo’s','Nova’s','Home','Clock plaza']);
const items=t(['杯子','台灯','盆栽','书本'],['cup','lamp','plant','book']);
const names=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const text=(id,str)=>{$(id).textContent=str};
const pad=x=>String(x).padStart(2,'0');
const mark=(el,v)=>el.setAttribute('aria-pressed',String(v));
if(en){
  document.documentElement.lang='en'; document.title='sam · Tidehaven comparison · RE:ME';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-en-label]').forEach(el=>el.setAttribute('aria-label',el.dataset.enLabel));
  $('trustLink').href='../trust/?lang=en';
  $('home').href='../../../en.html';$('season').href='../?lang=en';text('lang','中文');
}
let world=q.get('world')??'c', mode=q.get('mode')??'life', day=Number(q.get('day')??2);
let epoch=0, data=null, rows, different, progress=0, frame=0, then=0;
const panes=['left','right'].map(id=>{
  const pane=$(id), view=pane.querySelector('canvas'), foot=pane.querySelector('.foot');
  const map=createHarbor(view,i=>{pause();foot.textContent=places[i]+' · '+t('点击视角复位可恢复说明','Reset views to restore details')});
  view.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();map.rotate(e.key==='ArrowLeft'?-.12:.12)}
  };
  return {pane,map,foot};
});

async function bytes(path){
  const r=await fetch(path);
  check(r.ok);
  return new Uint8Array(await r.arrayBuffer());
}
async function image(path){
  const source=new Blob([await bytes(path)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(source).arrayBuffer());
}
const hashLines=rows=>digest(new TextEncoder().encode(rows.map(x=>JSON.stringify(x)+'\n').join('')));
async function verified(w){
  const receipt=await bytes('log/receipt.json');
  check(await digest(receipt)===pin);
  const meta=JSON.parse(new TextDecoder().decode(receipt)).worlds[w].batches;
  check(meta.a.hashes['world.json']===meta.b.hashes['world.json']);
  const pair=await Promise.all(['a','b'].map(async key=>{
    const [room,town]=await Promise.all([image('../../room/century/log/'+key+'.bin'),image('log/'+key+'/'+w+'.bin')]);
    const seal=meta[key];
    const {base,days}=await openTown(room,seal.room,town,seal.final);
    check(days.length===28);
    return {base,days,seal};
  }));
  for(const [i,line] of pair.entries()){
    const peer=pair[1-i], {hashes}=line.seal;
    check(line.seal.alternate===peer.seal.room);
    const schedule=(base,n)=>Array.from({length:n},(_,j)=>plan(base,line.days.slice(0,j)));
    line.own=schedule(line.base,29);
    line.swap=schedule(peer.base,28);
    check(await hashLines(line.own)===hashes['decisions.jsonl']);
    check(await hashLines(line.swap)===hashes['switch.jsonl']);
  }
  return pair;
}

function draw(){
  if(!rows)return;
  const minutes=420+progress;
  text('clock',pad(Math.floor(minutes/60))+':'+pad(Math.floor(minutes%60)));
  $('seek').value=Math.round(progress);
  const f=Math.min(1,Math.max(0,(progress-10)/110));
  for(const {map,route,visit,lamps} of panes){
    map.draw({minutes,path:route,step:f*(route.length-1),trace:true,active:visit,names:places,labels:false,
              blocked:closure(day),walking:!!frame&&f>0&&f<1,delivery:false,lamps,finished:false});
  }
}
function pause(){
  cancelAnimationFrame(frame);frame=0;
  text('play',progress>=120?t('重播','Replay'):t('播放','Play'));
}
function tick(now){
  progress=Math.min(120,progress+Math.min(100,now-then)*.022);
  then=now;
  if(progress>=120)pause();else frame=requestAnimationFrame(tick);
  draw();
}
function play(){
  if(progress>=120)progress=0;
  then=performance.now();frame=requestAnimationFrame(tick);text('play',t('暂停','Pause'));
}
function sync(){
  const p=new URLSearchParams({world,day,mode});
  if(en)p.set('lang','en');
  history.replaceState(null,'','?'+p);
  if(en)p.delete('lang');else p.set('lang','en');
  $('lang').href='?'+p;
}
function select(d,animate=false){
  day=d;
  progress=animate&&!reduced.matches?0:120;
  pause();sync();
  text('day',t('第 '+day+' 天','Day '+day));
  $('prev').disabled=day===1;$('next').disabled=day===28;
  [...$('strip').children].forEach((btn,i)=>mark(btn,day===i+1));
  const [a,b]=rows.map(r=>r[day-1]);
  for(const [i,choice] of [a,b].entries()){
    const p=panes[i], own='ab'[i], lineage=mode==='life'?own:mode;
    const prior=data[lineage==='a'?0:1].days.slice(0,day-1);
    const old=data[i].base[choice.visit];
    const reward=prior.reduce((n,row)=>n+(row.visit===choice.visit?row.reward:0),0);
    const cost=prior.slice(-4).filter(row=>row.visit===choice.visit).length*5;
    const held=lineage!==own;
    p.route=points(home,choice.legs[0]);
    p.visit=choice.visit;p.lamps=prior.filter(r=>r.delivered).length;
    p.pane.querySelector('.cap span').textContent=held?t('换入的房间档案','Switched room archive'):t('原房间档案','Original room archive');
    p.pane.querySelector('.cap strong').textContent=places[choice.visit];
    p.foot.textContent=t('旧档 '+old+' + 镇上 '+reward+' − 近期 '+cost+' = '+choice.values[choice.visit]+' 分',
      'Room '+old+' + town '+reward+' − recent '+cost+' = '+choice.values[choice.visit]);
  }
  const same=a.visit===b.visit;
  const task=a.job?t('两边都给'+names[a.job[1]]+'送'+items[a.job[0]]+'。','Both deliver a '+items[a.job[0]]+' to '+names[a.job[1]]+'.'):
    day===1?t('刚搬来，还没有委托。','Moving day. No errand yet.'):t('昨天只有转述，两边都不送件。','Only hearsay yesterday. Neither makes a delivery.');
  const route=same?t('第一站相同，都去'+places[a.visit]+'。','Both start at the '+places[a.visit].toLowerCase()+'.'):
    t('第一站不同。','Different first stops.');
  text('reason',route+' '+task);
  draw();if(progress===0)play();
}
function show(){
  const [a,b]=data;
  rows=mode==='a'?[a.own,a.swap]:mode==='b'?[b.swap,b.own]:[a.own,b.own];
  different=[];
  for(const btn of $('modes').children)mark(btn,btn.value===mode);
  text('modeNote',mode==='life'?t('两边都从搬家日开始，每晚存下各自的经历。','Each side keeps its own town diary from moving day.'):
    t('两边都用 '+mode.toUpperCase()+' 线截至昨晚的镇档。今天只换房间档案，不写回。','Both keep '+mode.toUpperCase()+'’s town diary through last night. Today’s switch is never saved.'));
  $('strip').replaceChildren(...Array.from({length:28},(_,i)=>{
    const a=rows[0][i],b=rows[1][i],diff=a.visit!==b.visit;
    check(JSON.stringify(a.job)===JSON.stringify(b.job));
    if(diff)different.push(i+1);
    const btn=document.createElement('button');
    btn.textContent=i+1;btn.classList.toggle('diff',diff);
    btn.title=t('第 '+(i+1)+' 天','Day '+(i+1))+' · A '+places[a.visit]+' / B '+places[b.visit];
    btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>select(i+1,true);return btn;
  }));
  text('summary',t('● 第一站不同','● Different first stops'));
  const count=document.createElement('b');count.textContent=different.length+' / 28';$('summary').append(count);
  $('other').disabled=!different.length;
  select(day,true);
}
async function load(w){
  const ticket=++epoch;
  pause();world=w;data=rows=null;
  $('session').hidden=true;$('loading').hidden=false;
  for(const btn of $('worlds').children)mark(btn,btn.value===w);
  text('loading',t('正在核对两组冷读档案…','Checking both sets of cold archives…'));
  try{
    check(['c','d'].includes(w)&&['life','a','b'].includes(mode)&&Number.isInteger(day)&&day>=1&&day<=28);
    const pair=await verified(w);
    if(ticket!==epoch)return;
    data=pair;
    $('hashes').replaceChildren(...pair.flatMap(({seal},i)=>[t('房间','Room'),t('小镇','Town')].map((name,j)=>{
      const el=document.createElement('code');
      el.textContent='AB'[i]+' · '+name+' SHA-256 · '+(j?seal.final:seal.room);
      return el;
    })));
    show();$('session').hidden=false;$('loading').hidden=true;
  }catch{
    if(ticket!==epoch)return;
    pause();data=rows=null;
    $('session').hidden=true;$('loading').hidden=false;
    text('loading',t('档案或参数未通过核对，已停止回放。','Verification failed. Playback locked.'));
  }
}
for(const button of $('worlds').children)button.onclick=()=>load(button.value);
for(const button of $('modes').children)button.onclick=()=>{mode=button.value;show()};
$('prev').onclick=()=>select(day-1,true);
$('next').onclick=()=>select(day+1,true);
$('other').onclick=()=>select(different.find(d=>d>day)??different[0],true);
$('seek').oninput=()=>{progress=Number($('seek').value);pause();draw()};
$('play').onclick=()=>{if(frame){pause();draw()}else play()};
$('reset').onclick=()=>{for(const p of panes)p.map.reset();const at=progress;select(day);progress=at;pause();draw()};
document.querySelector('a[href="#proof"]').onclick=()=>{$('proof').open=true};
reduced.onchange=()=>{if(reduced.matches){pause();draw()}};
load(world);
