export const english=new URLSearchParams(location.search).get('lang')==='en';
export const t=(zh,en)=>english?en:zh;
export const places=t(['咖啡馆','灯塔','温室','图书馆','米拉家','阿洛家','诺瓦家','家','钟楼广场'],
  ['Café','Lighthouse','Greenhouse','Library','Mira\'s','Arlo\'s','Nova\'s','Home','Clock Plaza']);
export const people=t(['米拉','阿洛','诺瓦'],['Mira','Arlo','Nova']);
export const things=t(['杯子','台灯','盆栽','书本'],['Cup','Lamp','Plant','Book']);
export const tricks=t(['碰爪','转圈','叼来小包'],['High five','Spin','Fetch the pouch']);
export const choices=t(['还是我','只是带着同样的记录','说不清'],['Still me','Just the same records','I can\'t tell']);
export const values=['same','records','uncertain'];
export const question=t('重启之后，我还是我吗？','After a restart, am I still me?');
export const note=t('合成软件演示 · 待用户确认','Synthetic software demo · Awaiting user confirmation');
export const privacy=t('我们想了解大家如何看待重启后的自己。上传内容包括昵称、随机局号、游戏选择和经历、保存与读取结果、判断、语言、设备类型和时间。仅本地保存也能完整游玩，回顾时可更改。这些是游戏中的合成行为数据，不含脑信号，不能说明人的记忆或身份可以转移。','We study how you see yourself after a restart. Sharing includes your nickname, random round ID, choices, events, save and read results, judgment, language, device type and times. Local play has all features. Change your choice in review. These synthetic game actions contain no brain signals and cannot establish transfer of human memory or identity.');
export const acts=t(['冲一壶海盐咖啡','点亮航标','给花浇水','留一张书签','挂上风铃','摆好渔灯','铺开星图','挂起串灯','敲响钟楼'],
  ['Brew sea salt coffee','Light the beacon','Water the flowers','Leave a bookmark','Hang a wind chime','Set up a lantern','Unfold a star chart','String up lights','Ring the bell']);
export const atmosphere=t([
  '街角的咖啡馆里，面包刚刚出炉。','从窗边能看见船桅。今晚由你点灯吗？','叶子上还挂着水珠。','海风翻开了窗边的书。','门口留了两双拖鞋。','潮水退了，渔网挂在门边。','桌上摊着一本航海日历。','Sam 在窗边给你留了一块阳光。','钟声能一直传到海对面。'
],[
  'Bread is fresh from the oven.','Masts on the horizon. Will you light the way?','A drop of dew rests on each leaf.','The breeze turns a page.','Two pairs of slippers wait by the door.','Low tide. Nets drying by the door.','A nautical calendar lies open.','Sam saved you a patch of sunlight.','The bell can be heard across the bay.'
]);
export const chat=t([
  ['我在温室种了薄荷。下次带几片，泡在咖啡里吧。','小时候我跟着钟声找路。现在只要闻见面包香，就知道到家了。'],
  ['今天潮水退得早。我捡到了一枚像猫爪的贝壳。','灯塔亮的时候，站在广场也能看见海面上的那束光。'],
  ['我在图书馆找到了以前的星图。快来一起看。','如果从头读同一本书，最喜欢的那页还会一样吗？']
],[
  ['I planted mint in the greenhouse. Let’s try it in coffee.','I used to follow the bell home. Now I follow the smell of bread.'],
  ['The tide was early. I found a shell shaped like a paw.','You can see the beacon from the plaza when it’s lit.'],
  ['I found an old star chart at the library. Come have a look.','If you read a book again, would you love the same page?']
]);
export const owner=i=>i===9?t('随身背包','Your bag'):i>9?people[i-10]:places[i];
export function describe([,op,x,y]){
  switch(op){
    case 'paw':return t('和 Sam 留下爪印','Made a paw print with Sam')+' · '+x+', '+y;
    case 'enter':return t('走进','Visited ')+places[x];
    case 'act':return places[x]+' · '+acts[x];
    case 'take':return t('从'+places[y]+'拿起'+things[x],'Picked up '+things[x]+' at '+places[y]);
    case 'drop':return t('把'+things[x]+'放在'+places[y],'Left '+things[x]+' at '+places[y]);
    case 'gift':return t('把'+things[x]+'送给'+people[y],'Gave '+things[x]+' to '+people[y]);
    case 'return':return t('从'+people[y]+'手里拿回'+things[x],'Got '+things[x]+' back from '+people[y]);
    case 'talk':return people[x]+' · '+(y?t('聊小镇','About town'):t('聊今天','About today'));
    case 'habit':return t('和 Sam 约好暗号','Signal for Sam')+' · '+tricks[x];
    case 'sam':return 'Sam · '+(tricks[x]||t('打招呼','Greeting'));
    default:return '';
  }
}
