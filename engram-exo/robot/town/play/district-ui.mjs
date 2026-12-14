import {ring,finds,recipes,costs,patterns,price,revenue,total,canLight,canLease,due,visits,showing,hot,passenger,landing} from './economy.mjs';
import {workshop,swatch,stall} from './garden.mjs';
import {actor,icon} from './art.mjs';
import {t,people,places} from './words.mjs';
import {svg} from './symbols.mjs';

const materials=t(['松木','青石','绿叶','海玻璃','红瓦','灯笼'],['Wood','Stone','Leaves','Glass','Tile','Lamp']);
const shops=t(['面包摊','渔具摊','鲜花摊','旧书摊'],['Bakery','Tackle','Flowers','Books']);
const schemes=t(['水边花园','引航灯','红顶木屋'],['Water garden','Beacon','Cabin']);
const festival=t(['面包节','花市','出海日','读书会'],['Bread fair','Flower market','Sailing day','Book club']);
const money=n=>n+t(' 贝壳',' shells');
const gain=n=>'+'+money(n);
const day=n=>t('第 '+n+' 天','Day '+n);
const blockCount=n=>n+t(' 块',n===1?' block':' blocks');
const chip=i=>'<canvas data-block="'+i+'" width="64" height="64"></canvas>';
const recipe=i=>recipes[i-4].map(j=>materials[j]).join(' + ')+' → '+materials[i]+' ×2';
const actualBonus=w=>patterns(w).filter(Boolean).length;
const booth=(w,i)=>shops[i]+(w.stalls[i]?' · Lv.'+w.stalls[i]:'');
const paintChips=()=>document.querySelectorAll('#panel [data-block]').forEach(c=>swatch(c,+c.dataset.block));
const coin=n=>'<b class="gold">'+svg('shell')+n+'</b>';
const lights=t('港湾灯会','Lantern festival');
const pair=t(['咖啡馆和温室','灯塔和图书馆'],['Café + Greenhouse','Lighthouse + Library']);
const plan=(w,i)=>people[i]+' · '+day(w.meetings[i])+' · '+places[visits[i]];
export function story([,op,x,y]){
  switch(op){
    case 'collect':return places[x]+' · '+materials[y]+' +3 · '+gain(2);
    case 'dig':return 'Sam · '+materials[x]+' +4';
    case 'lease':return shops[x]+' · Lv.'+(y+1)+' · −'+money(costs[y]);
    case 'buy':return materials[x]+' +1 · −'+money(price[x]);
    case 'sell':return materials[x]+' −1 · '+gain(price[x]-1);
    case 'craft':return recipe(x);
    case 'build':case 'reclaim':return (op==='build'?t('搭建','Placed '):t('收回','Recovered '))+materials[y]+' · '+(x%6+1)+','+(Math.floor(x/6)+1);
    case 'roll':return t('环线掷出 ','Route roll ')+x;
    case 'light':return lights+' · −'+money(60);
    case 'sail':return (x===1?'↻ ':'↺ ')+places[y]+' · '+materials[finds[y]]+(x===1?' +1':' +4');
    case 'invite':return people[x]+' · '+day(y)+' · '+places[visits[x]];
    case 'meet':return people[x]+' · '+t('如约见面','Met as promised')+' · '+gain(8);
    case 'rest':return day(x)+' · '+t('昨日摊位收入 ','Previous earnings ')+money(y);
    case 'veil':return t('约定从手记中隐去','Hid appointments in journal');
    case 'remind':return people[x]+t('提醒了你们的约定',' reminded you of a plan');
    default:return '';
  }
}
export function districtUI({$,W,s,act,reset,close,room,talk,travel,notice,panel,btn,group,line,heading}){
  const button=(op,label,i,ok=true,style='')=>ok?btn(op,label,i,style):'<button disabled>'+label+'</button>';
  const row=(label,value)=>'<li>'+label+'<b>'+value+'</b></li>';
  const list=content=>'<ul class="traces">'+content+'</ul>';
  const back=()=>W().inside>=0?btn('room',t('返回','Back')):btn('close',t('回到街上','Back outside'));
  const section=()=>day(W().day)+' · '+money(W().shells);
  function summary(w){
    const pending=people.map((_,i)=>showing(w,i)?row(people[i],day(w.meetings[i])+' · '+places[visits[i]]):'').join('');
    return row(day(w.day),money(w.shells))+(w.lanterns?row(lights,'✦ ×2'):'')+row(t('经营中的摊位','Stalls'),w.stalls.map((n,i)=>n?booth(w,i):'').filter(Boolean).join(' / ')||'—')+
      row(t('海边花园','Seaside plot'),blockCount(w.plot.flat().length)+' · '+actualBonus(w)+'/3')+
      row(t('材料','Stock'),w.stock.map((n,i)=>materials[i]+' ×'+n).join(' / '))+
      row(t('好感','Bonds'),people.map((p,i)=>p+' ♥'+w.hearts[i]).join(' / '))+pending+
      (w.hidden.some(Boolean)?row(t('缺失的约定','Hidden plans'),w.hidden.filter(Boolean).length):'');
  }
  function activities(i){
    const w=W(),m=finds[i],k=visits.indexOf(i);
    let text='';
    if(k>=0&&due(w,k))text+=btn('meet',people[k]+' · '+t('如约见面','Meet up')+' ♥ +1',k,'meet');
    if(!w.collected[i])text+=btn('collect',chip(m)+materials[m]+' +3 '+coin('+2'),i);
    if(i<4)text+=btn('shop',svg('shop')+booth(w,i),i);
    if(i===7)text+=btn('builder',svg('cube')+t('搭建花园','Build'));
    if(i===8)text+=btn('market',t('材料市场','Market'))+btn('festival','✦ '+lights);
    return text?group(text):'';
  }
  function invitation(i){
    const w=W();
    const request=w.hidden[i]?btn('remind',t('问问约在哪里','Ask about our plan'),i):
      w.meetings[i]?btn('go',day(w.meetings[i])+' · '+places[visits[i]]+' ↗',visits[i]):
      btn('invite',t('约好明天去','Meet tomorrow at ')+places[visits[i]],i);
    return group(request)+line('♥ '+w.hearts[i]+'/5 · '+t('失约 ','Missed ')+w.misses[i]+
      t(' 次。赴约得 8 贝壳和一盏灯笼。','. A meeting earns 8 shells and a lamp.'));
  }
  const digId=()=> (W().day+Math.max(W().habit,0))%4;
  function forage(){
    return W().dug?'':group(btn('dig',t('一起寻宝','Forage together')+' · '+materials[digId()]+' +4'));
  }
  function shop(i){
    const w=W(),n=w.stalls[i];
    const cost=n<3?money(costs[n])+(n?' + '+materials[i]+' ×'+2*n:''):'';
    panel(places[i]+' · '+booth(w,i),'<canvas class="shopfront" width="560" height="190"></canvas>'+
      line(section())+
      list(row(t('今天的收入','Income today'),gain(revenue(w)[i]))+
        row(materials[i],w.stock[i])+
        row(t('今天的集市','Today’s fair'),festival[(w.day-1)%4]))+
      (n<3?group(button('lease',(n?t('升级','Upgrade'):t('开摊','Open stall'))+' · '+cost,i,canLease(w,i),'primary')):line(t('满级摊位','Fully upgraded')))+
      line(t('每级每天赚 4 贝壳。'+pair[i%2]+'同时开摊，每摊再加 2。集市热门摊位额外加 3。到「过夜」结算。',
        'Earn 4 per level per day. Pair '+pair[i%2]+' for 2 extra each. The featured stall earns 3 extra. Collect at bedtime.'))+
      group(btn('market',t('买卖材料','Trade materials'))+back()));
    const g=$('panel').querySelector('.shopfront').getContext('2d');
    stall(g,280,162,160,i,n||1);
  }
  function market(){
    const w=W();
    panel(t('码头集市','Dock market'),line(section())+
      price.map((p,i)=>'<div class="market">'+chip(i)+'<b>'+materials[i]+' ×'+w.stock[i]+'</b>'+
        button('sell',t('卖','Sell')+' +'+(p-1),i,w.stock[i]>0)+button('buy',t('买','Buy')+' −'+p,i,w.shells>=p)+'</div>').join('')+
      heading(t('工作台','Workbench'))+group(recipes.map((r,i)=>button('craft',chip(i+4)+recipe(i+4),i+4,r.every(j=>w.stock[j]))).join(''))+
      line(t('去每个地点每天能免费采集一次。Sam 也能帮忙。','Gather once per place each day. Sam can help too.'))+
      group(btn('builder',t('去搭建','Build'),0,'primary')+back()));
  }
  let tools,selected=0;
  function builder(){
    const w=W();
    selected=0;
    panel(t('海边花园','Seaside plot'),
      '<div class="work"><canvas id="plot" width="800" height="660" tabindex="0" aria-label="'+
      t('方向键选格，空格搭建','Arrows select, Space builds')+'"></canvas>'+
      btn('overhead',t('俯视','Top'))+btn('rotate',svg('rotate')+t('转向','Turn'))+'<output id="buildTip"></output></div>'+
      '<div class="palette">'+materials.map((v,i)=>btn('material',chip(i)+'<span>'+v+'</span><b></b>',i)).join('')+'</div>'+
      group(btn('material',t('拆除 · 返还材料','Reclaim'),-1)+btn('market',t('买卖与合成','Trade & craft'))+btn('plans',t('图纸','Plans')))+
      '<div class="buildInfo"></div>','builder');
    paintChips();
    const tip=message=>$('buildTip').textContent=message;
    const refresh=()=>{
      for(const el of $('panel').querySelectorAll('[data-do=material]')){
        const n=Number(el.dataset.i);
        el.setAttribute('aria-pressed',n===selected);
        if(n>=0)el.querySelector('b').textContent=w.stock[n];
      }
      $('panel').querySelector('.buildInfo').textContent=blockCount(w.plot.flat().length)+t(' · 每摊每天 +',' · Daily stall bonus +')+actualBonus(w);
    };
    tools=workshop($('plot'),w,(op,x,y)=>{
      const before=patterns(w);
      act(op,x,y);refresh();
      const unlock=patterns(w).findIndex((ok,i)=>ok&&!before[i]);
      tip(unlock>=0?'✦ '+schemes[unlock]+'  +1':story(w.events.at(-1)));
    },key=>tip({high:t('最多五层','Five layers maximum'),empty:t('这里还没有方块','Empty space'),out:t('材料不足，可以去合成或采集','Gather or craft more blocks')}[key]));
    tools.refresh=refresh;refresh();tools.select(selected);
    tip(t('点地面搭建，点方块叠高','Tap to build or stack'));
  }
  function plans(){
    const rules=t(['让绿叶和海玻璃左右或前后相邻。','叠到至少三层，最上面放一盏灯笼。','两格红瓦相邻，其中一格下有松木。'],
    ['Put leaves next to glass.','Top a stack of at least three blocks with a lamp.','Place two adjacent tiles, with wood below at least one.']);
    panel(t('花园图纸','Garden plans'),line(t('看每格最顶层，斜角不算相邻。每种完成的造型每天让每个摊位多赚 1 贝壳。拆掉后加成消失。','Only exposed tops count. Diagonals don’t touch. Each active pattern adds 1 shell per stall per day until dismantled.'))+
      patterns(W()).map((ok,i)=>heading((ok?'✓ ':'○ ')+schemes[i])+line(rules[i])).join('')+
      group(btn('builder',t('继续搭建','Keep building'),0,'primary')));
  }
  function lanterns(){
    const w=W();
    const req=(text,n,min)=>row(text,(n>=min?'✓ ':'')+n+' / '+min);
    panel(lights,line(w.lanterns?t('广场和码头的彩灯亮起来了。客船支付双倍摊位费。','Lanterns glow in the plaza and at the dock. Ferry rent is doubled.'):
      t('想办一场灯会吗？在钟楼广场出资，点亮全镇的灯笼。以后客船停靠你的摊位，摊位费翻倍。','Fund the town lights in Clock Plaza. The ferry will pay double at your stalls from then on.'))+
      (w.lanterns?'':list(req(t('经营的摊位','Open stalls'),w.stalls.filter(Boolean).length,2)+
        req(t('花园图纸','Garden plans'),actualBonus(w),3)+req(t('花费贝壳','Shell cost'),w.shells,60)+
        req(t('花费灯笼','Lamp cost'),w.stock[5],3)))+
      group((w.inside===8?(w.lanterns?'':button('light',t('点亮港湾','Light the harbour'),0,canLight(w),'primary')):
        btn('go',places[8]+' ↗',8,'primary'))+btn('plans',t('花园图纸','Plans'))+back()));
  }
  function ledger(){
    const w=W(),late=w.meetings.filter(v=>v===w.day).length;
    const reminders=people.map((p,i)=>showing(w,i)?btn('go',plan(w,i)+' ↗',visits[i]):'').join('');
    panel(section(),heading(festival[(w.day-1)%4]+' · '+shops[hot(w)]+' +3')+
      '<div class="business">'+revenue(w).map((n,i)=>btn('go','<span>'+places[i]+' ↗</span><strong>'+booth(w,i)+'</strong>'+coin('+'+n),i)).join('')+'</div>'+
      line(t('点地点去开摊或升级。搭花园、开成对的摊、和邻居赴约都能增加收入。','Visit to open or improve a stall. Garden designs, pairs of stalls and friendships boost your earnings.'))+
      group(btn('festival','✦ '+lights)+btn('market',svg('shop')+t('材料市场','Market'))+btn('builder',svg('cube')+t('去搭建','Build')))+
      (reminders?group(reminders):'')+
      (w.hidden.some(Boolean)?line(t('手记里少了约定，找带 ! 的邻居问问。','Plans missing. Ask neighbours marked !.')):'')+
      (late?line(t('今天还有 '+late+' 个约。现在过夜会失约，好感各降一颗心，最低为零。',late+' meetings due. Sleeping now misses them and costs one heart each, down to zero.')):'')+
      group(btn('rest',t('过夜，进入','Sleep until ')+day(w.day+1)+' · '+gain(total(w)),0,'primary'))+
      line(t('过夜刷新环线和采集。离开网页前请点「保存」。','Rest to refresh the route and supplies. Save before leaving this page.')));
  }
  // The promenade is optional. It remembers its own marker even when walking freely.
  function dice(n){
    const mask=['','4','26','246','0268','02468','023568'][n];
    return '<span class="die">'+Array.from({length:9},(_,i)=>'<i class="'+(mask.includes(i)?'pip':'')+'"></i>').join('')+'</span>';
  }
  function promenade(){
    const w=W(),rolled=w.die>0,spent=w.die===-1;
    const gift=d=>places[d.site]+' · '+gain(d.shells)+' · '+materials[d.material]+' +'+d.units;
    const dest=rolled?[1,-1].map(dir=>landing(w,dir)):[];
    const grid=ring.map((i,k)=>{
      const a=rolled&&dest[0].pos===k,b=rolled&&dest[1].pos===k;
      const card='<canvas data-stop="'+i+'" width="160" height="100"></canvas><span>'+places[i]+'</span>'+
        (k===w.token?'<i class="pin">'+t('你','You')+'</i>':'')+(k===w.boat?'<i class="boat">'+svg('boat')+'</i>':'')+
        (a||b?'<i class="routeMark">'+(a&&b?'↔':a?'↻':'↺')+'</i>':'')+
        (w.stalls[i]?'<small>Lv.'+w.stalls[i]+'</small>':'');
      return btn(a&&b?'pickDirection':a||b?'sail':'go',card,a?1:b?-1:i,'stop cell'+k+(a||b?' option':'')+(k===w.token?' current':''));
    }).join('');
    const guest=rolled?passenger(w):null;
    const rent=w.lanterns?12:6;
    const explain=rolled?line(t('客船会停在','Ferry stops at ')+places[guest.site]+' · '+t('摊位费 ','Rent ')+gain(guest.rent)):
      line(t('你和客船每天掷一次共用的骰子。你选方向，船顺时针。船停在你的摊位，每级收 '+rent+' 贝壳。走路不消耗骰子。','Share one roll a day. You choose a direction. The ferry moves clockwise and pays '+rent+' per stall level where it stops. Walking is always free.'));
    panel(t('潮汐环线','Tide loop')+' · '+day(w.day),
      '<div class="route">'+grid+(spent?btn('ledger',svg('sun')+t('过夜','Rest'),0,'central'):
      rolled?'<div class="central">'+dice(w.die)+'</div>':btn('roll',dice(5)+t('掷骰','Roll'),0,'central ready'))+'</div>'+
      (rolled?'<div class="choose">'+dest.map((d,k)=>btn('sail',(k?'↺ ':'↻ ')+gift(d),k?-1:1,k?'':'primary')).join('')+'</div>':
        line(spent?t('今天已走完。过夜后可以再掷，点任意地点也能直接去。','Done for today. Rest for another roll, or tap any stop to visit.'):
        t('点中间掷骰。顺时针多拿贝壳，逆时针多拿材料。','Roll in the centre. Clockwise for extra shells, counterclockwise for more blocks.')))+explain,'board');
    if(!rolled)$('panel').querySelector('.central').focus({preventScroll:true});
    for(const tile of $('panel').querySelectorAll('[data-stop]')){
      const i=+tile.dataset.stop,g=tile.getContext('2d');
      if(i<4){
        if(w.stalls[i])stall(g,80,90,89,i,w.stalls[i]);
        else g.drawImage(icon(i),32,2,96,96);
      }else actor(g,i===7?s.coat:i,80,96,88);
    }
  }
  function roll(){
    // Discard the four surplus values rather than biasing one or two.
    let n;
    do{n=crypto.getRandomValues(new Uint8Array(1))[0]}while(n>=252);
    act('roll',n%6+1);promenade();
  }
  function sail(dir){
    const w=W(),guest=passenger(w),d=landing(w,dir);
    act('sail',dir,d.site);
    travel(d.site);notice(gain(d.shells+guest.rent)+' · '+materials[d.material]+' +'+d.units);
  }
  return {summary,activities,invitation,forage,actions:{
    promenade,ledger,builder,plans,roll,sail,market,shop,festival:lanterns,
    pickDirection:()=>{
      const choice=$('panel').querySelector('.choose');
      choice.scrollIntoView({block:'nearest'});
      choice.querySelector('button').focus();
      if(!s.reduced)choice.animate([{opacity:.35},{opacity:1}],{duration:350});
    },
    light:()=>{act('light');s.minute=1140;close();notice(t('港湾灯会开始了！客船摊位费翻倍。','Lanterns lit! Double ferry rent.'),4000)},
    material:i=>{selected=i;tools.refresh();tools.select(i);$('buildTip').textContent=i<0?t('点方块收回顶层','Tap a stack to reclaim its top'):materials[i]},
    overhead:()=>{
      const flat=tools.toggle();
      $('panel').querySelector('[data-do=overhead]').textContent=flat?t('立体','3D'):t('俯视','Top');
      $('buildTip').textContent=flat?t('数字表示叠放层数','Numbers show stack height'):t('点地面搭建，点方块叠高','Tap to build or stack');
    },
    rotate:()=>tools.rotate(),
    buy:i=>{act('buy',i);market()},sell:i=>{act('sell',i);market()},craft:i=>{act('craft',i);market()},
    lease:i=>{act('lease',i,W().stalls[i]);shop(i)},
    collect:i=>{act('collect',i,finds[i]);room(story(W().events.at(-1)))},
    dig:()=>{act('dig',digId());close();s.pulse=1;notice(story(W().events.at(-1)))},
    invite:i=>{act('invite',i,W().day+1);talk(i,plan(W(),i))},
    remind:i=>{act('remind',i);talk(i,plan(W(),i))},
    meet:i=>{act('meet',i,W().day);room(story(W().events.at(-1))+' · '+materials[5]+' +1')},
    rest:()=>{
      const income=total(W());
      act('rest',W().day+1,income);reset(W());close();
      notice(day(W().day)+' · '+festival[(W().day-1)%4]+' · '+gain(income),3700);
    }
  }};
}
