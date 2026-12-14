import {receiver} from './config.mjs';
import {hash,replay} from './records.mjs';

const root='reme.play.v1.';
const clock=()=>new Date().toISOString();
const local=new Map(), volatile=new Set(), sending=new Map();
function read(key){
  let raw;
  try{raw=volatile.has(key)?local.get(key):localStorage.getItem(root+key)}
  catch{raw=local.get(key)}
  try{return raw?JSON.parse(raw):null}catch{return null}
}
function write(key,obj){
  const raw=JSON.stringify(obj);
  local.set(key,raw);
  try{
    localStorage.setItem(root+key,raw);
    volatile.delete(key);
  }catch{
    volatile.add(key);
    // A stale opt-in must not survive a failed change to local-only.
    try{localStorage.removeItem(root+key)}catch{}
  }
}
function erase(key){
  local.delete(key);volatile.delete(key);
  try{localStorage.removeItem(root+key)}catch{volatile.add(key)}
}
export const configured=!!receiver;
export const latest=()=>read('latest');
export const record=id=>read('meta.'+id);
export const ephemeral=id=>['latest','save.'+id,'meta.'+id].some(k=>volatile.has(k));
export const uploadStatus=id=>{
  const m=record(id);
  if(!m?.consent)return 'off';
  if(!configured)return 'unconfigured';
  if(sending.has(id))return 'sending';
  return m.uploadedRevision===m.revision?'sent':'pending';
};
function update(id,patch){
  const prev=record(id);
  const m={...prev,...patch,updatedAt:clock(),revision:(prev?.revision||0)+1};
  write('meta.'+id,m);
  if(m.consent){
    write('queue.'+id,{id,revision:m.revision});
    void send(id);
  }else{
    erase('queue.'+id);
    sending.get(id)?.abort();
  }
}
export async function seal(game){
  const data=JSON.parse(JSON.stringify(game));
  replay(data);
  const digest=await hash(data);
  const id=data.roundId;
  write('save.'+id,{data,digest});
  // Keep only the display profile beside the pointer. Both branches use the same
  // player without inspecting the event stream before the player chooses to load.
  write('latest',{id,name:data.name,coat:data.coat});
  return digest;
}
export function saved(id,consent,device,language){
  update(id,{consent:consent===true,device,language,saveResult:ephemeral(id)?'memory':'local',
    read:false,noRead:false,readResult:'pending',judgment:null,history:[]});
}
// No record is applied to the world until both the digest and the event sequence check out.
export async function openSave(id){
  const envelope=read('save.'+id);
  if(!envelope||envelope.data.roundId!==id||await hash(envelope.data)!==envelope.digest)
    throw Error('Invalid save');
  return {...envelope,world:replay(envelope.data)};
}
export function decide(id,action,value){
  const m=record(id);
  if(!m)return;
  const patch={history:m.history.concat([{at:clock(),action,value}])};
  if(action==='read'){
    patch.read=m.read||value==='verified';
    patch.readResult=value;
  }else if(action==='control')patch.noRead=true;
  else if(action==='judgment')patch.judgment=value;
  update(id,patch);
}
export function permission(id,consent){
  if(record(id))update(id,{consent:consent===true});
}
async function send(id){
  if(!configured||sending.has(id)||!read('queue.'+id))return;
  const m=record(id);
  if(m?.consent!==true)return;
  const controller=new AbortController();
  sending.set(id,controller);
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
    if(new URL(receiver).protocol!=='https:')throw Error('HTTPS required');
    const {data,digest}=await openSave(id);
    const current=record(id);
    if(current?.consent!==true||current.revision!==m.revision||!read('queue.'+id))return;
    const payload={schema:'reme.tidehaven.research.v1',source:data.source,roundId:id,
      revision:m.revision,consent:true,name:data.name,coat:data.coat,events:data.events,
      startedAt:data.startedAt,savedAt:data.savedAt,minute:data.minute,updatedAt:m.updatedAt,
      saveSHA256:digest,saveResult:m.saveResult,read:m.read,noRead:m.noRead,
      readResult:m.readResult,judgment:m.judgment,history:m.history,language:m.language,device:m.device};
    const response=await fetch(receiver,{method:'POST',headers:{'Content-Type':'application/json'},
      mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      signal:controller.signal,body:JSON.stringify(payload)});
    if(response.ok&&record(id)?.revision===m.revision&&record(id)?.consent===true){
      write('meta.'+id,{...m,uploadedRevision:m.revision});
      erase('queue.'+id);
    }
  }catch{/* Stay queued. The town never waits for a receiver. */}
  finally{
    clearTimeout(timeout);
    sending.delete(id);
    if(record(id)?.revision!==m.revision&&record(id)?.consent===true)void send(id);
    dispatchEvent(new Event('uploadstatus'));
  }
}
export function retry(){
  if(!configured)return;
  const keys=new Set(local.keys());
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key?.startsWith(root+'queue.'))keys.add(key.slice(root.length));
    }
  }catch{}
  for(const key of keys)if(/^queue\.[a-f0-9]{32}$/.test(key))void send(key.slice(6));
}
addEventListener('online',retry);
retry();
