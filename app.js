/* 在首次绘制时应用设备属性，避免刷新时短暂闪成其他布局。 */
function initialDeviceChoice(){
 var s=null;try{s=localStorage.getItem('tiniber_device');}catch(e){}
 var wide=window.innerWidth>=900&&window.innerWidth>window.innerHeight;
 var device=['phone','tablet','pc'].indexOf(s)>=0?s:(window.innerWidth>=1100?'pc':window.innerWidth>=600?'tablet':'phone');
 document.documentElement.setAttribute('data-device',device);
 document.documentElement.classList.toggle('device-wide',device==='pc'&&wide);
}
try{initialDeviceChoice();}catch(e){}
/* 显示图标使用本地 SVG 图形；只处理已知图标标记，不把用户文本当作 HTML。 */
var ICON_TOKEN_RE=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}][\u{FE0F}\u{FE0E}]?/gu;
var ICON_PATHS={'🚀':'rocket','🔭':'explore','📖':'codex','🧭':'compass','💠':'gem','📜':'log','✨':'sparkle','⏹':'stop','🌐':'globe','🔒':'lock','🗺':'explore','❔':'unknown','🖼':'pic','🛒':'shop','🎒':'bag','🏆':'medal','⬇️':'download','📤':'external','📥':'externalBack','📂':'folder','📋':'copy','📌':'clipboard','▸':'chevron','▾':'chevron-down','✓':'active-check',' ':'space'};
var THING_ICONS={'星云小兔':'bunny','荧光水母':'jelly','小小星龟':'turtle','月牙狐狸':'fox','猎户座':'orion','星云海':'nebula','月光领域':'moon','远古星域':'planet','提尼泊尔':'dragon','星币':'coin-ring','提尼泊尔的歌声':'music','⭐':'star','🌟':'bling','🌸':'flower','🦪':'shell','🥚':'egg','🔔':'bell','💎':'gem','🎵':'music','✦':'sparkle'};
var EXPLORE_PLACE_ICONS={orion:'compass',nebula:'nebula',moon:'moon',ancient:'planet'};
var DECOR_ICONS={d1:'star',d2:'bling',d3:'bell',d4:'planet'};
function iconMarkup(key,cls){
  var aliases={'🛒':'shop','🎒':'bag','📜':'log','🔭':'explore','📖':'codex','📤':'external','📥':'externalBack','📂':'folder','📋':'copy','📌':'clipboard','🚀':'rocket','✨':'sparkle','🧭':'compass','💠':'gem','🔒':'lock','❔':'unknown','🖼':'pic','⭐':'star','🌟':'bling','🌸':'flower','🦪':'shell','🥚':'egg','🔔':'bell','💎':'gem','🐇':'bunny','🪼':'jelly','🐢':'turtle','🦊':'fox','🌌':'orion','☁️':'nebula','🌙':'moon','🪐':'planet','🐉':'dragon','🪙':'coin-ring','🎵':'music','🏆':'medal','🌐':'globe','✓':'active-check','▸':'chevron','▾':'chevron-down'};
  var k=aliases[key]||THING_ICONS[key]||key;
  if(k==='space')return '&nbsp;';
  if(k==='coin-ring')k='gem';
  if(k==='externalBack')k='externalBack';
  if(k==='sparkle')k='sparkle';
  return '<svg class="ui-svg'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#svg-'+k+'"/></svg>';
}
function iconGlyph(key,cls){var element=new DOMParser().parseFromString(iconMarkup(key,cls),'image/svg+xml').documentElement;return document.adoptNode(element);}
var CODEX_ARCHIVE={};
function htmlIcon(raw){
  var lines=String(raw==null?'':raw).split('\n'),out='';
  var trusted=lines.every(function(t){return /^<svg class="ui-svg"[^>]*viewBox="0 0 24 24"[^>]*><use href="#svg-[a-zA-Z0-9-]+"\/><\/svg>(?: [^\n]*)?$/.test(t) || /^<img class="[a-z -]+" src="[a-zA-Z0-9_.:?=&\/-]+" alt="">$/.test(t);});
  if(trusted)return lines.join('<br>');
  function safe(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  lines.forEach(function(t,i){out+=(i?'<br>':'')+safe(t).replace(ICON_TOKEN_RE,function(s){var k=ICON_PATHS[s];return k?iconMarkup(k):s;});});return out;
}
function replaceIconPrefix(el,raw){
  var key=ICON_PATHS[raw.trim().split(/\s/)[0]]||null;
  if(!key)return false;
  if(el.querySelector('svg'))return true;
  el.innerHTML=iconMarkup(key)+' '+htmlIcon(raw.replace(/^[\uFE0E\s]*(?:🚀|🔭|📖|🧭|💠|📜|✨|⏹|🌐|🏆|🗺|❔|🖼)[\uFE0E\s]*/,''));
  return true;
}
function iconOnly(el,raw){if(el && !replaceIconPrefix(el,raw))el.textContent=raw;}
function textIconIdentity(el,key,raw){
  if(!el)return;
  if(!el.querySelector('.ctext'))el.innerHTML=iconMarkup(key)+' <span class="ctext"></span>';
  el.querySelectorAll('.ctext').forEach(function(n){n.textContent=raw.replace(/^[^\p{L}\p{N}]+/u,'').replace(/^[\uFE0F\s]+/,'');});
}
function iconText(el,raw){if(el)el.innerHTML=htmlIcon(raw);}
function finishShopIcons(){
  var lists=[['shopCoin',S.coin],['shopGem',S.gem],['exCoin',S.coin],['exGem',S.gem]];
  for(var n=0;n<lists.length;n++){var el=$(lists[n][0]);if(el&&!el.querySelector('svg')){el.innerHTML=iconMarkup(n%2?'gem':'coin-ring')+' '+lists[n][1];}}
  if($('shopCoinLabel'))$('shopCoinLabel').innerHTML=iconMarkup('coin-ring')+' '+T('walletCoin');
  if($('shopGemLabel'))$('shopGemLabel').innerHTML=iconMarkup('gem')+' '+T('walletGem');
  if($('exCoinLabel'))$('exCoinLabel').innerHTML=iconMarkup('coin-ring')+' '+T('walletCoin');
  if($('exGemLabel'))$('exGemLabel').innerHTML=iconMarkup('gem')+' '+T('walletGem');
  if($('btnFeed') && $('feedCost').querySelector('.price-text'))$('feedCost').innerHTML='<span class="price-text">'+feedCost()+'</span>'+iconMarkup('coin-ring');
}


/* ================= 配置 ================= */
var CFG = {
  file: { egg:'egg.png', baby:'baby.png', adult:'adult.png' },
  blink: { baby:'baby_blink.png', adult:'adult_blink.png' },
  look: { baby:'baby_look.png', adult:'adult_look.png' },
  bgm:'bgm.mp3', settingsMusic:'settings.mp3', sfx:'click.wav', alertSfx:'alert_sound.wav', catMeow:'cat_meow.mp3', eatSfx:'eat.mp3',
  eggCrackSfx:'egg_crack.mp3',
  radio: [], radioNames: [
    "JS aka The Best - Lo-Fi Chill",
    "Daniel Millidge - Winter",
    "APM Yoga Meditation Ensemble - Aqua Glow",
    "Inside Cuts - Sunset Chill",
    '莫扎特 - 土耳其进行曲',
    '莫扎特 - G大调小夜曲',
    '肖邦 - 降E大调夜曲 Op.9 No.2',
    '橘子 - 《孤幻梦》',
    'Inside Cuts - Violet Clouds',
    'Claude Debussy / Hikaru Shirosu - Arabesque No. 1',
    'Nstryder - Remember How To Live',
    'Tido Kang - Inevitability',
    'James Clarke - Relaxed Scene'
  ],
  verity:{ img:'verity.png', hit:'verity_hit.png', sfx:'verity.wav',
           fly:'fly.mp3', impact:'hit.wav', slap:'slap.png' },
  cat:{ happy:'cat_happy.png', surprise:'cat_surprise.png' },
  /* 商店水果：买下后进背包，在背包里喂给龙 */
  fruits: [
    { id:'apple',  name:'苹果', img:'fruit_apple.png',  price:50,  hunger:20, aff:20 },
    { id:'orange', name:'橘子', img:'fruit_orange.png', price:100, hunger:30, aff:25 },
    { id:'banana', name:'香蕉', img:'fruit_banana.png', price:200, hunger:50, aff:50 }
  ],
  /* 背包道具：坎尔比肯之牙（永久效果：抚摸金币 +50%，钻石概率翻倍；每 5 分钟掉 1 点饱食度，仅在线计时） */
  items: {
    fang: { id:'fang', name:'坎尔比肯之牙', img:'item_fang.png',
            desc:'一个来自于深奥的水域，的渊水怪。当图书馆再次记录它时，留下的只有恐惧' }
  },
  fangCoinMul:1.5, fangGemMul:2, fangHungerEvery:5*60*1000, fangHungerLoss:1,
  /* 图鉴里“新事物”的种类（名字 -> 图标），探索事件和对话关键词都会记录 */
  codexThings: {
    '星云小兔':'🐇', '荧光水母':'🪼', '小小星龟':'🐢', '月牙狐狸':'🦊',
    '猎户座':'🌌', '星云海':'☁️', '月光领域':'🌙', '远古星域':'🪐',
    '提尼泊尔':'🐉', '星币':'🪙', '提尼泊尔的歌声':'🎵'
  },
  rain:'yuaai.mp3', rainSec:25,

  petMax:3, petCooldown:2*60*60*1000, petAff:9,
  expMax:5, expCooldown:5*60*60*1000,
  feedCost:20, feedAff:15, feedHunger:20,
  hungerStart:60, hungerRate:10*60*1000, maxLv:75,

  need: function(lv){ return lv===2?100 : lv===3?150 : lv===4?200 : 400; },
  petReward: function(lv){
    if(lv===1) return {coin:20,  g1:0.10, g10:0.001};
    if(lv===2) return {coin:40,  g1:0.15, g10:0.005};
    if(lv===3) return {coin:80,  g1:0.20, g10:0.01};
    if(lv===4) return {coin:160, g1:0.25, g10:0.015};
    return {coin: 160+(lv-4)*80, g1:0.25, g10:0.015};
  }
};
CFG.radio = [];
for(var ri=1; ri<=7; ri++) CFG.radio.push('radio'+ri+'.mp3');
CFG.radio.push('nh_bgm.mp3');
for(var rj=8; rj<=11; rj++) CFG.radio.push('radio'+rj+'.mp3');
CFG.radio.push('bgm.mp3');


/* ===== 弹窗/抽屉动画已移除（简化版）：只保留显示/隐藏 ===== */
var ROOT_USE_NATIVE=false;
var ROOT_DURATION=0, stageRoot=null;

function setCardOpen(el,open){ if(el) el.classList.toggle('card-open',!!open); }
function stopCardMotion(el){}
function settleRootMotion(el){}
function toggleSheet(panel,on){}
function hideRootLeaving(el){}
function releaseRootFocus(el){}
function releaseRoot(el){ if(el) el.inert=false; }
function armRootRelease(el){}
function cancelRootRelease(el){}
function focusRoot(el){}
function applyRootMotion(el,open){}
function syncRootMotion(el){}
function finishRootMotion(el){}
function staticRootStart(el){}
function stopStaticDrawer(el){}
function normalizeStaticDrawer(el){}
function resetStaticDrawer(el){}
function rootStaticRequest(el,show){}
function styleSupportsRootDrawer(){ return false; }
function panelInert(panel,off){ if(panel && panel.inert!==!!off) panel.inert=!!off; }
function rootAnchor(el){}
function drawerResize(){}
function isOpenDialogTarget(target){ return activeModalTarget(); }
function activeModalTarget(){
  var list=document.querySelectorAll('.modal.on,.chatbox.on,.langsel.on');
  return list.length ? list[list.length-1] : null;
}
function retainDialogTargetClick(e){
  /* 不再拦截任何点击 */
  return;
}
function guardRootPointer(e){ /* 已移除 */ }

/* 真正的弹窗开关（简化为加/去 .on 类） */
function revealRoot(el){
  if(!el) return;
  if(el.matches && el.matches('.langsel')){
    document.querySelectorAll('.langsel.on').forEach(function(x){ if(x!==el) x.classList.remove('on'); });
    el.classList.add('on');
    /* 关键：之前 setRootVisible 关闭时把该元素设成了 inert，打开时必须解除，否则点击无反应 */
    el.inert=false; el.removeAttribute('inert');
    if(el.querySelectorAll) el.querySelectorAll('[inert]').forEach(function(n){ n.removeAttribute('inert'); n.inert=false; });
    el.style.pointerEvents='auto';
    return;
  }
  stageRoot=el;
  /* 关闭其他已打开的弹窗 */
  document.querySelectorAll('.modal.on,.chatbox.on').forEach(function(x){
    if(x!==el) setRootVisible(x,false);
  });
  el.inert=false;
  el.classList.add('on');
  el.removeAttribute('inert');
  if(el._panel){ el._panel.inert=false; el._panel.removeAttribute('inert'); }
  if(el._face) el._face.inert=true;
  if(el.querySelector && el.querySelector('[inert]')){
    el.querySelectorAll('[inert]').forEach(function(n){ n.removeAttribute('inert'); n.inert=false; });
  }
  el.style.visibility='';
}
function setRootVisible(id,show){
  var el=(typeof id==='string') ? document.getElementById(id) : id;
  if(!el) return false;
  var visible=(show!==false);
  el.classList.toggle('on',visible);
  if(visible){
    el.inert=false; el.removeAttribute('inert');
    if(el._panel){ el._panel.inert=false; el._panel.removeAttribute('inert'); }
    if(el._face) el._face.inert=true;
    if(el.querySelectorAll) el.querySelectorAll('[inert]').forEach(function(n){ n.removeAttribute('inert'); n.inert=false; });
  } else {
    el.inert=true;
    if(el._panel) el._panel.inert=true;
  }
  return visible;
}
/* 兼容：原代码调用 initRootMotion()，这里改为空操作（并杜绝给它加 root-motion-ready 类） */
function initRootMotion(){
  document.querySelectorAll('.modal').forEach(function(el){ el.classList.remove('root-motion-ready','has-motion','root-ready','root-exiting','root-leaving','has-static-drawer'); el.inert=true; });
  var chat=document.getElementById('chatbox');
  if(chat){ chat.classList.remove('root-motion-ready'); chat.inert=true; }
}

/* 小猫造型（内嵌，保证设置面板能显示） */
CFG.catGem='data:image/png;base64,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';
CFG.catCoin='data:image/png;base64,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';
CFG.coinIcon='data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIyNy4wNzA1IiBoZWlnaHQ9IjI2LjM5NzA1IiB2aWV3Qm94PSIwLDAsMjcuMDcwNSwyNi4zOTcwNSI+PGRlZnM+PGxpbmVhckdyYWRpZW50IHgxPSIyNDAuMDAxNiIgeTE9IjE2Ny40MzM3OCIgeDI9IjI0MC4wMDE2IiB5Mj0iMTkzLjMzMDgxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZWEwMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2Q0YzIwMCIvPjwvbGluZWFyR3JhZGllbnQ+PHJhZGlhbEdyYWRpZW50IGN4PSIyMzkuODA4ODYiIGN5PSIxODAuMDAwMDEiIHI9IjEwLjE2ODY3IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZjQ4MCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2YxZTc3OCIvPjwvcmFkaWFsR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzkuODAxNDQiIHkxPSIxNzAuNDA3NDQiIHgyPSIyMzkuODAxNDQiIHkyPSIxNzYuMjkzODgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMyI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNDQzMTQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC4wOTAyIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI0MC4yMDUxIiB5MT0iMTY3LjIzMzQ4IiB4Mj0iMjQwLjIwNTEiIHkyPSIxNzMuMTE5OTIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItNCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNDQzMTQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC4wOTAyIi8+PC9saW5lYXJHcmFkaWVudD48cmFkaWFsR3JhZGllbnQgY3g9IjIzOS43NDQ1IiBjeT0iMTczLjExOTkyIiByPSI1LjAxMTM1IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTUiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwLjQ0MzE0Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuMDkwMiIvPjwvcmFkaWFsR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDAuMDc4MDYiIHkxPSIxODAuMzE0NjYiIHgyPSIyNDAuMDc4MDYiIHkyPSIxODkuNDU2MjUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItNiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZGViNTAwIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNkZWI1MDAiIHN0b3Atb3BhY2l0eT0iMC42Nzg0MyIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yMjYuNjUyMjYsLTE2Ny4xODM3NSkiPjxnIHN0cm9rZS1taXRlcmxpbWl0PSIxMCI+PHBhdGggZD0iTTI1My4xMDA2NCwxODAuMzgyMjljMCw3LjE1MTI3IC01Ljg2NTM1LDEyLjk0ODUyIC0xMy4xMDA2NCwxMi45NDg1MmMtNS43ODcxNSwwIC0xMC42OTc4NywtMy43MDg4NiAtMTIuNDMxNzksLTguODUyOTJjLTAuMjYzODUsLTEuNTk3NTUgLTAuNTE3MzksLTMuMDMxNjQgLTAuNjY1NjUsLTQuMzg0MzRjMC4wODc1OSwtMy45NTY5NiAxLjk3MTA5LC03LjQ3NjQ1IDQuODc2ODgsLTkuNzkzODRjMC4xODQ3LC0wLjAyMTIzIDAuMzg1NjEsLTAuMTA3OTcgMC41ODY1MiwtMC4zMDg4OWMwLjA5Mzg0LC0wLjA5Mzg0IDAuMTYyNzcsLTAuMTg3NjcgMC4yMTE3NSwtMC4yNzk4NWMyLjEwOTgzLC0xLjQzNjMyIDQuNjY2NzEsLTIuMjc3MjEgNy40MjIyOSwtMi4yNzcyMWM3LjIzNTI5LDAgMTMuMTAwNjQsNS43OTcyNSAxMy4xMDA2NCwxMi45NDg1MnoiIGZpbGw9InVybCgjY29sb3ItMSkiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0OS45Nzc1MywxODAuMDAwMDFjMCw1LjM4Mzc2IC00LjU1MjY2LDkuNzQ4MTYgLTEwLjE2ODY3LDkuNzQ4MTZjLTUuNjE2MDEsMCAtMTAuMTY4NjcsLTQuMzY0NCAtMTAuMTY4NjcsLTkuNzQ4MTZjMCwtNS4zODM3NiA0LjU1MjY3LC05Ljc0ODE2IDEwLjE2ODY3LC05Ljc0ODE2YzUuNjE2MDEsMCAxMC4xNjg2Nyw0LjM2NDQgMTAuMTY4NjcsOS43NDgxNnoiIGZpbGw9InVybCgjY29sb3ItMikiIHN0cm9rZS1vcGFjaXR5PSIwLjUwMTk2IiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzQuMDE3MTUsMTc3LjYzMjk2YzAsMCAyLjExODU2LC0zLjM2NTQ0IDQuODgxNTYsLTMuODg0NjljMy4xMTA2NSwtMC41ODQ1OSA2LjkxNTQxLDEuODg2MTIgNy4wODQxNSw2LjI1NThjLTAuNDAwMyw1Ljc4ODY0IC00LjcyNzU1LDYuODI2OSAtNy45MzcyNCw2LjE1MTcyYy0yLjIwNTk1LC0wLjQ2NDA0IC0zLjcyMjY2LC0yLjEwMDUgLTMuNzIyNjYsLTIuMTAwNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZDBiZjAwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yMzAuMzUwOTUsMTg4Ljg2MzA0Yy0wLjMxMjM1LC0wLjM5MDQzIDAuMDc4MDksLTAuNzAyNzkgMC4wNzgwOSwtMC43MDI3OWwwLjQxNzI4LC0wLjMzMTQxYzAuNDUwMTEsLTAuMjk5MTkgMC43NDY0MSwtMC40NjE5MyAwLjk3Njk4LC0wLjk1NDQyYzAsMCAwLjIyMzYxLC0wLjQ0NzIxIDAuNjcwODIsLTAuMjIzNjFjMC40NDcyMSwwLjIyMzYgMC4yMjM2LDAuNjcwODIgMC4yMjM2LDAuNjcwODJjLTAuMzM1NzcsMC42NDM2IC0wLjcxODc5LDAuOTM5NTkgLTEuMzE2NywxLjMzOTI2bC0wLjM0NzI5LDAuMjgwMjRjMCwwIC0wLjM5MDQzLDAuMzEyMzUgLTAuNzAyNzgsLTAuMDc4MDl6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzMS42NTM2NSwxOTEuMDEyODljLTAuNDc0MzQsLTAuMTU4MTIgLTAuMzE2MjMsLTAuNjMyNDYgLTAuMzE2MjMsLTAuNjMyNDZsMC4xOTcyNCwtMC40MjQ4YzAuNTIzOTMsLTAuNTIyOTggMS41NjAxLC0xLjAyMjM5IDEuNjE3MDcsLTEuNzgxNDhjMCwwIDAuMDcwNzEsLTAuNDk0OTcgMC41NjU2OSwtMC40MjQyNmMwLjQ5NDk4LDAuMDcwNzEgMC40MjQyNiwwLjU2NTY5IDAuNDI0MjYsMC41NjU2OWMtMC4yMDYzOCwxLjE0MzIxIC0xLjEyMDU3LDEuNTY2MjcgLTEuODk5OTEsMi4zNDcxNmwwLjA0NDMzLDAuMDMzOTNjMCwwIC0wLjE1ODExLDAuNDc0MzQgLTAuNjMyNDUsMC4zMTYyM3oiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM0LjU1NzQ4LDE5MS4yOTIxNmMtMC4wNTY4MiwwLjEzNDU4IC0wLjE4MDkzLDAuMjgxNTggLTAuNDUyMDMsMC4yODE1OGMtMC41LDAgLTAuNSwtMC41IC0wLjUsLTAuNWwwLjIyMjY1LC0wLjQ5MjQ5YzAuNjE0NDksLTAuNDA1MzcgMC45Nzg0MiwtMC43NjU4OSAxLjE3MjgsLTEuNDc5ODNjMCwwIDAuMTM3MzYsLTAuNDgwNzYgMC42MTgxMiwtMC4zNDM0YzAuNDgwNzYsMC4xMzczNiAwLjM0MzQsMC42MTgxMiAwLjM0MzQsMC42MTgxMmMtMC4yNTkyMiwwLjg3NTg5IC0wLjY5NDg4LDEuNDA3MTcgLTEuNDA0OTQsMS45MTYwMXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM2LjEyODUxLDE5Mi4yMjA1OGMwLC0wLjI0MjYyIDAuMTE3NzMsLTAuMzY3NTEgMC4yMzg5MywtMC40MzE4YzAuMzY4MTMsLTAuNjcwMTIgMC43MzYwNCwtMS4xMDU3NSAwLjYwNzExLC0xLjk0NDA5YzAsMCAtMC4wNzA3MSwtMC40OTQ5OCAwLjQyNDI2LC0wLjU2NTY5YzAuNDk0OTgsLTAuMDcwNzEgMC41NjU2OSwwLjQyNDI2IDAuNTY1NjksMC40MjQyNmMwLjE1Nzk4LDEuMTc0NzUgLTAuMzE3NzksMS43NDY4NyAtMC44MTIzMiwyLjc0MDkybC0wLjUyMzY3LDAuMjc2MzljMCwwIC0wLjUsMCAtMC41LC0wLjV6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzOS4xMDM1OCwxOTMuMDk1MzVjLTAuNDE2MDIsLTAuMjc3MzUgLTAuMTM4NjgsLTAuNjkzMzggLTAuMTM4NjgsLTAuNjkzMzhsMC4wODgxOCwtMC4wODkzOGMwLjIwNjkxLC0wLjcxOTU0IDAuNDQxNDEsLTEuMjQ1MjIgMC40Mzk1LC0yLjAwMzQxYzAsMCAwLC0wLjUgMC41LC0wLjVjMC41LDAgMC41LDAuNSAwLjUsMC41Yy0wLjAwMTg4LDAuODU0NzUgLTAuMjQ5NzMsMS40NzM0OSAtMC40Nzc5NywyLjI3ODEzbC0wLjIxNzY1LDAuMzY5MzZjMCwwIC0wLjI3NzM1LDAuNDE2MDMgLTAuNjkzMzgsMC4xMzg2OHoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQxLjU5ODE2LDE5My4xMDI4NmMtMC41LDAgLTAuNSwtMC41IC0wLjUsLTAuNWwwLjA1Mjc5LC0wLjM3NjUxYzAuMzUwNjcsLTAuNzAwNTkgMC42MTE0NCwtMS4xMTEwNyAwLjQxNzg2LC0xLjg4NTE2YzAsMCAtMC4xMDg0NiwtMC40ODgwOSAwLjM3OTYzLC0wLjU5NjU2YzAuNDg4MDksLTAuMTA4NDYgMC41OTY1NiwwLjM3OTYzIDAuNTk2NTYsMC4zNzk2M2MwLjIxMDg3LDEuMDM5NTkgLTAuMDM3NjgsMS42MjQ0NyAtMC40OTk2MiwyLjU0OTNsMC4wNTI3OSwtMC4wNzA3YzAsMCAwLDAuNSAtMC41LDAuNXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQzLjg5MTg0LDE5My4xMDI4NmMtMC41LDAgLTAuNSwtMC41IC0wLjUsLTAuNWwwLjAwNTAyLC0wLjM3NjUzYzAuMTQ4NCwtMS4wMjA2OSAwLjA4MjU3LC0yLjA3NDQ5IC0wLjAwMzMsLTMuMDk4OTNjMCwwIC0wLjA0MTUzLC0wLjQ5ODI3IDAuNDU2NzUsLTAuNTM5NzljMC40OTgyOCwtMC4wNDE1MyAwLjUzOTc5LDAuNDU2NzUgMC41Mzk3OSwwLjQ1Njc1YzAuMDkxMzUsMS4xMDIzMyAwLjE1MTE2LDIuMjI1MDggLTAuMDAzMjksMy4zMjM0bDAuMDA1MDIsMC4yMzUxMWMwLDAgMCwwLjUgLTAuNSwwLjV6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0NS40OTIyMiwxOTEuNDcxNjNjLTAuNDc0MzQsLTAuMTU4MTIgLTAuMzE2MjIsLTAuNjMyNDYgLTAuMzE2MjIsLTAuNjMyNDZsMC4wNTA3OSwtMC4wNzEyNWMwLC0wLjczOTA4IDAsLTEuNDc4MTUgMCwtMi4yMTcyM2MwLDAgMCwtMC41IDAuNSwtMC41YzAuNSwwIDAuNSwwLjUgMC41LDAuNWMwLDAuNzM5MDggMCwxLjQ3ODE1IDAsMi4yMTcyM2wtMC4xMDIxMSwwLjM4NzQ4YzAsMCAtMC4xNTgxMiwwLjQ3NDM1IC0wLjYzMjQ2LDAuMzE2MjN6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0OS4yMzgwMSwxODguNjkyMDhjLTAuNDQ3MjEsMC4yMjM2IC0wLjY3MDgyLC0wLjIyMzYxIC0wLjY3MDgyLC0wLjIyMzYxbC0wLjIxNDYxLC0wLjQzMTM4Yy0wLjE2NTA1LC0wLjI0NzAzIC0wLjMxNzM2LC0wLjQ5NTE2IC0wLjQ1ODg1LC0wLjc0ODUxYzAuMDE1MSwwLjA2Njc4IDAuMDE1MSwwLjExNTI2IDAuMDE1MSwwLjExNTI2Yy0wLjAwNjA2LDAuODg5NzcgMC4yODQzNCwxLjY2NDQzIDAuNjQ1MDEsMi40NzI5bDAuMTEyNzUsMC41Nzk2YzAsMCAwLjA4MjIsMC40OTMyIC0wLjQxMSwwLjU3NTRjLTAuNDkzMTksMC4wODIyIC0wLjU3NTM5LC0wLjQxMSAtMC41NzUzOSwtMC40MTFsLTAuMDQwMTcsLTAuMzM3ODZjLTAuNDE4NzEsLTAuOTQ1MzYgLTAuNzI1NDIsLTEuODQwOTggLTAuNzMxMiwtMi44NzkwNGMwLDAgMCwtMC41IDAuNSwtMC41YzAuMTU5NDksMCAwLjI2ODExLDAuMDUwODggMC4zNDIwOCwwLjEyMDE3Yy0wLjEyMjI1LC0wLjIzNDQ1IC0wLjIzNjA3LC0wLjQ3NDQgLTAuMzQyOTIsLTAuNzIyOTdjMCwwIC0wLjE5Njk2LC0wLjQ1OTU3IDAuMjYyNjIsLTAuNjU2NTNjMC40NTk1OCwtMC4xOTY5NiAwLjY1NjUzLDAuMjYyNjEgMC42NTY1MywwLjI2MjYxYzAuMTg2NTUsMC40MzY3MSAwLjM5ODYsMC44NDA1MyAwLjY0MTAxLDEuMjM3NDhjMC4yMjQ5LDAuMDQ4ODcgMC4zOTMzNSwwLjI0OTA2IDAuMzkzMzUsMC40ODg2YzAsMC4wMzY4OSAtMC4wMDQsMC4wNzI4NSAtMC4wMTE1NywwLjEwNzQ2YzAuMTQ0NDQsMC4wODc2NiAwLjI0MDk0LDAuMjQ2NDMgMC4yNDA5NCwwLjQyNzc0YzAsMC4xMzk3MiAtMC4wNTczMSwwLjI2NjA1IC0wLjE0OTcsMC4zNTY3OGMtMC4wNDMwMywwLjA2MTQ1IC0wLjEwNzg2LDAuMTE5MjUgLTAuMjAzMTUsMC4xNjY4OXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjUwLjYxNDIyLDE4Ni45MzM1OGMtMC40NDcyMSwwLjIyMzYgLTAuNjcwODIsLTAuMjIzNiAtMC42NzA4MiwtMC4yMjM2bDAuMDE3MiwtMC4wMjI5NmMtMC40MTUwMywtMC40MTc0NiAtMC43MzAxLC0wLjg4NTg1IC0xLjE0Njg0LC0xLjI5OTc2YzAsMCAtMC4zNTM1NiwtMC4zNTM1NSAwLC0wLjcwNzExYzAuMzUzNTYsLTAuMzUzNTYgMC43MDcxMSwwIDAuNzA3MTEsMGMwLjQxNTAzLDAuNDE3NDYgMC43MzAxLDAuODg1ODUgMS4xNDY4NCwxLjI5OTc2bDAuMTcwMTIsMC4yODI4NmMwLDAgMC4yMjM2MSwwLjQ0NzIxIC0wLjIyMzYxLDAuNjcwODJ6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI1MS43MzgxLDE4NS42MTY2M2MtMC4zNTM1NiwwLjM1MzU2IC0wLjcwNzEsMCAtMC43MDcxLDBsLTAuMTE5NDUsLTAuMTIyMzVjLTAuNTM2NTQsLTAuNDQ3MTEgLTEuMDM2MzQsLTEuMDExODYgLTEuNjYyLC0xLjMxMzExYzAsMCAtMC40NDcyMSwtMC4yMjM2IC0wLjIyMzYxLC0wLjY3MDgyYzAuMjIzNiwtMC40NDcyMSAwLjY3MDgyLC0wLjIyMzYxIDAuNjcwODIsLTAuMjIzNjFjMC43MDM1MywwLjM2MTM5IDEuMjQ2MTYsMC45MzE5NiAxLjg1NDk4LDEuNDM5MzFsMC4xODYzNywwLjE4MzQ3YzAsMCAwLjM1MzU2LDAuMzUzNTYgMCwwLjcwNzExeiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTMuMTY5MzcsMTgyLjc4NDgzYy0wLjEyMTI3LDAuNDg1MDcgLTAuNjA2MzQsMC4zNjM4IC0wLjYwNjM0LDAuMzYzOGwtMC4xNzAyOCwtMC4wNDI1N2wwLjIwOTI3LDAuMTUxNDNjMCwwIDAuNCwwLjMgMC4xLDAuN2MtMC4zLDAuNCAtMC43LDAuMSAtMC43LDAuMWwtMC4yMjk0MywtMC4xODIxNWMtMC41MTIwNSwtMC4yNTg5NyAtMC44MDMyNiwtMC4zMzQ2NSAtMS4zODE5NywtMC4zMjk1YzAsMCAtMC41LDAgLTAuNSwtMC41YzAsLTAuNSAwLjUsLTAuNSAwLjUsLTAuNWMwLjEwNzM2LDAuMDAwNzYgMC4yMDkwNSwwLjAwMzg4IDAuMzA2NDksMC4wMDk2OWMtMC4yMTU4MywtMC4wODY0IC0wLjQzMjk2LC0wLjE3Nzc3IC0wLjY1NjM2LC0wLjI3MzQxYzAsMCAtMC40NTk1NywtMC4xOTY5NiAtMC4yNjI2MSwtMC42NTY1M2MwLjE5Njk2LC0wLjQ1OTU4IDAuNjU2NTMsLTAuMjYyNjEgMC42NTY1MywtMC4yNjI2MWMwLjcwMTYyLDAuMzAxIDEuMzIwODksMC41NTMxIDIuMDY1MDgsMC43MzkwNmwwLjMwNTgyLDAuMDc2NDZjMCwwIDAuNDg1MDcsMC4xMjEyNyAwLjM2MzgsMC42MDYzNHoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjUyLjY3Mjc4LDE3OC41NDA2OWMwLjIyMzYsMC40NDcyMSAtMC4yMjM2LDAuNjcwODIgLTAuMjIzNiwwLjY3MDgybC0wLjUzMzI2LDAuMjU5NDFjLTAuMDI2OCwwLjAwNDA0IC0wLjA1MzU0LDAuMDA3OTMgLTAuMDgwMjIsMC4wMTE2NWMwLjI5NzE5LDAuMDU5MDEgMC41OTg5MywwLjExODUyIDAuOTE5MzIsMC4xNjI5NmwwLjA4MjIsLTAuMDA1MDNjMCwwIDAuNSwwIDAuNSwwLjVjMCwwLjIwNTQxIC0wLjA4NDM4LDAuMzI2NDMgLTAuMTgzODIsMC4zOTc3NGwwLjE2NDE2LDAuMDI5NDVjMCwwIDAuNDkwMjksMC4wOTgwNiAwLjM5MjIzLDAuNTg4MzVjLTAuMDk4MDYsMC40OTAyOSAtMC41ODgzNSwwLjM5MjIzIC0wLjU4ODM1LDAuMzkyMjNsLTAuMjg0MjIsLTAuMDY2NzRjLTAuNTQ4MTIsMCAtMS4wNjgyMiwtMC4wMDc1NCAtMS42MTEzMiwwLjA3MTQzYzAsMCAtMC40OTQ5OCwwLjA3MDcxIC0wLjU2NTY5LC0wLjQyNDI2Yy0wLjA3MDcxLC0wLjQ5NDk4IDAuNDI0MjYsLTAuNTY1NjkgMC40MjQyNiwtMC41NjU2OWMwLjI1NjQ5LC0wLjAzNjA3IDAuNTA4MzMsLTAuMDU2MTcgMC43NTk5NiwtMC4wNjczOWMtMC41NzQ0NiwtMC4xMTczNiAtMS4xMjAzNiwtMC4yMzgyNCAtMS43NTk2NCwtMC4yMzczOWMwLDAgLTAuNSwwIC0wLjUsLTAuNWMwLC0wLjExMjk2IDAuMDI1NTIsLTAuMjAwNCAwLjA2NTAzLC0wLjI2ODA5Yy0wLjExMzQ1LC0wLjA2NzM2IC0wLjIxNzk1LC0wLjE5MTQ0IC0wLjIxNzk1LC0wLjQyMDAyYzAsLTAuNSAwLjUsLTAuNSAwLjUsLTAuNWMwLjU2ODA2LDAgMS4xMjI2LDAuMDE5NzMgMS42ODU4NywtMC4wNTM3MmwwLjM4NDIyLC0wLjE5OTMyYzAsMCAwLjQ0NzIxLC0wLjIyMzYgMC42NzA4MiwwLjIyMzYxeiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTAuMDkyOTUsMTcxLjk1MzE4YzAuMjAwODgsMC4yNTExIDAuMTExMDcsMC40Njk5IDAuMDIxNCwwLjU5NDA5YzAuMTQ1MDMsLTAuMDM4IDAuNDEzMTksLTAuMDU1NTYgMC41NzA1NywwLjI1OTIxYzAuMjIzNiwwLjQ0NzIxIC0wLjIyMzYsMC42NzA4MiAtMC4yMjM2LDAuNjcwODJsLTAuNDMxMzgsMC4yMTQ2MWMtMC4wNDk4MSwwLjAzMzMgLTAuMDk5MDYsMC4wNjYwOCAtMC4xNDc4NiwwLjA5ODI2YzAuMjE5NjMsLTAuMDkwNyAwLjQ0MjI1LC0wLjE3ODkzIDAuNjc3MDEsLTAuMjQ2OTJsMC4zMjE5MiwtMC4wODA3NmMwLDAgMC40ODUwNywtMC4xMjEyNyAwLjYwNjM0LDAuMzYzOGMwLjEyMTI3LDAuNDg1MDcgLTAuMzYzODEsMC42MDYzNCAtMC4zNjM4MSwwLjYwNjM0bC0wLjI4OTczLDAuMDcyMTVjLTAuMjQxNTcsMC4wNjc5MiAtMC40NjkyNCwwLjE1MzU1IC0wLjY5MzE0LDAuMjQyMjFjMC4wMTUzMSwwLjAxNzIxIDAuMDMwMzksMC4wMzYxIDAuMDQ1MTgsMC4wNTY4YzAuMDA1MTksMC4wMDcyNyAwLjAxMDE4LDAuMDE0NTEgMC4wMTQ5MywwLjAyMTcyYzAuMDcwNCwtMC4wNDIyMSAwLjEyODk1LC0wLjA1ODk0IDAuMTI4OTUsLTAuMDU4OTRjMC4xNjM3NywtMC4wNDYwNCAwLjMyNzUyLC0wLjA5MjEgMC40OTEyOSwtMC4xMzgxNGwwLjQxNjM5LC0wLjIxMDZjMCwwIDAuNDQ3MjIsLTAuMjIzNiAwLjY3MDgyLDAuMjIzNjFjMC4yMjM2LDAuNDQ3MjEgLTAuMjIzNjEsMC42NzA4MiAtMC4yMjM2MSwwLjY3MDgybC0wLjUwMTA4LDAuMjQ4MTRjLTAuMTkzMDMsMC4wNTU4OSAtMC4zODYwNywwLjExMTggLTAuNTc5MDksMC4xNjc2OWMwLDAgLTAuMzgxODIsMC4xMDkwOSAtMC41NjIxNCwtMC4yMDc0M2MtMC4xNTg0NSwwLjExMjUyIC0wLjMxNjg5LDAuMjI1MDMgLTAuNDc1MzQsMC4zMzc1NWwtMC4xMTI0MywwLjExMzJjMC4wMTE4OSwtMC4wMDA3OCAwLjAxODYxLC0wLjAwMDc4IDAuMDE4NjEsLTAuMDAwNzhjMC44ODc2MiwwIDEuODM4MTksMC4xMTkzMiAyLjY5MTUyLC0wLjEzMzY3bDAuMjEzODIsLTAuMDE5MjRjMCwwIDAuNSwwIDAuNSwwLjVjMCwwLjQ1MzgxIC0wLjQxMTksMC40OTU3MyAtMC40ODc5OSwwLjQ5OTYxYzAuNDExNTMsMC4wNTUxOSAwLjQxMTUzLDAuNDk0MzMgMC40MTE1MywwLjQ5NDMzbC0wLjM2MjY0LDAuNTU3MjFjLTAuNzAyODYsMC4xOTkzMiAtMS40MTI2NiwwLjIyMDg2IC0yLjA4MTE4LDAuNTE0YzAsMCAtMC40NTk1NywwLjE5Njk2IC0wLjY1NjUzLC0wLjI2MjYxYy0wLjE5Njk2LC0wLjQ1OTU4IDAuMjYyNjEsLTAuNjU2NTMgMC4yNjI2MSwtMC42NTY1M2MwLjY0NTYyLC0wLjI3MTYyIDEuMjk0NTQsLTAuMzI5NzYgMS45NTg0LC0wLjQ5MjE5YzAuMDIyNzIsLTAuMDI3NTQgMC4wNDk3MSwtMC4wNTM0IDAuMDgxNzksLTAuMDc1OTZjLTAuODI5MzIsMC4xNDM4IC0xLjY4NDI2LDAuMDc1MDUgLTIuNTMxMzQsMC4wNzUwNWMwLDAgLTAuNSwwIC0wLjUsLTAuNWMwLC0wLjA0NDY3IDAuMDAzOTksLTAuMDg1MzUgMC4wMTEyNiwtMC4xMjIzOWMtMC4xMzE0NCwwLjA0MDk3IC0wLjMwMzk2LDAuMDM2ODEgLTAuNDc2NDYsLTAuMTM1N2MtMC4zNTM1NiwtMC4zNTM1NiAwLC0wLjcwNzExIDAsLTAuNzA3MTFsMC4zMjE3NiwtMC4zMTk4OGMtMC4wNDE4MiwwLjAwNzk0IC0wLjA4NDA5LDAuMDE1MTUgLTAuMTI2ODYsMC4wMjE1N2MwLDAgLTAuNDk0OTgsMC4wNzA3MSAtMC41NjU2OSwtMC40MjQyN2MtMC4wMTIwNiwtMC4wODQzOCAtMC4wMDc2NywtMC4xNTY0NCAwLjAwNzksLTAuMjE3OTJjLTAuMTM2NzUsMC4wMjA5MyAtMC4yNzk2MSwwLjAzMzE0IC0wLjQzMDQsMC4wMzU1NmMwLDAgLTAuNDkwOTEsMCAtMC40OTk4OCwtMC40ODY0MmMtMC4wOTk5NiwtMC4wMzc3IC0wLjE5ODEyLC0wLjExODA5IC0wLjI2NTUyLC0wLjI3NTM2Yy0wLjE5Njk2LC0wLjQ1OTU4IDAuMjYyNjEsLTAuNjU2NTMgMC4yNjI2MSwtMC42NTY1M2MwLjY5MzU5LC0wLjI5Njk0IDEuMjIwNzgsLTAuNzIxMTcgMS44ODQ3NiwtMS4wNTgwM2wwLjI5MzU0LC0wLjI0OTA0YzAsMCAwLjM5MDQzLC0wLjMxMjM0IDAuNzAyNzgsMC4wNzgwOXpNMjUyLjQzOTM4LDE3Ni43OTg0NmMtMC4wMjExMywwLjAwNTg3IC0wLjA0MjI5LDAuMDExNTUgLTAuMDYzNDcsMC4wMTcwN2MwLjAwMjMyLDAuMDAwMjYgMC4wMDQ2MiwwLjAwMDUyIDAuMDA2OSwwLjAwMDh6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIyOC4wMjQxNSwxODYuOTQ1MTFjMCwtMC41IDAuNSwtMC41IDAuNSwtMC41bDAuMTU4NjYsMC4wMDUwMmMwLjYzMTc4LC0wLjA4NzYzIDIuNjE4MTMsLTAuMzQ4NTMgMi44NjU4NSwtMC44NTI3NmMwLDAgMC4yNzczNSwtMC40MTYwMyAwLjY5MzM4LC0wLjEzODY4YzAuNDE2MDIsMC4yNzczNSAwLjEzODY3LDAuNjkzMzggMC4xMzg2NywwLjY5MzM4Yy0wLjY1NjEsMC44NjcyOCAtMi40NDUxNywxLjEyNTMzIC0zLjU1NjQ3LDEuMjg4MDFsLTAuMzAwMDgsMC4wMDUwM2MwLDAgLTAuNSwwIC0wLjUsLTAuNXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjI3Ljk0NDE1LDE4NS40NjYxMWwwLjI4OTczLC0wLjA3MjE1YzAuNjE2ODMsLTAuMTc0OTYgMS40MjA0OSwtMC4zMjI3NSAxLjg0ODEyLC0wLjc5MDI3YzAsMCAwLjM1MzU1LC0wLjM1MzU2IDAuNzA3MTEsMGMwLjM1MzU2LDAuMzUzNTYgMCwwLjcwNzExIDAsMC43MDcxMWMtMC42MzEyNywwLjU5ODE5IC0xLjQ0NTI5LDAuODA0NTEgLTIuMjgwNTEsMS4wNDQ2OGwtMC4zMjE5MiwwLjA4MDc3YzAsMCAtMC4xNzg5NCwwLjA0NDczIC0wLjM0NjYzLC0wLjAyODgyYy0wLjAwMDQyLC0wLjA3NTU2IC0wLjAwMDY5LC0wLjE1MTEyIC0wLjAwMDg1LC0wLjIyNjY4Yy0wLjAzMTQxLC0wLjIwNzg3IC0wLjA2MzE0LC0wLjQxMjkzIC0wLjA5NTAzLC0wLjYxNTM1YzAuMDk4NTEsLTAuMDczOTMgMC4xOTk5NywtMC4wOTkzIDAuMTk5OTcsLTAuMDk5M3oiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjMwLjM2NDg2LDE4Mi42NzUwOWMwLDAgMC40NDcyMiwtMC4yMjM2MSAwLjY3MDgyLDAuMjIzNjFjMC4yMjM2LDAuNDQ3MjEgLTAuMjIzNjEsMC42NzA4MiAtMC4yMjM2MSwwLjY3MDgyYy0xLjAxODg2LDAuNTA2NTEgLTIuMTQyMzUsMC42Mzg3OSAtMy4yNjQ3NSwwLjc4MjEzYy0wLjA1NTA1LC0wLjMzMjI4IC0wLjEwOTUzLC0wLjY1NzUgLTAuMTYyNTksLTAuOTc2NDJjMS4wMTgxOSwtMC4xNDUxNSAyLjA2MjkzLC0wLjIzODUxIDIuOTgwMTMsLTAuNzAwMTR6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIyOS42MTAwOSwxODEuMzQxNzhjMCwwIDAuNDgwNzYsLTAuMTM3MzYgMC42MTgxMiwwLjM0MzRjMC4xMzczNiwwLjQ4MDc2IC0wLjM0MzQsMC42MTgxMiAtMC4zNDM0LDAuNjE4MTJjLTAuODE5MzksMC4yMjcyOCAtMS43Mzc3MSwwLjI5NTA0IC0yLjYyNDYyLDAuMzE1OGMtMC4wNTQ3NCwtMC4zMzcyMSAtMC4xMDY5NCwtMC42Njc2NiAtMC4xNTU1MSwtMC45OTIyOWMwLjg0NDI5LC0wLjAwOTQ3IDEuNzQxODYsLTAuMDU4NjYgMi41MDU0LC0wLjI4NTAzeiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMjkuNTE4MDgsMTc5Ljc5MzQyYzAsMCAwLjUsMCAwLjUsMC41YzAsMC41IC0wLjUsMC41IC0wLjUsMC41Yy0wLjg3MDM3LDAgLTEuNzAwNDgsLTAuMDgwOTIgLTIuNTU2MjUsLTAuMTk3MTdjLTAuMDQzNjMsLTAuMzQ3MTIgLTAuMDgxMywtMC42ODg0IC0wLjExMTQ1LC0xLjAyNTE3YzAuODk5OSwwLjEyODMgMS43NTg5OCwwLjIyMjM0IDIuNjY3NywwLjIyMjM0eiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMjcuMTUzNjgsMTc3LjIwMDcxbDAuNjAwMTQsMC4xMjI0NGMxLjE1OTc5LDAuNTg2NTggMi43MjQ2MiwwLjQ5MTY0IDIuODc1OSwxLjk3NjM0YzAsMCAwLDAuNSAtMC41LDAuNWMtMC41LDAgLTAuNSwtMC41IC0wLjUsLTAuNWMwLjEzMDM1LC0wLjQxMDMgLTEuODI4MjQsLTAuODM2ODQgLTIuMzIzMTIsLTEuMDgxOTFsLTAuMzE3MzMsLTAuMDMwNDdjMCwwIC0wLjExMDc1LC0wLjAxODQ1IC0wLjIxODU1LC0wLjA5MDM2Yy0wLjAwMzc5LC0wLjI3NTcxIC0wLjAwMDYsLTAuNTQ5NiAwLjAxMDUsLTAuODIyNDZjMC4xNjc2NSwtMC4xMDc3IDAuMzcyNDQsLTAuMDczNTcgMC4zNzI0NCwtMC4wNzM1N3oiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjI4LjI0NzA1LDE3NS4yNzYwNGMwLjM1MzU2LC0wLjM1MzU2IDAuNzA3MTEsMCAwLjcwNzExLDBsMC4yMjk2MiwwLjI0MzM1YzAuNDQ4NTUsMC4zMDAyNCAwLjg3NTg5LDAuNTA4NSAxLjM3MjI3LDAuNzIxMDFjMCwwIDAuNDU5NTgsMC4xOTY5NiAwLjI2MjYyLDAuNjU2NTNjLTAuMTk2OTYsMC40NTk1OCAtMC42NTY1MywwLjI2MjYxIC0wLjY1NjUzLDAuMjYyNjFjLTAuNTUwMiwtMC4yMzYwMyAtMS4wMzQxMywtMC40NzY2OSAtMS41MzMwNiwtMC44MDgxMWwtMC4zODIwMywtMC4zNjgyOWMwLDAgLTAuMzUzNTYsLTAuMzUzNTUgMCwtMC43MDcxMXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjI4LjcwNzA1LDE3My42MTM4NWMwLjI1NzI1LC0wLjQyODc0IDAuNjg1OTksLTAuMTcxNSAwLjY4NTk5LC0wLjE3MTVsMC4zNDg2NCwwLjIxMDljMC45Mjc0MiwwLjQ2MzcxIDEuNDc5NSwwLjY0NTk5IDEuNzkwNTksMS43MDIxNmMwLDAgMC4xMjEyNywwLjQ4NTA3IC0wLjM2MzgsMC42MDYzNGMtMC40ODUwNywwLjEyMTI3IC0wLjYwNjM0LC0wLjM2MzggLTAuNjA2MzQsLTAuMzYzOGMtMC4xMTc3OCwtMC42ODQ1NCAtMC42Njk3NCwtMC43NTEzMSAtMS4yNjc2NiwtMS4wNTAyN2wtMC40MTU5MiwtMC4yNDc4NGMwLDAgLTAuNDI4NzUsLTAuMjU3MjUgLTAuMTcxNSwtMC42ODU5OXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjMwLjAxOTUzLDE3MS43NTg4YzAuMjc3MzUsLTAuNDE2MDIgMC42OTMzOCwtMC4xMzg2OCAwLjY5MzM4LC0wLjEzODY4bDAuNDU4NzMsMC4zMDU4MmMwLjYzNjIzLDAuNDI3ODkgMC45MzkyNCwwLjczNzI4IDEuMjUyNjEsMS40NDIzNmMwLDAgMC4xOTY5NiwwLjQ1OTU4IC0wLjI2MjYyLDAuNjU2NTRjLTAuNDU5NTgsMC4xOTY5NiAtMC42NTY1MywtMC4yNjI2MiAtMC42NTY1MywtMC4yNjI2MmMtMC4yMjIzNCwtMC41NDY1MSAtMC4zOTc3MywtMC42ODA3IC0wLjg4ODE2LC0xLjAwNDIzbC0wLjQ1ODczLC0wLjMwNTgyYzAsMCAtMC40MTYwMywtMC4yNzczNSAtMC4xMzg2OCwtMC42OTMzOHoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjMyLjY4NDM0LDE2OS43MjA4N2wwLjA3MTI0LDAuMzU5MDdjMC4xODk0MiwwLjc4NjE0IDAuMzQ2MDIsMS4wMzk5NCAwLjc3MTk3LDEuNjc4ODdjMCwwIDAuMjc3MzUsMC40MTYwMiAtMC4xMzg2OCwwLjY5MzM4Yy0wLjQxNjAyLDAuMjc3MzUgLTAuNjkzMzgsLTAuMTM4NjggLTAuNjkzMzgsLTAuMTM4NjhjLTAuNDgwMTQsLTAuNzIwMjEgLTAuNjg0MjgsLTEuMTE0NDIgLTAuOTEwMDcsLTEuOTkxMDNsLTAuMDA0NjIsLTAuMDIyOTFjMC4xODQzMSwtMC4wMjE1IDAuMzg0NzMsLTAuMTA4MzEgMC41ODUxNSwtMC4zMDg3M2MwLjEzNzY0LC0wLjEzNzY0IDAuMjIxNzEsLTAuMjc1MjkgMC4yNjc4MiwtMC40MDc3MmMwLjAzODEzLDAuMDc1NjEgMC4wNTA1NiwwLjEzNzc1IDAuMDUwNTYsMC4xMzc3NXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM0LjI1ODM2LDE2OC44NjAxOWMwLjMzNjk2LDAgMC40NDY4NCwwLjIyNzA5IDAuNDgyNjYsMC4zNzUxOGMwLjU3NDMzLDAuNjk1MTMgMC45NTgwMiwxLjIyNjE1IDAuODUzMzMsMi4xODMzOWMwLDAgLTAuMDcwNzEsMC40OTQ5NyAtMC41NjU2OSwwLjQyNDI2Yy0wLjQ5NDk4LC0wLjA3MDcxIC0wLjQyNDI2LC0wLjU2NTY5IC0wLjQyNDI2LC0wLjU2NTY5YzAuMTMwMjksLTAuNjQzIC0wLjMyNjE0LC0xLjAzNyAtMC43MzAxNiwtMS41MjA2bC0wLjExNTg5LC0wLjM5NjU1YzAsMCAwLC0wLjUgMC41LC0wLjV6IiBmaWxsLW9wYWNpdHk9IjAuNjI3NDUiIGZpbGw9IiNlYmQ3MDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzNi43MDQ5NiwxNjcuNzg5OGMwLjUsMCAwLjUsMC41IDAuNSwwLjVjMCwwLjM1NjggMCwwLjk0Mjk2IDAsMS4yOTk3NWMwLDAgMCwwLjUgLTAuNSwwLjVjLTAuNSwwIC0wLjUsLTAuNSAtMC41LC0wLjVjMCwtMC4zNTY4IDAsLTAuNzEzNTkgMCwtMS4wNzAzOHYtMC4yMjkzN2MwLDAgMCwtMC41IDAuNSwtMC41eiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzkuMzUyNDUsMTY4LjEwMzE1YzAuNDE2MDIsMC4yNzczNSAwLjEzODY4LDAuNjkzMzggMC4xMzg2OCwwLjY5MzM4bC0wLjMwNTgyLDAuNDU4NzNjLTAuMjA5NiwwLjMxNDAyIC0wLjQwNjQsMC42MzY3NiAtMC41OTM1NSwwLjk2NDY1YzAsMCAtMC4yNDgwNywwLjQzNDEyIC0wLjY4MjE5LDAuMTg2MDVjLTAuNDM0MTIsLTAuMjQ4MDcgLTAuMTg2MDUsLTAuNjgyMTkgLTAuMTg2MDUsLTAuNjgyMTljMC4xOTg4NiwtMC4zNDc2MyAwLjQwNzc3LC0wLjY4OTg2IDAuNjI5NzUsLTEuMDIzMjFsMC4zMDU4MiwtMC40NTg3NGMwLDAgMC4yNzczNSwtMC40MTYwMiAwLjY5MzM4LC0wLjEzODY3eiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDEuODc1NTEsMTY3LjcyMDg2YzAuNDE2MDIsMC4yNzczNSAwLjEzODY4LDAuNjkzMzcgMC4xMzg2OCwwLjY5MzM3bC0wLjEyMTcyLDAuMTc1NjNjLTAuMjgwOTEsMC41NjE4NCAtMC40OTA4MywwLjk3NjUyIC0wLjkzNDY4LDEuNDI5N2MwLDAgLTAuMzUzNTUsMC4zNTM1NiAtMC43MDcxLDBjLTAuMzUzNTYsLTAuMzUzNTYgMCwtMC43MDcxMSAwLC0wLjcwNzExYzAuMzc0NywtMC4zNjQzNCAwLjUxNDE3LC0wLjcwMzQzIDAuNzQ3MzYsLTEuMTY5OGwwLjE4NDEsLTAuMjgzMTJjMCwwIDAuMjc3MzUsLTAuNDE2MDIgMC42OTMzOCwtMC4xMzg2N3oiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQzLjI2ODY3LDE2OS4xMzY1OGMwLjIyMzYsMC40NDcyMSAtMC4yMjM2LDAuNjcwODIgLTAuMjIzNiwwLjY3MDgybDAuMDA3NTksLTAuMDUwNjdjLTAuMjAxOSwwLjIzMTc4IC0wLjM2MTE2LDAuNTEzNzIgLTAuNDM4NTQsMC44MTEyYzAsMCAtMC4xMzczNywwLjQ4MDc2IC0wLjYxODEzLDAuMzQzNGMtMC40ODA3NiwtMC4xMzczNiAtMC4zNDM0LC0wLjYxODEyIC0wLjM0MzQsLTAuNjE4MTJjMC4xMjkyOSwtMC40MjYwMSAwLjM1MjE1LC0wLjgzMDMgMC42MzE4NCwtMS4xNzY2NmwwLjMxMzQyLC0wLjIwMzU3YzAsMCAwLjQ0NzIxLC0wLjIyMzYxIDAuNjcwODIsMC4yMjM2eiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDYuNDIxNDIsMTY4Ljc0MDM5YzAuMzkwNDMsMC4zMTIzNSAwLjA3ODA5LDAuNzAyNzggMC4wNzgwOSwwLjcwMjc4bC0wLjI5NjI2LDAuMzY5OTNjLTAuNzk2NiwxLjA0MzY0IC0xLjY1MTA3LDEuNDA4NTkgLTIuOTM3NSwxLjU3MjM1YzAsMCAtMC40OTYxNCwwLjA2MjAyIC0wLjU1ODE1LC0wLjQzNDEyYy0wLjA2MjAyLC0wLjQ5NjE0IDAuNDM0MTIsLTAuNTU4MTUgMC40MzQxMiwtMC41NTgxNWMxLjAwOTAxLC0wLjEyMzUgMS42NTI2MywtMC4zNTAwOSAyLjI2MTUzLC0xLjE4MDA3bDAuMzE1MzksLTAuMzk0NjNjMCwwIDAuMzEyMzQsLTAuMzkwNDMgMC43MDI3OCwtMC4wNzgwOHoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQ4LjA0NjgxLDE3MS4wNzM4N2MwLjEyMTI3LDAuNDg1MDcgLTAuMzYzOCwwLjYwNjM0IC0wLjM2MzgsMC42MDYzNGwtMC42NzE4MywwLjE2NDFjLTAuMTg2NTgsMC4wMDEwNCAtMC4zNzMxNSwwLjAwMjA4IC0wLjU1OTczLDAuMDAzMTJjLTAuMDM0MzksMC4wNTI2NSAtMC4wNjUyOCwwLjA4MzU1IC0wLjA2NTI4LDAuMDgzNTVsLTAuMTUyNjYsMC4xMzg5M2MtMC4xNTI5MSwwLjEwMTk0IC0wLjMwNTgzLDAuMjAzODggLTAuNDU4NzQsMC4zMDU4MmMwLDAgLTAuNDE2MDIsMC4yNzczNSAtMC42OTMzOCwtMC4xMzg2OGMtMC4yNzczNSwtMC40MTYwMiAwLjEzODY4LC0wLjY5MzM4IDAuMTM4NjgsLTAuNjkzMzhjMC4xNTI5MSwtMC4xMDE5NCAwLjMwNTgzLC0wLjIwMzg4IDAuNDU4NzQsLTAuMzA1ODJsMC4wMDAyNSwtMC4wMTM5OGMwLDAgMC4wODY3OSwtMC4wODY3OSAwLjIxNzM4LC0wLjEzMTM3YzAuMTMxNzEsLTAuMjQ0NDUgMC40NDIsLTAuMjQ0NDQgMC40NDIsLTAuMjQ0NDRjMC4xODM1MiwwLjAwMTI1IDAuMzY3MDQsMC4wMDI1IDAuNTUwNTYsMC4wMDM3NWwwLjU1MTQ4LC0wLjE0MTczYzAsMCAwLjQ4NTA2LC0wLjEyMTI3IDAuNjA2MzQsMC4zNjM4eiIgZmlsbC1vcGFjaXR5PSIwLjYyNzQ1IiBmaWxsPSIjZWJkNzAwIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDkuNjY3MzIsMTcxLjg4MzI0YzAsMC4zMTYwMSAtMC4xOTk3NCwwLjQzMjMgLTAuMzQ2NzIsMC40NzUwOWMtMC45ODMxNywwLjk0NTkzIC0xLjY4NDQ5LDEuMTQzMTEgLTMuMDYzODEsMC42ODczNWMwLDAgLTAuNDc0MzQsLTAuMTU4MTEgLTAuMzE2MjMsLTAuNjMyNDVjMC4xNTgxMiwtMC40NzQzNCAwLjYzMjQ1LC0wLjMxNjIzIDAuNjMyNDUsLTAuMzE2MjNjMS4xMDY4MiwwLjM3MjU5IDEuMzY0MjIsMC4yMzI3NiAyLjE2NDMsLTAuNTY3MzJsMC40MzAwMSwtMC4xNDY0NGMwLDAgMC41LDAgMC41LDAuNXoiIGZpbGwtb3BhY2l0eT0iMC42Mjc0NSIgZmlsbD0iI2ViZDcwMCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM2Ljk4NTkyLDE3My4wMzYxNWwtMC4wMTM4MSwxMy44Mzg1NyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZDBiZjAwIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yNDEuODI3NTIsMTcyLjM0ODA1djE0LjUyNjY3IiBmaWxsPSJub25lIiBzdHJva2U9IiNkMGJmMDAiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTI0OS4xNjczMiwxNzYuMjI5MWMwLDAuNTkxMTYgLTQuMTE1NjcsLTMuMDU4MjQgLTkuMDk4MjksLTMuMDU4MjRjLTQuOTgyNjIsMCAtOS42MzM0OCwzLjI2NzEyIC05LjYzMzQ4LDIuNjc1OTZjMCwtMC41OTExNiA0LjE5OTk0LC01LjcwNzMzIDkuMTc0NzQsLTUuNDI4MzhjNi44MTc1NywwLjM4MjI4IDkuNTU3MDIsNS4yMTk1IDkuNTU3MDIsNS44MTA2N3oiIGZpbGw9InVybCgjY29sb3ItMykiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTEuMDY1LDE3My4wNTUxNGMwLDAuNTkxMTYgLTQuNzcyMTksLTMuMDU4MjQgLTEwLjU0OTYyLC0zLjA1ODI0Yy01Ljc3NzQzLDAgLTExLjE3MDE3LDMuMjY3MTMgLTExLjE3MDE3LDIuNjc1OTdjMCwtMC41OTExNiA0Ljg2OTksLTUuNzA3MzQgMTAuNjM4MjcsLTUuNDI4MzljNy45MDUwOCwwLjM4MjI4IDExLjA4MTUzLDUuMjE5NSAxMS4wODE1Myw1LjgxMDY3eiIgZmlsbD0idXJsKCNjb2xvci00KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0NC43NTU4NSwxNzMuMTE5OTJjMCwxLjM2ODY0IC0yLjI0MzY2LDIuNDc4MTQgLTUuMDExMzUsMi40NzgxNGMtMi43Njc2OSwwIC01LjAxMTM1LC0xLjEwOTUgLTUuMDExMzUsLTIuNDc4MTRjMCwtMS4zNjg2NCAyLjI0MzY2LC0yLjQ3ODE0IDUuMDExMzUsLTIuNDc4MTRjMi43Njc2OSwwIDUuMDExMzUsMS4xMDk1IDUuMDExMzUsMi40NzgxNHoiIGZpbGw9InVybCgjY29sb3ItNSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDkuOTg0MiwxODIuMDU2NTdjMCwyLjUyNDM4IC00LjU1MTU2LDcuOTM0ODcgLTkuNjAwMzEsNy45MzQ4N2MtNS4wNDg3NiwwIC0xMC41NDg4LC00LjQ1Mzk5IC0xMC41NDg4LC02Ljk3ODM2YzAsLTIuNTI0MzggMi40OTM1OSwyLjA3NzUyIDEwLjYyNTI2LDIuMzQ3NjljNS45NDgxNSwwLjE5NzYyIDkuNTIzODYsLTUuODI4NTggOS41MjM4NiwtMy4zMDQxOXoiIGZpbGw9InVybCgjY29sb3ItNikiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzQuMDE4NzUsMTc4LjMxNTI0YzAsMCAyLjExODU2LC0zLjM2NTQ0IDQuODgxNTYsLTMuODg0NjljMy4xMTA2NSwtMC41ODQ1OSA2LjkxNTQxLDEuODg2MTIgNy4wODQxNSw2LjI1NThjLTAuNDAwMyw1Ljc4ODY0IC00LjcyNzU1LDYuODI2OSAtNy45MzcyNCw2LjE1MTcyYy0yLjIwNTk1LC0wLjQ2NDA0IC0zLjcyMjY2LC0yLjEwMDUgLTMuNzIyNjYsLTIuMTAwNSIgZmlsbD0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IjAuNDQzMTQiIHN0cm9rZT0iI2QxYzAwMCIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMjUzLDE3OS42YzAsMy43Mjc5MiAtMS41Mjg5LDEzLjcxODY2IC0xMy41LDEzLjg1Yy0xMS4zNTYyOCwwLjEyNDU5IC0xMi40LC0xMS4wMjIwOCAtMTIuNCwtMTQuNzVjMCwtMy43Mjc5MiAtMC4wMTA1NCwxMi4wNTI3OSAxMi41LDEyLjg1YzEyLjQ4NTc1LDAuNzk1NjMgMTMuNCwtMTUuNjc3OTIgMTMuNCwtMTEuOTV6IiBmaWxsLW9wYWNpdHk9IjAuNDgyMzUiIGZpbGw9IiNiZmFmMDAiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTIuNSwxNzYuNGMwLDAuMTkzMyAtNS44MDY5LC03LjA1IC0xMi42LC03LjA1Yy02Ljc5MzEsMCAtMTIsNy4yNDMzIC0xMiw3LjA1YzAsLTAuMTkzMyAzLjEwOTcsLTguMjUzMDQgMTEuNywtOC41NWM5Ljg5MTI2LC0wLjM0MTk0IDEyLjksOC4zNTY3IDEyLjksOC41NXoiIGZpbGwtb3BhY2l0eT0iMC40ODIzNSIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PC9nPjwvZz48L3N2Zz4=';
CFG.gemIcon='data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSIzNS4wNjk1NiIgaGVpZ2h0PSIyNC40NzA0MiIgdmlld0JveD0iMCwwLDM1LjA2OTU2LDI0LjQ3MDQyIj48ZGVmcz48bGluZWFyR3JhZGllbnQgeDE9IjI0MC4wMDAwOCIgeTE9IjE2OS4zNTAwNSIgeDI9IjI0MC4wMDAwOCIgeTI9IjE5MC42NTAwNCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMGNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMGFiZDIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM5Ljg1MDA2IiB5MT0iMTY5LjA1MDAzIiB4Mj0iMjM5Ljg1MDA2IiB5Mj0iMTc1LjA1MDAzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwZDBmZiIgc3RvcC1vcGFjaXR5PSIwLjU0OTAyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBhYmQyIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjIzMS4wODQ5IiB5MT0iMTgwLjYwNzAzIiB4Mj0iMjM3Ljg2MTM2IiB5Mj0iMTc3LjM5MzA1IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTMiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwLjk5MjE2Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM1LjkwMDA2IiB5MT0iMTc5LjQwMDA0IiB4Mj0iMjQxLjAwMDA2IiB5Mj0iMTc5LjQwMDA0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTQiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwLjU0OTAyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM5Ljc1MDA1IiB5MT0iMTc4LjY0MTcxIiB4Mj0iMjM5Ljc1MDA1IiB5Mj0iMTg4LjMwODM3IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTUiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjM2NDcxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2Zjg4IiBzdG9wLW9wYWNpdHk9IjAuNjAzOTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM0Ljk2MTU5IiB5MT0iMTc3LjEwMDA0IiB4Mj0iMjM0Ljk2MTU5IiB5Mj0iMTg3LjMzMDgxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTYiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjM2NDcxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2Zjg4IiBzdG9wLW9wYWNpdHk9IjAuNjAzOTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM0LjI4MjgxIiB5MT0iMTc2Ljk5OTA3IiB4Mj0iMjM2LjE3ODgzIiB5Mj0iMTg0LjA0NzE2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTciPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjM2NDcxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2Zjg4IiBzdG9wLW9wYWNpdHk9IjAuNjAzOTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjM4LjY5MjM2IiB5MT0iMTgzLjMzMDgxIiB4Mj0iMjQxLjA3Njk4IiB5Mj0iMTgzLjMzMDgxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTgiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjM2NDcxIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2Zjg4IiBzdG9wLW9wYWNpdHk9IjAuNjAzOTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQwLjYyNDYiIHkxPSIxODMuNzcwMDYiIHgyPSIyNDIuNjgzMTkiIHkyPSIxODQuMDQ1NDEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItOSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDA2Zjg4IiBzdG9wLW9wYWNpdHk9IjAuNjAzOTIiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMGJiZTYiIHN0b3Atb3BhY2l0eT0iMC4zNjQ3MSIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzUuOTIzMTMiIHkxPSIxNzIuNTYxNTciIHgyPSIyNDIuMTUzOSIgeTI9IjE3Mi41NjE1NyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xMCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNjc4NDMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDguMTc3NTMiIHkxPSIxNzIuMDc4MzkiIHgyPSIyNTIuODIwMzkiIHkyPSIxNzIuMDc4MzkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMTEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYTBjNCIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBhMGM0IiBzdG9wLW9wYWNpdHk9IjAuNjQ3MDYiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQ4LjE3NzUzIiB5MT0iMTc2LjE0OTgyIiB4Mj0iMjUxLjQ2MzI1IiB5Mj0iMTc2LjE0OTgyIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTEyIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDdkOTkiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwN2Q5OSIgc3RvcC1vcGFjaXR5PSIwLjY0NzA2Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjEyMy40NDQ2OCIgeTE9Ijk1LjE0NjM1IiB4Mj0iMTIzLjQ0NzE4IiB5Mj0iOTUuMTQ2MzUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMTMiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwN2Q5OSIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA3ZDk5IiBzdG9wLW9wYWNpdHk9IjAuNjQ3MDYiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQxLjg5MTgxIiB5MT0iMTc3LjI0NzA5IiB4Mj0iMjQ4LjM5MTgxIiB5Mj0iMTc3LjI0NzA5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTE0Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDdkOTkiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwN2Q5OSIgc3RvcC1vcGFjaXR5PSIwLjY0NzA2Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjIzNi4xMjc0OCIgeTE9IjE3Ni45MTQ5NyIgeDI9IjI0MC45MTgwNCIgeTI9IjE4MC41Mjc1MiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0xNSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNjQ3MDYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzYuNzEwNjgiIHkxPSIxODAuNDE2MzMiIHgyPSIyNDMuMDMwMjMiIHkyPSIxODQuNjA0NTIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMTYiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwLjY0NzA2Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjI3LjE1MzY0IiB5MT0iMTc4LjI3ODk0IiB4Mj0iMjM2LjU5NzAxIiB5Mj0iMTc4LjI3ODk0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTE3Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmZmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyMzEuNTY2ODgiIHkxPSIxODEuMzMxNjEiIHgyPSIyMzguMzExOTgiIHkyPSIxODQuNjEwODgiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMTgiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjIzMC4zOTQxNyIgeTE9IjE3OC4xNzc1OCIgeDI9IjIzNC44MTgwMiIgeTI9IjE3Ni4zMTQ5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTE5Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC42NDcwNiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjIzNS40NDY1MyIgeTE9IjE3OC4zMDE0IiB4Mj0iMjM5LjQ2NTY2IiB5Mj0iMTc3LjQ5MTA5IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTIwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC42NDcwNiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI0MS40NzI3NiIgeTE9IjE3Ni44Nzk1NyIgeDI9IjI0My4zODk0MiIgeTI9IjE3Ni44Nzk1NyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0yMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNjQ3MDYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHJhZGlhbEdyYWRpZW50IGN4PSIyMzMuNTQ5MjUiIGN5PSIxNzQuOTE5MjUiIHI9IjYuMDY0ODUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMjIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9yYWRpYWxHcmFkaWVudD48cmFkaWFsR3JhZGllbnQgY3g9IjIzNC4xMDYwOCIgY3k9IjE3NC44NDYyMyIgcj0iNC41NSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0yMyI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L3JhZGlhbEdyYWRpZW50PjxyYWRpYWxHcmFkaWVudCBjeD0iMjM0LjEwNjA4IiBjeT0iMTc0Ljg0NjIzIiByPSI0LjU1IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTI0Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmZmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC4yNDMxNCIvPjwvcmFkaWFsR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDcuMDUwMTciIHkxPSIxNzkuMDUxMzIiIHgyPSIyNDcuMDUwMTciIHkyPSIxODMuMzIxMTUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMjUiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAuNTA5OCIvPjwvbGluZWFyR3JhZGllbnQ+PHJhZGlhbEdyYWRpZW50IGN4PSIxMjguMDAzMDQiIGN5PSI5MS45NDgxMiIgcj0iMC4wMDEyNSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0yNiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQ4LjQ0OTU1IiB5MT0iMTcxLjUxNTc4IiB4Mj0iMjUxLjU3NDM2IiB5Mj0iMTc0LjEwNjA4IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTI3Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZmZmZiIgc3RvcC1vcGFjaXR5PSIwLjc0MTE4Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI1OS4yMTc4MyIgeTE9IjE4MC4xNjM4NyIgeDI9IjI1OS45ODI1NCIgeTI9IjE4MC4xNjM4NyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0yOCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iMC41MDk4Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI0MS44NDE3OCIgeTE9IjE3MC4wMTA1IiB4Mj0iMjQxLjg0MTc4IiB5Mj0iMTczLjAxMDUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjA2NjY3Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2ZTg3IiBzdG9wLW9wYWNpdHk9IjAuNDI3NDUiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQzLjA1NjA2IiB5MT0iMTcyLjk1MjQ2IiB4Mj0iMjQ3LjYxODU2IiB5Mj0iMTcyLjk1MjQ2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTMwIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDZlODciIHN0b3Atb3BhY2l0eT0iMC40Mjc0NSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjA2NjY3Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI1Ni40Mjg1NiIgeTE9IjE3Ny42Mzk5NiIgeDI9IjI1Ni40MzM1NiIgeTI9IjE3Ny42Mzk5NiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0zMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDA2ZTg3IiBzdG9wLW9wYWNpdHk9IjAuNDI3NDUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMGJiZTYiIHN0b3Atb3BhY2l0eT0iMC4wNjY2NyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDIuMzA2MDYiIHkxPSIxNzMuNTc3NDYiIHgyPSIyNDUuOTkzNTYiIHkyPSIxNzMuNTc3NDYiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMzIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwNmU4NyIgc3RvcC1vcGFjaXR5PSIwLjQyNzQ1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBiYmU2IiBzdG9wLW9wYWNpdHk9IjAuMDY2NjciLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQwLjE1MzgzIiB5MT0iMTcyLjUxODA2IiB4Mj0iMjQyLjMzMzMiIHkyPSIxNzEuNTc0MzciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMzMiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwNmU4NyIgc3RvcC1vcGFjaXR5PSIwLjQyNzQ1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBiYmU2IiBzdG9wLW9wYWNpdHk9IjAuMDY2NjciLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQ0LjU1NjA2IiB5MT0iMTc2LjEzOTk2IiB4Mj0iMjQ3LjgwNjA2IiB5Mj0iMTc2LjEzOTk2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTM0Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMGJiZTYiIHN0b3Atb3BhY2l0eT0iMC4wNjY2NyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwNmU4NyIgc3RvcC1vcGFjaXR5PSIwLjQyNzQ1Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjI0OS45OTM1NiIgeTE9IjE3NS42MDg3MSIgeDI9IjI1MS44Njg1NiIgeTI9IjE3NS42MDg3MSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0zNSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDBiYmU2IiBzdG9wLW9wYWNpdHk9IjAuMDY2NjciLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDZlODciIHN0b3Atb3BhY2l0eT0iMC40Mjc0NSIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDUuMzgwOTkiIHkxPSIxNzIuNDA2MzQiIHgyPSIyNDcuOTE4NjQiIHkyPSIxNjkuNTYxMDkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMzYiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwNmU4NyIgc3RvcC1vcGFjaXR5PSIwLjQyNzQ1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBiYmU2IiBzdG9wLW9wYWNpdHk9IjAuMDY2NjciLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCB4MT0iMjQ0LjgwNjA2IiB5MT0iMTcwLjE3MTIxIiB4Mj0iMjQ3LjE4MTA2IiB5Mj0iMTcwLjE3MTIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgaWQ9ImNvbG9yLTM3Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDZlODciIHN0b3Atb3BhY2l0eT0iMC40Mjc0NSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwYmJlNiIgc3RvcC1vcGFjaXR5PSIwLjA2NjY3Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgeDE9IjIzOS4xMTg1NiIgeTE9IjE3MC4xNzEyMSIgeDI9IjI0MS45OTM1NiIgeTI9IjE3MC4xNzEyMSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJjb2xvci0zOCI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDA2ZTg3IiBzdG9wLW9wYWNpdHk9IjAuNDI3NDUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMGJiZTYiIHN0b3Atb3BhY2l0eT0iMC4wNjY2NyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IHgxPSIyNDguMzY4NTYiIHkxPSIxNzIuNjA4NzEiIHgyPSIyNDkuODY4NTYiIHkyPSIxNzIuNjA4NzEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0iY29sb3ItMzkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwNmU4NyIgc3RvcC1vcGFjaXR5PSIwLjQyNzQ1Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDBiYmU2IiBzdG9wLW9wYWNpdHk9IjAuMDY2NjciLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjI0LjkxMjk3LC0xNjYuNTc1NjEpIj48ZyBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiPjxwYXRoIGQ9Ik0yMjYuOTMxOTYsMTc0LjU5Nzg4bDQuODYwNSwtNS4xOTU3M2MwLDAgNi41NTA4OCwtMC4wNTIxIDguMTU2MTcsLTAuMDUyMWMyLjEwMDE0LDAgOC4wMjYwOSwwIDguMDI2MDksMGw1LjA5MzQ4LDUuMjQ3ODNsLTEyLjk2NTIyLDE2LjA1MjE3eiIgZmlsbD0idXJsKCNjb2xvci0xKSIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjI2LjgwMDA2LDE3NS4wNTAwM2w0LjksLTUuMmwxNi43LC0wLjJsNC41LDUuNHoiIGZpbGw9InVybCgjY29sb3ItMikiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMjcuMTAwMDcsMTc0Ljc1MDA1bDI1LjUsLTAuMSIgZmlsbD0ibm9uZSIgc3Ryb2tlLW9wYWNpdHk9IjAuNTAxOTYiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSIwLjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yNDguMzAwMDcsMTY5Ljc1MDA1bDAuNSw0LjdsLTMuOCwtNC41bC0zLjEsNC41bC0zLjcsLTVsLTMuNyw1LjFsLTIuOCwtNC45IiBmaWxsPSJub25lIiBzdHJva2Utb3BhY2l0eT0iMC41MDE5NiIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIzNC4wMDAwNywxNzQuODUwMDVsNS44LDE0LjkiIGZpbGw9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIwLjUwMTk2IiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMjQ4LjgwMDA3LDE3NC43NTAwNWwtOC40LDE0LjhsMS4zLC0xNC42IiBmaWxsPSJub25lIiBzdHJva2Utb3BhY2l0eT0iMC41MDE5NiIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjAuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIzOS4wMDAwNywxODkuMTUwMDRsLTExLjIsLTEzLjkiIGZpbGw9Im5vbmUiIHN0cm9rZS1vcGFjaXR5PSIwLjUwMTk2IiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNMjM2LjE0ODkyLDE4NS44MzQ3N2wtOC43MjgwNCwtMTAuODU1NWw2LjU3NjQ2LDAuMTg2MDJjMCwwIC0zLjcyMjg1LDAuMzAzNjMgLTIuOTE4MDksMi4wMDA0MWMwLjk5NjU5LDIuMTAxMjUgNS4wNjk2Nyw4LjY2OTA3IDUuMDY5NjcsOC42NjkwN3oiIGZpbGw9InVybCgjY29sb3ItMykiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzcuMDAwMDYsMTgyLjE1MDA0bC0yLjgsLTcuMWg3bC00LjYsMS42eiIgZmlsbD0idXJsKCNjb2xvci00KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0MC42NjY3MiwxODMuNTU4MzdjMCwyLjY2OTM4IDAuMDg3MTUsNS45MTY2NiAtMC44MzMzMyw1LjkxNjY2Yy0wLjU5NTY1LDAgLTAuOTUzNzYsLTIuMzQ0MiAtMS41NDQwMiwtMy43ODEwMWMtMC4zMjE4OCwtMC43ODM1MSAtMS4xMjI2NiwtMi45NDM2NyAtMS4xMjI2NiwtMy44ODU2NWMwLC0yLjY2OTM4IC0wLjgzNzE0LC0zLjgzMzM0IDAuMDgzMzQsLTMuODMzMzRjMC4yODI3MiwwIDEuMTE4Miw0LjAxNzA1IDEuNjc4MjksNC40NjQ0NWMwLjc4MjkyLDAuNjI1MzkgMS41Mzg0LC0yLjc0ODE4IDEuOTM2NDIsLTIuMjM4OTdjMC4yNDQyNywwLjMxMjUxIC0wLjE5ODA1LDIuNjU0NDggLTAuMTk4MDUsMy4zNTc4NnoiIGZpbGw9InVybCgjY29sb3ItNSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzYuODQ2MjEsMTgyLjQ0NjJjMS4wNjU2NSwyLjYxNjQ2IDQuNTc2NTMsNi44ODQ2MSAyLjM0NjE1LDYuODg0NjFjLTEuMDA4OTQsMCAtMS4zODc5NCwtMS43NjA4OSAtMi41OTU3NSwtMy4yNzcwNWMtMS40NjIyLC0xLjgzNTUxIC0xLjkwNDI1LC0zLjI5MTE3IC0zLjEzNTAyLC00Ljk5MjE4Yy0xLjY1NjEsLTIuMjg4ODUgLTIuODA3NywtNC41IC0yLjgwNzcsLTQuNWMwLDAgMi4wMTYzNywxLjc1Mzk2IDMuMDMxNzUsMi4yNDQ2OGMyLjE0MjYzLDEuMDM1NDkgMi4xNjA1NywxLjE4NDY5IDMuMTYwNTcsMy42Mzk5NHoiIGZpbGw9InVybCgjY29sb3ItNikiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzYuMzI3NjIsMTgwLjAzMDczYzAuNTIzNTcsMS45NDYyNyAwLjQ1Njk1LDMuNzQ0NDkgLTAuMTQ4NzksNC4wMTY0M2MtMC42MDU3NSwwLjI3MTk0IC0xLjUyMTI0LC0xLjA4NTM3IC0yLjA0NDgxLC0zLjAzMTY0Yy0wLjUyMzU3LC0xLjk0NjI3IC0wLjQ1Njk1LC0zLjc0NDQ5IDAuMTQ4OCwtNC4wMTY0M2MwLjYwNTc1LC0wLjI3MTk0IDEuNTIxMjQsMS4wODUzNyAyLjA0NDgxLDMuMDMxNjR6IiBmaWxsPSJ1cmwoI2NvbG9yLTcpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQxLjA3Njk4LDE4My4zMzA4MWMwLDIuMDgxNjkgLTAuNTMzODIsMy43NjkyMyAtMS4xOTIzMSwzLjc2OTIzYy0wLjY1ODQ5LDAgLTEuMTkyMzEsLTEuNjg3NTQgLTEuMTkyMzEsLTMuNzY5MjNjMCwtMi4wODE2OSAwLjUzMzgxLC0zLjc2OTIzIDEuMTkyMzEsLTMuNzY5MjNjMC42NTg0OSwwIDEuMTkyMzEsMS42ODc1NCAxLjE5MjMxLDMuNzY5MjN6IiBmaWxsPSJ1cmwoI2NvbG9yLTgpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQzLjk5MDg5LDE4Mi44MTQ2M2MtMC4yOTAwNiwyLjE2ODU5IC0yLjI5MzczLDUuMDk1NjkgLTIuODYyMiw1LjAxOTY2Yy0wLjU2ODQ3LC0wLjA3NjAzIC0wLjQ4NjQ2LC0xLjgxODc0IC0wLjE5NjM5LC0zLjk4NzMyYzAuMjkwMDYsLTIuMTY4NTkgMC42NzgzNSwtNi44NjQ5MyAxLjI0NjgxLC02Ljc4ODg5YzAuMzc0MzYsMC4wNTAwNyAtMC4yMTc0Miw0LjA1MTc5IDAuMTk3NTEsNS43MTcxYzAuMjE1MTQsMC44NjM0NSAxLjcxMzMxLC0wLjcwMTAxIDEuNjE0MjcsMC4wMzk0NnoiIGZpbGw9InVybCgjY29sb3ItOSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMjYuNjE1NDQsMTc0Ljc5MjM0bDQuNjkyMzEsLTQuNjE1MzhsMC41Mzg0NywtMC4yMzA3N2wyLDQuNTM4NDZ6IiBmaWxsLW9wYWNpdHk9IjAuODkwMiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzNC4xNTM5LDE3NC4xNzY5NmwtMi42MTUzOCwtNC43NjkyM2g2Ljc2OTIzeiIgZmlsbC1vcGFjaXR5PSIwLjY3ODQzIiBmaWxsPSIjZmZmZmZmIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQxLjc2OTI4LDE3My45NDYxOWMwLDEuOTU0MjQgLTQuMzU1OTcsMS4wNTIzMSAtNi4wMzg0NiwwLjY5MjMxYy0xLjc5NzUsLTAuMzg0NjIgLTAuOTYxNTQsMi4xODUwMSAtMC45NjE1NCwwLjIzMDc3YzAsLTAuMTM1OTYgMC4wMzQ4LC0wLjQxOTEzIDAuMDM0OCwtMC40MTkxM2MwLDAgMi4wMTgxNiwtNC4xOTYyNSAzLjYxOTA0LC00LjE5NjI1YzAuNzA3OTUsMCAwLjg0NzEyLDAuMzk3MjIgMS4zMDg5NywwLjkxMDM3YzAuNjYwNjMsMC43MzQgMi4wMzcxOCwxLjYzMTc5IDIuMDM3MTgsMi43ODE5M3oiIGZpbGw9InVybCgjY29sb3ItMTApIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQ0LjQyNTgzLDE4MS4zMTM2OWMtMC4yNjk3LDEuMjAwMTYgLTEuMDA0NTgsMi4wNTcwNyAtMS42NDE0LDEuOTEzOTZjLTAuNjM2ODIsLTAuMTQzMSAtMC45MzQ0MywtMS4yMzIwMyAtMC42NjQ3MywtMi40MzIxOWMwLjI2OTcsLTEuMjAwMTYgMS4wMDQ1NywtMi4wNTcwNyAxLjY0MTM5LC0xLjkxMzk3YzAuNjM2ODIsMC4xNDMxIDAuOTM0NDMsMS4yMzIwMyAwLjY2NDczLDIuNDMyMnoiIGZpbGwtb3BhY2l0eT0iMC42NDcwNiIgZmlsbD0iIzAwYTBjNCIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0MC41MjI3NywxODkuNTk2MjNsNy44MzMzNCwtMTQuOTE2NjdsNCwwLjVsLTExLjI1LDEzLjY2NjY3eiIgZmlsbC1vcGFjaXR5PSIwLjY0NzA2IiBmaWxsPSIjMDBhMGM0IiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQ4LjE3NzUzLDE3NC4yOTI2N3YtNC40Mjg1N2wyLjIxNDI4LDEuOTI4NTdsMi40Mjg1NywyLjV6IiBmaWxsPSJ1cmwoI2NvbG9yLTExKSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI1Mi4zOTE4MiwxNzUuMDc4MzljMCwxLjAyNTY3IC0zLjUyMTI1LDUuNDI4NTcgLTQuNDI4NTcsNS40Mjg1N2MtMC41NjA1MSwwIDEuMjMxMjcsLTIuODc2NjIgMS4zNzI0MSwtNC4wMDcwMWMwLjA4NzMzLC0wLjY5OTQ0IC0wLjY1ODEyLC0wLjgxNTIyIC0wLjY1ODEyLC0xLjIwNzI3YzAsLTEuMDI1NjcgMy43MTQyOSwtMS4yMzk5NiAzLjcxNDI5LC0wLjIxNDI5eiIgZmlsbD0idXJsKCNjb2xvci0xMikiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDYuODkxODEsMTkwLjI5MjY3eiIgZmlsbD0idXJsKCNjb2xvci0xMykiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDguMzkxODEsMTc1LjIyMTIzYzAsMC41MTc3MSAtMC4zMzM4NSwxLjUzMjYgLTAuOTIxMDMsMi40OTI3OWMtMC40NDE5LDAuNzIyNjMgLTEuMjQxNTgsMi4xNTAwNyAtMS45MzYxMiwyLjE1MDA3Yy0wLjc4NDI0LDAgMS4zMTMwNiwtMS41NDM4MiAtMC4xNzk3LC0zLjQwMjdjLTEuNDgzMTIsLTEuODQ2ODcgLTMuNDYzMTYsLTAuNzAxMzUgLTMuNDYzMTYsLTEuMTY4NzNjMCwtMC45MDczMiAxLjIzOTc0LC0wLjU3MTQzIDIuODU3MTUsLTAuNTcxNDNjMS42MTc0LDAgMy42NDI4NSwtMC40MDczMiAzLjY0Mjg1LDAuNXoiIGZpbGw9InVybCgjY29sb3ItMTQpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM1LjM0OTc4LDE3Ny45NDYyNmwtMS4xMTEyNywtMy4xNDU5M2w3LjIwNzIzLDQuMjc5MjJsLTAuNzIyMDcsMi44OTU5M3oiIGZpbGw9InVybCgjY29sb3ItMTUpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM2LjYwNDM4LDE4MC45MjgzbC0wLjM1OTMxLC0xLjQ4MzQ5bDQuNDc5MzcsMy4zMDQ3MWwtMC4wNzk0LDEuMTczODZ6IiBmaWxsPSJ1cmwoI2NvbG9yLTE2KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIyOS40MTQyLDE3OC4xMjE5M2wtMi4yNjA1NiwtMy4zNzYwNWw4LjMzNjY2LDMuNTM2MTlsMS4xMDY3MiwzLjUyOTl6IiBmaWxsPSJ1cmwoI2NvbG9yLTE3KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzMi42Mzc0LDE4MS45NjAyNmwtMC45NzQzNywtMS42NzM5N2w1LjY2MTc3LDMuMDI5MjdsMC44OTEwNCwxLjU5MDYzeiIgZmlsbD0idXJsKCNjb2xvci0xOCkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMzQuODE4MDIsMTc2LjMxNDljMC41NDY1MSwxLjI5Nzk3IC0wLjAwMDc3LDIuNzY3MTQgLTEuMjIyMzgsMy4yODE1MWMtMS4yMjE2MSwwLjUxNDM2IC0yLjY1NDk2LC0wLjEyMDg3IC0zLjIwMTQ3LC0xLjQxODgzYy0wLjU0NjUxLC0xLjI5Nzk3IDAuMDAwNzcsLTIuNzY3MTQgMS4yMjIzOCwtMy4yODE1MWMxLjIyMTYxLC0wLjUxNDM2IDIuNjU0OTYsMC4xMjA4NyAzLjIwMTQ3LDEuNDE4ODR6IiBmaWxsPSJ1cmwoI2NvbG9yLTE5KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIzOS44NjU2NiwxNzUuMzkxMDljMC40MTQ3NywyLjA1NzI5IC0wLjU0ODcsNi4wMDY0NSAtMS42NTg1NSw2LjIzMDIxYy0xLjEwOTg1LDAuMjIzNzYgLTIuMzQ1ODEsLTEuMjYyNjEgLTIuNzYwNTgsLTMuMzE5OWMtMC40MTQ3NywtMi4wNTcyOSAtMS43NTEzLC0zLjQwNjQ0IC0wLjY0MTQ1LC0zLjYzMDJjMC4zNjAxLC0wLjA3MjYgMC44NzU2LDAuNTYxMTIgMS41NTcwMywwLjQzOTg2YzEuNDE4NzgsLTAuMjUyNDcgMy4yMjMzNCwtMS4xMDk3NSAzLjUwMzU1LDAuMjgwMDN6IiBmaWxsPSJ1cmwoI2NvbG9yLTIwKSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0My4zODk0MiwxNzYuODc5NTdjMCwxLjI2NTY1IC0wLjQyOTA2LDIuMjkxNjcgLTAuOTU4MzMsMi4yOTE2N2MtMC41MjkyNywwIC0wLjk1ODMzLC0xLjAyNjAxIC0wLjk1ODMzLC0yLjI5MTY3YzAsLTEuMjY1NjUgMC40MjkwNiwtMi4yOTE2NyAwLjk1ODMzLC0yLjI5MTY3YzAuNTI5MjcsMCAwLjk1ODMzLDEuMDI2MDEgMC45NTgzMywyLjI5MTY3eiIgZmlsbD0idXJsKCNjb2xvci0yMSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yMjQuOTEyOTgsMTc1LjMxNDE5YzAsMCA2LjU1NDI4LC0wLjM1NTU1IDguMDg5MTYsLTEuODQzMjdjMS40NjcyNCwtMS40MjIxOCAwLjkyNjM0LC02Ljg5NTMgMC45MjYzNCwtNi44OTUzYzAsMCAtMC4wOTMzOSw2LjI2NjI0IDEuMDY1Niw3LjQ2MTk2YzEuNDcyMDcsMS41MTg3MiA3LjA1NDMyLDAuOTE1MjggNy4wNTQzMiwwLjkxNTI4YzAsMCAtNS42NjI0OSwtMC40NjU5OSAtNy4yMzA5NiwxLjA1NDMxYy0xLjQyMjM3LDEuMzc4NjggLTEuNzg0NTQsNy42ODQyNiAtMS43ODQ1NCw3LjY4NDI2YzAsMCAxLjA0NDE5LC02Ljc0NzU0IC0wLjQwODczLC04LjI0NjUxYy0xLjIwODQsLTEuMjQ2NyAtNy43MTExOCwtMC4xMzA3MyAtNy43MTExOCwtMC4xMzA3M3oiIGZpbGwtb3BhY2l0eT0iMC43OTIxNiIgZmlsbD0iI2ZmZmZmZiIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTIyNy40ODQ0MSwxNzUuMDQ3MTNjMCwwIDQuNjM5NTksLTAuMjUxNjggNS43MjYwOSwtMS4zMDQ4YzEuMDM4NjIsLTEuMDA2NzIgMC42NTU3MywtNC44ODA5OSAwLjY1NTczLC00Ljg4MDk5YzAsMCAtMC4wNjYxLDQuNDM1NjkgMC43NTQzMSw1LjI4MjExYzEuMDQyMDQsMS4wNzUwNiA0Ljk5MzU2LDAuNjQ3OTEgNC45OTM1NiwwLjY0NzkxYzAsMCAtNC4wMDgzMiwtMC4zMjk4NiAtNS4xMTg2LDAuNzQ2MzJjLTEuMDA2ODYsMC45NzU5MyAtMS4yNjMyMyw1LjQzOTQ3IC0xLjI2MzIzLDUuNDM5NDdjMCwwIDAuNzM5MTUsLTQuNzc2NCAtMC4yODkzMywtNS44Mzc0N2MtMC44NTUzOSwtMC44ODI1MSAtNS40NTg1MywtMC4wOTI1NSAtNS40NTg1MywtMC4wOTI1NXoiIGZpbGw9InVybCgjY29sb3ItMjIpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjM4LjYwNjA4LDE3NC44NDYyM2MwLDIuNTEyODkgLTIuMDE0NzIsNC41NSAtNC41LDQuNTVjLTIuNDg1MjgsMCAtNC41LC0yLjAzNzEgLTQuNSwtNC41NWMwLC0yLjUxMjg5IDIuMDE0NzIsLTQuNTUgNC41LC00LjU1YzIuNDg1MjgsMCA0LjUsMi4wMzcxMSA0LjUsNC41NXoiIGZpbGw9InVybCgjY29sb3ItMjMpIiBzdHJva2U9InVybCgjY29sb3ItMjQpIiBzdHJva2Utd2lkdGg9IjEiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0OC43ODQ1OCwxNzkuMTIyMDNjMC4zNjA2MywwLjMwMDUyIC0wLjIyMDg5LDEuMDcyOCAtMS4xNzU1MSwyLjIxODM1Yy0wLjk1NDYzLDEuMTQ1NTUgLTUuNzU2MTUsNy4yMzY0NSAtNi4xMTY3OCw2LjkzNTkyYy0wLjM2MDYzLC0wLjMwMDUyIDQuODU2MTgsLTYuNDc4NjggNS44MTA4LC03LjYyNDIzYzAuOTU0NjMsLTEuMTQ1NTUgMS4xMjA4NiwtMS44MzA1NyAxLjQ4MTQ5LC0xLjUzMDA0eiIgZmlsbD0idXJsKCNjb2xvci0yNSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTYuMDA2MDgsMTgzLjg5NjIzdjB2MHoiIGZpbGw9InVybCgjY29sb3ItMjYpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjUyLjYzMzE4LDE3NC4zNDEzN2MtMC40OTc1OSwwLjYwMDI3IC0xLjYwMDQ4LC0wLjQ5Mjk3IC0yLjQ2MzM4LC0xLjIwODI2Yy0wLjg2Mjg5LC0wLjcxNTI5IC0yLjMzNTQ5LC0yLjMxMTE4IC0xLjgzNzksLTIuOTExNDVjMC40OTc1OSwtMC42MDAyNyAxLjcxODEzLDEuMjU3NjggMi41ODEwMiwxLjk3Mjk3YzAuODYyODksMC43MTUyOSAyLjIxNzg1LDEuNTQ2NDcgMS43MjAyNSwyLjE0Njc0eiIgZmlsbD0idXJsKCNjb2xvci0yNykiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNTkuNjAwMTksMTgwLjEwNTA1YzAuMjExMTYsMCAwLjM4MjM1LDAuMDI2MzMgMC4zODIzNSwwLjA1ODgyYzAsMC4wMzI0OCAtMC4xNzExOCwwLjA1ODgyIC0wLjM4MjM1LDAuMDU4ODJjLTAuMjExMTYsMCAtMC4zODIzNSwtMC4wMjYzMyAtMC4zODIzNSwtMC4wNTg4MmMwLC0wLjAzMjQ4IDAuMTcxMTgsLTAuMDU4ODIgMC4zODIzNSwtMC4wNTg4MnoiIGZpbGw9InVybCgjY29sb3ItMjgpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQzLjk0ODkyLDE3MC42NTMzNmMwLDAuODI4NDMgLTEuNDU2MjQsMi45OTk5OSAtMi4xMDcxNCwyLjk5OTk5Yy0wLjY1MDksMCAtMi42Nzg1NywtMi42NzE1NyAtMi42Nzg1NywtMy40OTk5OWMwLC0wLjY5MjMzIDEuNTY1NzksMC43NjIzIDIuNDYwMiwxLjM3NjMxYzAuMTc1ODMsMC4xMjA3MSAwLjMyNTcyLDAuNTUyMjcgMC40MzI2NiwwLjU1MjI3YzAuNjUwOSwwIDEuODkyODYsLTIuMjU3IDEuODkyODYsLTEuNDI4NTd6IiBmaWxsPSJ1cmwoI2NvbG9yLTI5KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0Ny40OTM1NiwxNzQuMzg5OTZjMCwwIC0wLjg5NjM1LDAuNjI1IC0yLjE1NjI1LDAuNjI1Yy0xLjI1OTksMCAtMy4yMTg3NSwwLjU3NjU4IC0zLjIxODc1LC0wLjU2MjVjMCwtMC4zNTI4OCAwLjQ5NjQ0LC0wLjc5MjM3IDAuOTM1OTMsLTEuMjkxNDhjMC4xNzYwOSwtMC4xOTk5NyAwLjM0MzA0LC0wLjQ2MTk5IDAuNDY1MjUsLTAuNjUxMjZjMC41NTczNywtMC44NjMyIDAuNjY2ODYsLTEuOTMyMjYgMS4zODAwNywtMS45MzIyNmMwLjU4NjIzLDAgLTEuNTM0NDYsMi44MzAwOCAtMS4wMjkwOSwzLjIzMDk5YzAuNTgwNzUsMC40NjA2OSAzLjYyMjg0LDAuNTgxNTEgMy42MjI4NCwwLjU4MTUxeiIgZmlsbD0idXJsKCNjb2xvci0zMCkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxlbGxpcHNlIGN4PSI1MTIuODYyMTIiIGN5PSIzNTUuMjc5OTIiIHRyYW5zZm9ybT0ic2NhbGUoMC41LDAuNSkiIHJ4PSIwIiByeT0iMCIgZmlsbD0idXJsKCNjb2xvci0zMSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDUuOTkzNTYsMTczLjU3NzQ2YzAsMC43OTM5MSAtMC44MjU0OCwxLjQzNzUgLTEuODQzNzUsMS40Mzc1Yy0xLjAxODI3LDAgLTEuODQzNzUsLTAuNjQzNTkgLTEuODQzNzUsLTEuNDM3NWMwLC0wLjc5MzkxIDAuODI1NDgsLTEuNDM3NSAxLjg0Mzc1LC0xLjQzNzVjMS4wMTgyNywwIDEuODQzNzUsMC42NDM1OSAxLjg0Mzc1LDEuNDM3NXoiIGZpbGw9InVybCgjY29sb3ItMzIpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQyLjMzMzMsMTcxLjU3NDM3YzAuMzYzNDUsMC44Mzk0MiAwLjE3MDIxLDEuNzMxMTUgLTAuNDMxNjMsMS45OTE3NGMtMC42MDE4NCwwLjI2MDU5IC0xLjM4NDM4LC0wLjIwODYzIC0xLjc0NzgzLC0xLjA0ODA1Yy0wLjM2MzQ1LC0wLjgzOTQyIC0wLjE3MDIxLC0xLjczMTE0IDAuNDMxNjQsLTEuOTkxNzRjMC42MDE4NCwtMC4yNjA1OSAxLjM4NDM4LDAuMjA4NjMgMS43NDc4MywxLjA0ODA1eiIgZmlsbD0idXJsKCNjb2xvci0zMykiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDcuODA2MDYsMTc2LjEzOTk2YzAsMC42OTAzNiAtMC43Mjc1MywxLjI1IC0xLjYyNSwxLjI1Yy0wLjg5NzQ3LDAgLTEuNjI1LC0wLjU1OTY0IC0xLjYyNSwtMS4yNWMwLC0wLjY5MDM2IDAuNzI3NTMsLTEuMjUgMS42MjUsLTEuMjVjMC44OTc0NywwIDEuNjI1LDAuNTU5NjQgMS42MjUsMS4yNXoiIGZpbGw9InVybCgjY29sb3ItMzQpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjUxLjg2ODU2LDE3NS42MDg3MWMwLDAuNTM1MDIgLTAuNDE5NzQsMC45Njg3NSAtMC45Mzc1LDAuOTY4NzVjLTAuNTE3NzYsMCAtMC45Mzc1LC0wLjQzMzczIC0wLjkzNzUsLTAuOTY4NzVjMCwtMC41MzUwMiAwLjQxOTc0LC0wLjk2ODc1IDAuOTM3NSwtMC45Njg3NWMwLjUxNzc2LDAgMC45Mzc1LDAuNDMzNzMgMC45Mzc1LDAuOTY4NzV6IiBmaWxsPSJ1cmwoI2NvbG9yLTM1KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0Ny4yMzExNCwxNzAuNjIzNTljLTAuNDgyODgsMC44OTY1IDIuMTgyOTEsMi4yMzkxNiAxLjQ4MjE1LDMuMDI0ODZjLTAuNzAwNzUsMC43ODU3IC0xLjc1OTg3LC0xLjQzOTMyIC0yLjUxOTgxLC0yLjExNzFjLTAuNzU5OTQsLTAuNjc3NzggLTEuNjIwNDEsLTAuOTg5MTYgLTAuOTE5NjYsLTEuNzc0ODVjMC40NzQ1NiwtMC41MzIwNyAyLjA1ODkyLC0wLjgxOTE5IDIuNDc1MTEsLTAuMzc1NDVjMC4xOTgzOCwwLjIxMTUxIC0wLjM5OTk2LDEuMDIzNzYgLTAuNTE3OCwxLjI0MjU1eiIgZmlsbD0idXJsKCNjb2xvci0zNikiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjxwYXRoIGQ9Ik0yNDcuMTgxMDYsMTcwLjE3MTIxYzAsMC42MDQwNiAtMC41MzE2NiwxLjA5Mzc1IC0xLjE4NzUsMS4wOTM3NWMtMC42NTU4NCwwIC0xLjE4NzUsLTAuNDg5NjkgLTEuMTg3NSwtMS4wOTM3NWMwLC0wLjYwNDA2IDAuNTMxNjYsLTEuMDkzNzUgMS4xODc1LC0xLjA5Mzc1YzAuNjU1ODQsMCAxLjE4NzUsMC40ODk2OSAxLjE4NzUsMS4wOTM3NXoiIGZpbGw9InVybCgjY29sb3ItMzcpIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiLz48cGF0aCBkPSJNMjQxLjk5MzU2LDE3MC4xNzEyMWMwLDAuNjM4NTggLTAuNjQzNTksMS4xNTYyNSAtMS40Mzc1LDEuMTU2MjVjLTAuNzkzOTEsMCAtMS40Mzc1LC0wLjUxNzY3IC0xLjQzNzUsLTEuMTU2MjVjMCwtMC42Mzg1OCAwLjY0MzU5LC0xLjE1NjI1IDEuNDM3NSwtMS4xNTYyNWMwLjc5MzkxLDAgMS40Mzc1LDAuNTE3NjcgMS40Mzc1LDEuMTU2MjV6IiBmaWxsPSJ1cmwoI2NvbG9yLTM4KSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjAiIHN0cm9rZS1saW5lY2FwPSJidXR0Ii8+PHBhdGggZD0iTTI0OS44Njg1NiwxNzIuNjA4NzFjMCwwLjk0OTI0IC0wLjMzNTc5LDEuNzE4NzUgLTAuNzUsMS43MTg3NWMtMC40MTQyMSwwIC0wLjc1LC0wLjc2OTUxIC0wLjc1LC0xLjcxODc1YzAsLTAuOTQ5MjQgMC4zMzU3OSwtMS43MTg3NSAwLjc1LC0xLjcxODc1YzAuNDE0MjEsMCAwLjc1LDAuNzY5NTEgMC43NSwxLjcxODc1eiIgZmlsbD0idXJsKCNjb2xvci0zOSkiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiBzdHJva2UtbGluZWNhcD0iYnV0dCIvPjwvZz48L2c+PC9zdmc+';


/* 缺图时的占位图（内嵌 Base64） */
CFG.missingImg640='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAyAAAAMgCAYAAADbcAZoAAAACXBIWXMAAC42AAAuNgEcC0pKAAAAAXNSR0IArs4c6QAAAARzQklUCAgICHwIZIgAACAASURBVHic7N13mCRXdffx762qzpM2B2mVV9IqIZBBWEiWMCIHY2NsTLDBJBsQtl/b+HXCOGJjG+MAL2CwwBgwEkaAiQIhhIQEEqtVllZpVxtn8+zMdK6q+/5RPbsTOs5093TP/j7PM1pNd3XVndnemXvq3nMOiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiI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';

/* ================= 语言 ================= */
/* 语言按“设置3”要求：简中(游戏原本语言) 繁中 英 日 韩 俄 西 以及跟随浏览器(默认) */
var LANG_KEY='tiniber_lang';
var LANGS=['zh-CN','zh-TW','en','ja','ko','ru','es'];
var LANG_NAMES={ 'zh-CN':'简体中文','zh-TW':'繁體中文','en':'English','ja':'日本語','ko':'한국어','ru':'Русский','es':'Español' };

/* ================= 设备（独立于 tiniber_v5 存档） ================= */
var DEVICE_KEY='tiniber_device', DEVICE_CHOICES=['phone','tablet','pc'];
var DEVICE_GUIDE={
 'zh-CN':{title:'选择设备',hint:'请选择你正在使用的设备',phone:'手机',tablet:'平板',pc:'电脑',phoneNote:'竖屏单列 · 紧凑按键',tabletNote:'竖屏单列 · 宽屏平板可横放',pcNote:'横屏宽屏活动区',device:'切换设备 / 布局',deviceAria:'切换使用的设备和布局'},
 'zh-TW':{title:'選擇裝置',hint:'請選擇你正在使用的裝置',phone:'手機',tablet:'平板',pc:'電腦',phoneNote:'直向單列 · 精簡按鍵',tabletNote:'直向單列 · 寬螢幕平板可橫放',pcNote:'橫向寬螢幕活動區',device:'切換裝置／版面',deviceAria:'切換使用的裝置和版面'},
 'en':{title:'Choose your device',hint:'Select the device you are using.',phone:'Phone',tablet:'Tablet',pc:'Computer',phoneNote:'Portrait · single column',tabletNote:'Portrait · wide tablet may turn sideways',pcNote:'Wide activity area',device:'Device / layout',deviceAria:'Switch the device and layout'},
 'ja':{title:'使用環境を選択',hint:'使用するデバイスを選んでください。',phone:'スマートフォン',tablet:'タブレット',pc:'パソコン',phoneNote:'縦画面・1列表示',tabletNote:'縦画面・横向きも使えます',pcNote:'横長のワイド画面',device:'デバイス／レイアウト',deviceAria:'使用するデバイスとレイアウトを切り替える'},
 'ko':{title:'기기 선택',hint:'사용 중인 기기를 선택하세요.',phone:'휴대폰',tablet:'태블릿',pc:'컴퓨터',phoneNote:'세로 화면 · 단일 열',tabletNote:'세로 화면 · 넓은 태블릿은 가로 사용 가능',pcNote:'가로형 넓은 화면',device:'기기 / 화면 구성',deviceAria:'사용하는 기기와 화면 구성을 변경'},
 'ru':{title:'Выберите устройство',hint:'Выберите устройство, которое вы используете.',phone:'Телефон',tablet:'Планшет',pc:'Компьютер',phoneNote:'Портретная ориентация · одна колонка',tabletNote:'Портрет · на широком планшете можно повернуть',pcNote:'Широкая горизонтальная область',device:'Устройство / раскладка',deviceAria:'Переключить устройство и раскладку'},
 'es':{title:'Elige tu dispositivo',hint:'Selecciona el dispositivo que estás usando.',phone:'Teléfono',tablet:'Tableta',pc:'Ordenador',phoneNote:'Vertical · una columna',tabletNote:'Vertical · tableta ancha puede girarse',pcNote:'Área amplia horizontal',device:'Dispositivo / diseño',deviceAria:'Cambiar el dispositivo y la disposición'}
};
var deviceMode=null, devicePicked=false, deviceAsked=false;
function uiDevice(){return DEVICE_GUIDE[LANG]||DEVICE_GUIDE['zh-CN'];}
function detectDevice(){
 var w=window.innerWidth||document.documentElement.clientWidth||0;
 return w>=1100?'pc':w>=600?'tablet':'phone';
}
function deviceStored(){
 if(devicePicked&&deviceMode)return true;
 try{var saved=localStorage.getItem(DEVICE_KEY);if(DEVICE_CHOICES.indexOf(saved)>=0){deviceMode=saved;devicePicked=true;return true;}}catch(e){}
 return false;
}
function syncBubsParent(){
 /* 宽屏时把气泡层提到 #app 直下，才能盖住顶栏/货币等上层元素 */
 var bubs=$('bubs'), app=$('app'), stage=$('stage');
 if(!bubs||!app||!stage) return;
 var wide=document.documentElement.classList.contains('device-wide');
 if(wide){ if(bubs.parentElement!==app) app.appendChild(bubs); }
 else{ if(bubs.parentElement!==stage) stage.appendChild(bubs); }
}
function updateDeviceLayout(choice){
 var pc=choice==='pc', wide=pc&&window.innerWidth>=900&&window.innerWidth>window.innerHeight;
 document.documentElement.classList.toggle('device-wide',wide);
 var sel=$('deviceSel');
 if(sel){
  sel.classList.toggle('wide',wide);
  sel.setAttribute('aria-pressed',wide?'true':'false');
  sel.title=T('deviceAria');sel.setAttribute('aria-label',T('deviceAria'));
 }
 document.querySelectorAll('[data-device-choice]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-device-choice')===choice?'true':'false');});
 try{ if(typeof syncBubsParent==='function') syncBubsParent(); }catch(e){}
 return wide;
}
function applyDevice(choice){
 if(DEVICE_CHOICES.indexOf(choice)<0)choice=detectDevice();
  deviceMode=choice;
  document.documentElement.setAttribute('data-device',choice);
  updateDeviceLayout(choice);
  if(document.body && $('chatInput'))$('chatInput').placeholder=document.documentElement.classList.contains('device-wide')?'请输入文本':T('inputPh');
  if($('hudAllLevel'))$('hudAllLevel').innerHTML=iconMarkup('level-glyph')+' '+T('hudAllLevel').replace('{level}',S.lv).replace('{stage}',S.lv>=4?T('levelAdult'):T('levelBaby'));
}
function showDevicePicker(){
 var box=$('mDevice');if(!box)return;
 document.querySelectorAll('.modal.on,.chatbox.on,.langsel.on').forEach(function(el){if(el!==box)setRootVisible(el,false);});
 closeCtxMenu();
 deviceAsked=true;
 revealRoot(box);
 var first=box.querySelector('button[data-device-choice]');if(first)first.focus({preventScroll:true});
}
function syncDevice(){
 if(document.readyState==='loading'||!document.documentElement.hasAttribute('data-device'))return;
 if(!deviceMode)return applyDevice(detectDevice());
 // 刷新后只沿用已选模式；无记录才自动探测，不把探测结果写成用户选择。
 if(!deviceStored()){applyDevice(detectDevice());showDevicePicker();}
 else updateDeviceLayout(deviceMode);
}
function setDeviceMode(choice){
 if(DEVICE_CHOICES.indexOf(choice)<0)return;
 devicePicked=true;applyDevice(choice);
 try{localStorage.setItem(DEVICE_KEY,choice);}catch(e){}
 var box=$('mDevice');if(box&&box.classList.contains('on'))setRootVisible(box,false);
}
function bindDeviceUI(){
 document.querySelectorAll('[data-device-choice]').forEach(function(b){
  b.addEventListener('click',function(){try{click();}catch(e){}setDeviceMode(b.getAttribute('data-device-choice'));});
 });
 $('deviceSel').addEventListener('click',function(){try{click();}catch(e){}showDevicePicker();});
 window.addEventListener('resize',syncDevice);
 window.addEventListener('orientationchange',syncDevice);
 window.addEventListener('pageshow',syncDevice);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)syncDevice();});
 window.addEventListener('load',function(){if(!deviceStored())showDevicePicker();});
}

var UI = {
  'zh-CN':{
    title:'来培养龙', exGoText:'🚀 出发探索',
    theme:'主题', themeClassic:'经典深色', themeAero:'Frutiger Aero',
    name:'提尼泊尔龙', settings:'设置', help:'帮助', music:'音乐', sfx:'音效',
    exportSave:'导出存档', importSave:'导入存档', dlJson:'下载 JSON 文件', importJson:'从 JSON 文件导入',
    copy:'复制', paste:'粘贴', confirm:'确定', radio:'收音机', stopPlay:'⏹ 停止播放', playingNow:'播放中',
    credit:'本作品所用音乐版权均归原作者所有，仅供个人欣赏与交流，不作任何商业用途。',
    chatLog:'聊天记录', language:'语言', follow:'跟随浏览器', ach:'成就', unlocked:'（未解锁）',
    aff:'好感度', hun:'饱食度', pet:'抚摸', feed:'喂食', chat:'聊天', sayTwo:'说两句',
    hatchFirst:'先孵化', lvSuffix:'后恢复', hintEgg:'点一下蛋，把它孵出来', hintDragon:'点一下龙可以抚摸它',
    inputPh:'你好啊！你想与它聊什么？...', send:'发送', close:'✕', levelBaby:'幼儿', levelAdult:'成年', level:'级别',
    chatPlaceholder:'存档文本', exportPh:'这是你的存档，点复制保存好',
    importPh:'把存档文本粘贴到这里，再点确定', copied:'已复制', pasteFail:'粘贴失败，请长按输入框手动粘贴',
    pasteManual:'请长按输入框手动粘贴', imported:'存档已导入。', badFormat:'存档格式不对。',
    dlOk:'已下载存档文件', importOk:'已读取存档文件', importFail:'这个文件不是有效的存档。',
    noImage:'🖼 缺图：', noImageSub:'把它和本网页放在同一个文件夹', reloadImg:'重新加载图片',
    chip:'说两句',
    oc:'投稿 OC', ocMails:'邮箱', ocMain:'主收邮箱', ocBackup:'备用邮箱',
    ocRules:'投稿规则\n只收纯手绘原创，不收由AI合成、描改、盗设、抄袭的作品。\n需要自己提供设定和台词，这些都需要翻译。',
    ocCopyHint:'点击邮箱即可复制', copyFail:'复制失败，请长按邮箱手动复制',
    shell:'…壳裂开了。', eyes:'它睁开眼，看着你。', ignore:'它把脸别过去，懒得理你。', pat:'蹭了蹭你的手。', gem10:' 掉出 10 颗💎！', gem1:' 掉了一颗💎', adultUp:'星云铺满了翼膜……它成年了。'
    , shop:'商店', bag:'背包', explore:'探索', codex:'图鉴', exploreBtn:'🔭 探索', codexBtn:'📖 图鉴', shopTip:'点一下水果卡片，才会展开输入数量和“购买”。', bagTip:'点一下水果卡片，再点“喂食”让龙吃掉一个。', exTip:'第一次去新地点需要先解锁；探索会随机遇到星星、星云碎片、神秘生物，也会触发提尼泊尔的专属对话。收藏和图鉴在下面的“图鉴”里。', cxTip:'未解锁的条目显示为剪影；探索中遇到新事物、找到收藏品都会点亮。', cxThings:'🧭 新事物', cxItems:'💠 收藏品', goExplore:'🚀 出发探索', tabDeco:'✨ 装饰', tabLog:'📜 记录', walletCoin:'金币', walletGem:'钻石', walletCount:'探索', walletUnit:' 次', exPlaces:'已解锁地点', exCollect:'收藏', exDeco:'装饰', exQuota:'本时段剩余探索次数', exHours:'{h} 小时 {m} 分钟后恢复', exLimitOff:'探索次数限制：开发者模式已关闭（不限次数）', exExhausted:'次数用完（{h} 小时后恢复）', buy:'购买', notEnough:'金币不足', 
    fruit_apple:'苹果', fruit_orange:'橘子', fruit_banana:'香蕉', item_name_fang:'坎尔比肯之牙', item_desc_fang:'一个来自于深奥的水域，的渊水怪。当图书馆再次记录它时，留下的只有恐惧', itemActive:'生效中', itemTiming:'计时中', itemUse:'使用', itemStatus:'生效中 · 下次 -1 饱食度 {t}', itemNeedHatch:'先孵化再带上 {n} 吧', itemAlready:'{n} 已经生效中，计时重新开始', itemUsed:'带上了 {n}：抚摸金币 +50%，钻石概率 ×2，每 5 分钟 -1 饱食度', fangBonus:'（牙 +50%）', feedMsg:'吃得很开心。 +{n} {h}', needHatch:'先孵化再喂水果吧', notEnoughBuy:'金币不够购买{n}个{f}', buyMsg:'买下了 {f} ×{n}，已放进背包', eatMsg:'吃了{f} ×{n}，吃得很开心。 +{h} {hu} +{a} {af}', bagEmpty:'这里只有棍母~', place_orion:'猎户座', place_orion_desc:'猎户的腰带挂在夜空里', place_nebula:'星云海', place_nebula_desc:'五彩的气体和星尘', place_moon:'月光领域', place_moon_desc:'银白色的潮汐与微光', place_ancient:'远古星域', place_ancient_desc:'最古老的星体在这里沉睡', item_star:'闪亮的星星', item_belt:'猎户腰带', item_nebulaShard:'星云碎片', item_starDust:'星尘', item_moonFlower:'月光花', item_tidePearl:'潮汐珍珠', item_etherCrystal:'以太水晶', item_astralEgg:'星卵', cx_bunny:'星云小兔', cx_jelly:'荧光水母', cx_turtle:'小小星龟', cx_fox:'月牙狐狸', cx_orion:'猎户座', cx_nebula:'星云海', cx_moon:'月光领域', cx_ancient:'远古星域', cx_tiniber:'提尼泊尔', cx_coin:'星币', cx_song:'提尼泊尔的歌声', cxLocked:'未解锁', cxMet:'已遇见', deco_d1:'小星星灯', deco_d2:'星云挂饰', deco_d3:'月光风铃', deco_d4:'行星模型', exTalk1:'我好像闻到了猎户座的味道，是金属做的糖？', exTalk2:'星星们都在偷偷看我，别告诉它们我看见了。', exTalk3:'如果再往外走一点点，你会不会看不见我了？', exTalk4:'星云其实是宇宙的棉花糖，真的，我咬过一口。', exTalk5:'月光照在身上，有点像被人轻轻抱了一下。', exTalk6:'我听见远古星域里有人在唱歌，比你还跑调。', exFoundTpl:'在{p}发现了 <b>{n}</b>！图鉴 +1，奖励 {r} 金币', exFoundAgainTpl:'又发现了 {n}（已经收藏过了），获得 {r} 金币', exCoinTpl:'在{p}捡到一袋星际零钱，获得 <b>{g} 金币</b>', exAnimalTpl:'在{p}遇见了一只神秘的 <b>{a}</b>！它送了你 8 金币和 1 颗钻石', exTalkTpl:'提尼泊尔说：「{t}」', exCodexTpl:'📖 图鉴记下了：{n}', exUnlockedTpl:'🗺 解锁了新地点：{n}', exUnlockSay:'解锁了新地点：{n}！', exDecoUnlockedTpl:'✨ 解锁装饰：{n}', exSep:'、', exNeedTpl:'探索 {n} 次解锁', exNeedPrevTpl:'（先解锁 {n}）', exNotYetTpl:'还差一点，继续探索就能去 {n} 了', exEggFirst:'先把蛋孵化出来，再一起去探索吧', exQuotaMsg:'今天的探索次数用完了（每 5 小时 {m} 次），{h} 小时 {n} 分钟后恢复', exDecoNote:'装饰解锁后会自动显示在龙舞台的右上角。', exNoLog:'还没有探索记录，出发试试吧！', exFoundInTpl:'在{p}发现', devAllItemsDone:'已获得所有物品：全部水果 ×5，坎尔比肯之牙 ×1', devAllAchDone:'已解锁全部成就', verityGone:'Verity 已经出现过一次了，不会再出现了。', verityHint:'Verity 出现了，点一下 slap 小人，再拖到它身上！', itemRemove:'卸下', itemUnequipped:'已卸下 {n}',
    unlimited:'∞ 次数不限', devShow:'显示: ', devOn:'开启', devOff:'关闭', devAdult:'成年', devBaby:'幼儿',
  },
  'zh-TW':{
    title:'來培養龍', exGoText:'🚀 出發探索',
    theme:'主題', themeClassic:'經典深色', themeAero:'Frutiger Aero',
    name:'蒂尼博龍', settings:'設定', help:'說明', music:'音樂', sfx:'音效',
    exportSave:'匯出存檔', importSave:'匯入存檔', dlJson:'下載 JSON 檔案', importJson:'從 JSON 檔案匯入',
    copy:'複製', paste:'貼上', confirm:'確定', radio:'收音機', stopPlay:'⏹ 停止播放', playingNow:'播放中',
    credit:'本作品所用音樂版權均歸原作者所有，僅供個人欣賞與交流，不作任何商業用途。',
    chatLog:'聊天記錄', language:'語言', follow:'跟隨瀏覽器', ach:'成就', unlocked:'（未解鎖）',
    aff:'好感度', hun:'飽食度', pet:'撫摸', feed:'餵食', chat:'聊天', sayTwo:'說兩句',
    hatchFirst:'先孵化', lvSuffix:'後恢復', hintEgg:'點一下蛋，把它孵出來', hintDragon:'點一下龍可以撫摸牠',
    inputPh:'和提尼泊爾說點什麼…', send:'傳送', close:'✕', levelBaby:'幼兒', levelAdult:'成年', level:'級別',
    chatPlaceholder:'存檔文字', exportPh:'這是你的存檔，點複製保存好',
    importPh:'把存檔文字貼到這裡，再點確定', copied:'已複製', pasteFail:'貼上失敗，請長按輸入框手動貼上',
    pasteManual:'請長按輸入框手動貼上', imported:'存檔已匯入。', badFormat:'存檔格式不對。',
    dlOk:'已下載存檔檔案', importOk:'已讀取存檔檔案', importFail:'這個檔案不是有效的存檔。',
    noImage:'🖼 缺圖：', noImageSub:'把它和本網頁放在同一個資料夾', reloadImg:'重新載入圖片',
    chip:'說兩句',
    oc:'投稿 OC', ocMails:'信箱', ocMain:'主收信箱', ocBackup:'備用信箱',
    ocRules:'投稿規則\n只收純手繪原創，不收由AI合成、描改、盜設、抄襲的作品。\n需要自己提供設定和台詞，這些都需要翻譯。',
    ocCopyHint:'點擊信箱即可複製', copyFail:'複製失敗，請長按信箱手動複製',
    shell:'…殼裂開了。', eyes:'牠睜開眼，看著你。', ignore:'牠把臉別過去，懶得理你。', pat:'蹭了蹭你的手。', gem10:' 掉出 10 顆💎！', gem1:' 掉了一顆💎', adultUp:'星雲鋪滿了翼膜……牠成年了。'
    , shop:'商店', bag:'背包', explore:'探索', codex:'圖鑑', exploreBtn:'🔭 探索', codexBtn:'📖 圖鑑', shopTip:'點一下水果卡片，才會展開輸入數量和「購買」。', bagTip:'點一下水果卡片，再點「餵食」讓龍吃掉一個。', exTip:'第一次去新地點需要先解鎖；探索會隨機遇到星星、星雲碎片、神秘生物，也會觸發提尼泊爾的專屬對話。收藏和圖鑑在下面的「圖鑑」裡。', cxTip:'未解鎖的條目顯示為剪影；探索中遇到新事物、找到收藏品都會點亮。', cxThings:'🧭 新事物', cxItems:'💠 收藏品', goExplore:'🚀 出發探索', tabDeco:'✨ 裝飾', tabLog:'📜 記錄', walletCoin:'金幣', walletGem:'鑽石', walletCount:'探索', walletUnit:' 次', exPlaces:'已解鎖地點', exCollect:'收藏', exDeco:'裝飾', exQuota:'本時段剩餘探索次數', exHours:'{h} 小時 {m} 分鐘後恢復', exLimitOff:'探索次數限制：開發者模式已關閉（不限次數）', exExhausted:'次數用完（{h} 小時後恢復）', buy:'購買', notEnough:'金幣不足', 
    fruit_apple:'蘋果', fruit_orange:'橘子', fruit_banana:'香蕉', item_name_fang:'坎爾比肯之牙', item_desc_fang:'一個來自於深奧的水域，的淵水怪。當圖書館再次記錄它時，留下的只有恐懼', itemActive:'生效中', itemTiming:'計時中', itemUse:'使用', itemStatus:'生效中 · 下次 -1 飽食度 {t}', itemNeedHatch:'先孵化再帶上 {n} 吧', itemAlready:'{n} 已經生效中，計時重新開始', itemUsed:'帶上了 {n}：撫摸金幣 +50%，鑽石機率 ×2，每 5 分鐘 -1 飽食度', fangBonus:'（牙 +50%）', feedMsg:'吃得很開心。 +{n} {h}', needHatch:'先孵化再餵水果吧', notEnoughBuy:'金幣不夠購買{n}個{f}', buyMsg:'買下了 {f} ×{n}，已放進背包', eatMsg:'吃了{f} ×{n}，吃得很開心。 +{h} {hu} +{a} {af}', bagEmpty:'这里只有滚木~', place_orion:'獵戶座', place_orion_desc:'獵戶的腰帶掛在夜空裡', place_nebula:'星雲海', place_nebula_desc:'五彩的氣體和星塵', place_moon:'月光領域', place_moon_desc:'銀白色的潮汐與微光', place_ancient:'遠古星域', place_ancient_desc:'最古老的星體在這裡沉睡', item_star:'閃亮的星星', item_belt:'獵戶腰帶', item_nebulaShard:'星雲碎片', item_starDust:'星塵', item_moonFlower:'月光花', item_tidePearl:'潮汐珍珠', item_etherCrystal:'以太水晶', item_astralEgg:'星卵', cx_bunny:'星雲小兔', cx_jelly:'螢光水母', cx_turtle:'小小星龜', cx_fox:'月牙狐狸', cx_orion:'獵戶座', cx_nebula:'星雲海', cx_moon:'月光領域', cx_ancient:'遠古星域', cx_tiniber:'提尼泊爾', cx_coin:'星幣', cx_song:'提尼泊爾的歌聲', cxLocked:'未解鎖', cxMet:'已遇見', deco_d1:'小星星燈', deco_d2:'星雲掛飾', deco_d3:'月光風鈴', deco_d4:'行星模型', exTalk1:'我好像聞到了獵戶座的味道，是金屬做的糖？', exTalk2:'星星們都在偷偷看我，別告訴它們我看見了。', exTalk3:'如果再往外走一點點，你會不會看不見我了？', exTalk4:'星雲其實是宇宙的棉花糖，真的，我咬過一口。', exTalk5:'月光照在身上，有點像被人輕輕抱了一下。', exTalk6:'我聽見遠古星域裡有人在唱歌，比你還跑調。', exFoundTpl:'在{p}發現了 <b>{n}</b>！圖鑑 +1，獎勵 {r} 金幣', exFoundAgainTpl:'又發現了 {n}（已經收藏過了），獲得 {r} 金幣', exCoinTpl:'在{p}撿到一袋星際零錢，獲得 <b>{g} 金幣</b>', exAnimalTpl:'在{p}遇見了一隻神秘的 <b>{a}</b>！牠送了你 8 金幣和 1 顆鑽石', exTalkTpl:'提尼泊爾說：「{t}」', exCodexTpl:'📖 圖鑑記下了：{n}', exUnlockedTpl:'🗺 解鎖了新地點：{n}', exUnlockSay:'解鎖了新地點：{n}！', exDecoUnlockedTpl:'✨ 解鎖裝飾：{n}', exSep:'、', exNeedTpl:'探索 {n} 次解鎖', exNeedPrevTpl:'（先解鎖 {n}）', exNotYetTpl:'還差一點，繼續探索就能去 {n} 了', exEggFirst:'先把蛋孵化出來，再一起去探索吧', exQuotaMsg:'今天的探索次數用完了（每 5 小時 {m} 次），{h} 小時 {n} 分鐘後恢復', exDecoNote:'裝飾解鎖後會自動顯示在龍舞台的右上角。', exNoLog:'還沒有探索記錄，出發試試吧！', exFoundInTpl:'在{p}發現', devAllItemsDone:'已獲得所有物品：全部水果 ×5，坎爾比肯之牙 ×1', devAllAchDone:'已解鎖全部成就', verityGone:'Verity 已經出現過一次了，不會再出現了。', verityHint:'Verity 出現了，點一下 slap 小人，再拖到牠身上！', itemRemove:'卸下', itemUnequipped:'已卸下 {n}',
    unlimited:'∞ 次數不限', devShow:'顯示: ', devOn:'開啟', devOff:'關閉', devAdult:'成年', devBaby:'幼兒',
  },
  'en':{
    title:'Raise a Dragon', exGoText:'🚀 Explore',
    theme:'Theme', themeClassic:'Classic Dark', themeAero:'Frutiger Aero',
    name:'Tiniber Dragon', settings:'Settings', help:'Help', music:'Music', sfx:'Sound',
    exportSave:'Export save', importSave:'Import save', dlJson:'Download JSON file', importJson:'Import from JSON file',
    copy:'Copy', paste:'Paste', confirm:'OK', radio:'Radio', stopPlay:'⏹ Stop', playingNow:'Playing',
    credit:'All music copyrights belong to their original authors; for personal listening and sharing only, no commercial use.',
    chatLog:'Chat history', language:'Language', follow:'Follow browser', ach:'Achievements', unlocked:'(Locked)',
    aff:'Affection', hun:'Hunger', pet:'Pet', feed:'Feed', chat:'Chat', sayTwo:'Say hi',
    hatchFirst:'Hatch first', lvSuffix:'to recover', hintEgg:'Tap the egg to hatch it', hintDragon:'Tap the dragon to pet it',
    inputPh:'Say something to Tiniber…', send:'Send', close:'✕', levelBaby:'Baby', levelAdult:'Adult', level:'Level',
    chatPlaceholder:'Save text', exportPh:'This is your save. Copy it and keep it safe.',
    importPh:'Paste your save text here, then press OK', copied:'Copied', pasteFail:'Paste failed, long-press the box to paste',
    pasteManual:'Please long-press the box to paste', imported:'Save imported.', badFormat:'Invalid save format.',
    dlOk:'Save file downloaded', importOk:'Save file loaded', importFail:'This file is not a valid save.',
    noImage:'🖼 Missing image: ', noImageSub:'Put it in the same folder as this page', reloadImg:'Reload image',
    chip:'Say hi',
    oc:'Submit OC', ocMails:'Emails', ocMain:'Main email', ocBackup:'Backup email',
    ocRules:'Submission rules\nOnly hand-drawn original works are accepted; AI-generated, traced/edited, stolen or plagiarized works are not accepted.\nYou must provide your own character design and lines; all of them need to be translated.',
    ocCopyHint:'Tap an email to copy it', copyFail:'Copy failed, long-press the email to copy manually',
    shell:'…The shell cracks open.', eyes:'It opens its eyes and looks at you.', ignore:'It turns its face away, not interested.', pat:'Rubs against your hand.', gem10:' It dropped 10 💎!', gem1:' It dropped a 💎', adultUp:'Nebula fills its wings… it has grown up.'
    , shop:'Shop', bag:'Bag', explore:'Star Explore', codex:'Codex', exploreBtn:'🔭 Explore', codexBtn:'📖 Codex', shopTip:'Tap a fruit card to reveal the quantity box and “Buy”.', bagTip:'Tap a fruit card, then “Feed” to give the dragon one.', exTip:'New places must be unlocked first. Exploring may turn up stars, nebula shards, mysterious creatures, or a special line from Tiniber. Your collection and codex are under “Codex” below.', cxTip:'Locked entries appear as silhouettes; meet new things or find collectibles during an expedition to light them up.', cxThings:'🧭 New things', cxItems:'💠 Collectibles', goExplore:'🚀 Explore', tabDeco:'✨ Decor', tabLog:'📜 Log', walletCoin:'Coins', walletGem:'Gems', walletCount:'Trips', walletUnit:' ', exPlaces:'Places', exCollect:'Collected', exDeco:'Decor', exQuota:'Explorations left this period', exHours:'{h}h {m}m until refresh', exLimitOff:'Exploration limit: turned off in developer mode (unlimited)', exExhausted:'Out of tries ({h}h until refresh)', buy:'Buy', notEnough:'Not enough', 
    fruit_apple:'Apple', fruit_orange:'Orange', fruit_banana:'Banana', item_name_fang:'KanelbiKen\'s Fang', item_desc_fang:'A deep-water monster from unfathomable waters. When the library recorded it again, only fear remained.', itemActive:'Active', itemTiming:'Active', itemUse:'Use', itemStatus:'Active · next -1 hunger in {t}', itemNeedHatch:'Hatch first before taking the {n}', itemAlready:'{n} is already active — timer restarted', itemUsed:'Took the {n}: pet coins +50%, gem chance x2, -1 hunger every 5 min', fangBonus:' (fang +50%)', feedMsg:'It eats happily. +{n} {h}', needHatch:'Hatch the egg before feeding fruit', notEnoughBuy:'Not enough coins for {n} x {f}', buyMsg:'Bought {f} x{n}, placed in the bag', eatMsg:'Ate {f} x{n}, it eats happily. +{h} {hu} +{a} {af}', bagEmpty:'The bag is empty\nGo to the shop and buy some fruit for the dragon~', place_orion:'Orion', place_orion_desc:'Orion\'s belt hangs in the night sky', place_nebula:'Nebula Sea', place_nebula_desc:'Colorful gas and stardust', place_moon:'Moon Realm', place_moon_desc:'Silvery tides and faint glow', place_ancient:'Ancient Realm', place_ancient_desc:'The oldest stars sleep here', item_star:'Shining Star', item_belt:'Orion\'s Belt', item_nebulaShard:'Nebula Shard', item_starDust:'Stardust', item_moonFlower:'Moonlight Flower', item_tidePearl:'Tide Pearl', item_etherCrystal:'Ether Crystal', item_astralEgg:'Astral Egg', cx_bunny:'Nebula Bunny', cx_jelly:'Glowing Jellyfish', cx_turtle:'Little Star Turtle', cx_fox:'Crescent Fox', cx_orion:'Orion', cx_nebula:'Nebula Sea', cx_moon:'Moon Realm', cx_ancient:'Ancient Realm', cx_tiniber:'Tiniber', cx_coin:'Star Coin', cx_song:'Tiniber\'s Song', cxLocked:'Locked', cxMet:'Met', deco_d1:'Little Star Lamp', deco_d2:'Nebula Ornament', deco_d3:'Moon Chime', deco_d4:'Planet Model', exTalk1:'I think I smelled Orion — is it metal sugar?', exTalk2:'The stars are peeking at me. Don\'t tell them I saw.', exTalk3:'If we go a little farther, will you still be able to see me?', exTalk4:'Nebulas are really the universe\'s cotton candy. I bit it once, honest.', exTalk5:'The moonlight feels like a gentle little hug.', exTalk6:'I heard someone singing in the Ancient Realm — worse than you.', exFoundTpl:'Found <b>{n}</b> in {p}! Collection +1, reward {r} coins', exFoundAgainTpl:'Found {n} again (already collected), got {r} coins', exCoinTpl:'Found a bag of interstellar change in {p}, got <b>{g} coins</b>', exAnimalTpl:'Met a mysterious <b>{a}</b> in {p}! It gave you 8 coins and 1 diamond', exTalkTpl:'Tiniber says: "{t}"', exCodexTpl:'📖 Codex noted: {n}', exUnlockedTpl:'🗺 New place unlocked: {n}', exUnlockSay:'New place unlocked: {n}!', exDecoUnlockedTpl:'✨ Decoration unlocked: {n}', exSep:', ', exNeedTpl:'Explore {n} times to unlock', exNeedPrevTpl:'(unlock {n} first)', exNotYetTpl:'Not yet — keep exploring to reach {n}', exEggFirst:'Hatch the egg first, then we can explore together', exQuotaMsg:'Out of explorations for now (5 per 5 hours), back in {h}h {n}m', exDecoNote:'Unlocked decorations appear in the top-right of the dragon stage.', exNoLog:'No exploration log yet — go explore!', exFoundInTpl:'Found in {p}', devAllItemsDone:'Got all items: every fruit x5, KanelbiKen\'s Fang x1', devAllAchDone:'All achievements unlocked', verityGone:'Verity has already appeared once and will never appear again.', verityHint:'Verity appeared! Tap the slap sprite and drag it onto Verity!', itemRemove:'Remove', itemUnequipped:'Removed the {n}',
    unlimited:'∞ Unlimited', devShow:'Show: ', devOn:'On', devOff:'Off', devAdult:'Adult', devBaby:'Baby',
  },
  'ja':{
    title:'ドラゴンを育てよう', exGoText:'🚀 探索へ',
    theme:'テーマ', themeClassic:'クラシックダーク', themeAero:'Frutiger Aero',
    name:'ティニベルドラゴン', settings:'設定', help:'ヘルプ', music:'音楽', sfx:'音效',
    exportSave:'セーブをエクスポート', importSave:'セーブをインポート', dlJson:'JSONファイルをダウンロード', importJson:'JSONファイルからインポート',
    copy:'コピー', paste:'貼り付け', confirm:'OK', radio:'ラジオ', stopPlay:'⏹ 停止', playingNow:'再生中',
    credit:'本作品の音楽の著作権はすべて原作者に帰属します。個人の鑑賞と共有のみを目的とし、商業利用は禁止です。',
    chatLog:'チャット履歴', language:'言語', follow:'ブラウザに従う', ach:'実績', unlocked:'（未解除）',
    aff:'親密度', hun:'満腹度', pet:'なでる', feed:'餌やり', chat:'おしゃべり', sayTwo:'ひとこと',
    hatchFirst:'先に孵化', lvSuffix:'後に回復', hintEgg:'タマゴをタップして孵化させよう', hintDragon:'ドラゴンをタップしてなでよう',
    inputPh:'ティニベルに話しかけて…', send:'送信', close:'✕', levelBaby:'幼体', levelAdult:'成体', level:'レベル',
    chatPlaceholder:'セーブテキスト', exportPh:'これはあなたのセーブです。コピーして保存してください。',
    importPh:'セーブテキストを貼り付けてOKを押してください', copied:'コピーしました', pasteFail:'貼り付け失敗。長押しで貼り付けてください',
    pasteManual:'長押しで貼り付けてください', imported:'セーブをインポートしました。', badFormat:'セーブ形式が正しくありません。',
    dlOk:'セーブファイルをダウンロードしました', importOk:'セーブファイルを読み込みました', importFail:'有効なセーブファイルではありません。',
    noImage:'🖼 画像がありません：', noImageSub:'このページと同じフォルダに置いてください', reloadImg:'画像を再読込',
    chip:'ひとこと',
    oc:'OC投稿', ocMails:'メールアドレス', ocMain:'メイン受付メール', ocBackup:'予備メール',
    ocRules:'投稿ルール\n純粋な手描きのオリジナル作品のみ受付。AI生成、模写・改変、盗用、盗作の作品は受付けません。\nキャラクター設定と台詞はご自身で用意してください。これらはすべて翻訳が必要です。',
    ocCopyHint:'メールアドレスをタップでコピー', copyFail:'コピーに失敗しました。長押しで手動コピーしてください',
    shell:'…殻が割れた。', eyes:'目を開けて、あなたを見つめる。', ignore:'顔をそむけて、相手にしてくれない。', pat:'手にすり寄った。', gem10:' 💎を10個落とした！', gem1:' 💎を1個落とした', adultUp:'星雲が翼を満たした……成体になった。'
    , shop:'ショップ', bag:'バッグ', explore:'探索', codex:'図鑑', exploreBtn:'🔭 探索', codexBtn:'📖 図鑑', shopTip:'フルーツのカードをタップすると、数量と「購入」が表示されます。', bagTip:'フルーツのカードをタップして「あげる」を押すと、ドラゴンが1つ食べます。', exTip:'新しい場所はまず解放が必要です。探索中は星・星雲の欠片・不思議な生き物・ティニベルの特別なセリフに出会えます。コレクションと図鑑は下の「図鑑」にあります。', cxTip:'未解放の項目はシルエットで表示されます。探検で新しいものに出会うか、コレクションを見つけると点灯します。', cxThings:'🧭 新しいもの', cxItems:'💠 コレクション', goExplore:'🚀 探索へ', tabDeco:'✨ 飾り', tabLog:'📜 記録', walletCoin:'コイン', walletGem:'ダイヤ', walletCount:'探索', walletUnit:' 回', exPlaces:'解放済みの場所', exCollect:'コレクション', exDeco:'飾り', exQuota:'今回の残り探索回数', exHours:'{h} 時間 {m} 分後に回復', exLimitOff:'探索回数制限：開発者モードでオフ（無制限）', exExhausted:'回数を使い切りました（{h} 時間後に回復）', buy:'購入', notEnough:'コイン不足', 
    fruit_apple:'りんご', fruit_orange:'みかん', fruit_banana:'バナナ', item_name_fang:'カネルビケンの牙', item_desc_fang:'深くて計り知れない水域から来た、淵の水の怪物。図書館がふたたび記録したとき、残ったのは恐怖だけだった', itemActive:'効果中', itemTiming:'計測中', itemUse:'使う', itemStatus:'効果中 · 次の満腹度-1まで {t}', itemNeedHatch:'先に孵化してから {n} を付けよう', itemAlready:'{n} はすでに効果中、タイマーを再スタート', itemUsed:'{n} を付けた：なでるコイン +50%、ダイヤ確率 ×2、5分ごとに満腹度 -1', fangBonus:'（牙+50%）', feedMsg:'おいしそうに食べた。 +{n} {h}', needHatch:'先に孵化してからフルーツをあげよう', notEnoughBuy:'{f}を{n}個買うコインが足りない', buyMsg:'{f} ×{n} を購入し、バッグに入れた', eatMsg:'{f} ×{n} を食べた、おいしそう。 +{h} {hu} +{a} {af}', bagEmpty:'バッグは空です\nショップでフルーツを買ってドラゴンにあげよう～', place_orion:'オリオン座', place_orion_desc:'オリオンのベルトが夜空に掛かっている', place_nebula:'星雲の海', place_nebula_desc:'色とりどりのガスと星屑', place_moon:'月光の領域', place_moon_desc:'銀白の潮と微かな光', place_ancient:'古代の星域', place_ancient_desc:'最も古い星々がここで眠る', item_star:'輝く星', item_belt:'オリオンのベルト', item_nebulaShard:'星雲のかけら', item_starDust:'星屑', item_moonFlower:'月光の花', item_tidePearl:'潮の真珠', item_etherCrystal:'エーテル結晶', item_astralEgg:'星の卵', cx_bunny:'星雲のうさぎ', cx_jelly:'蛍光クラゲ', cx_turtle:'小さな星亀', cx_fox:'三日月キツネ', cx_orion:'オリオン座', cx_nebula:'星雲の海', cx_moon:'月光の領域', cx_ancient:'古代の星域', cx_tiniber:'ティニベル', cx_coin:'星コイン', cx_song:'ティニベルの歌', cxLocked:'未解放', cxMet:'出会った', deco_d1:'小さな星のランプ', deco_d2:'星雲の飾り', deco_d3:'月の風鈴', deco_d4:'惑星モデル', exTalk1:'オリオンの匂いがする…金属の砂糖？', exTalk2:'星たちがこっそり見てる。見たこと言わないでね。', exTalk3:'もう少し先へ行ったら、あなたは私が見えなくなる？', exTalk4:'星雲は本当は宇宙の綿菓子なんだ。本当に一口かじったよ。', exTalk5:'月光が当たると、そっと抱きしめられたみたい。', exTalk6:'古代の星域で誰かが歌ってた…あなたより音程がずれてる。', exFoundTpl:'{p}で <b>{n}</b> を発見！図鑑 +1、報酬 {r} コイン', exFoundAgainTpl:'{n} をまた発見（収集済み）、{r} コインを獲得', exCoinTpl:'{p}で星間のお小遣い袋を拾った、<b>{g} コイン</b>を獲得', exAnimalTpl:'{p}で不思議な <b>{a}</b> に出会った！8コインと1ダイヤをくれた', exTalkTpl:'ティニベル「{t}」', exCodexTpl:'📖 図鑑に記録：{n}', exUnlockedTpl:'🗺 新しい場所を解放：{n}', exUnlockSay:'新しい場所を解放：{n}！', exDecoUnlockedTpl:'✨ 飾りを解放：{n}', exSep:'、', exNeedTpl:'探索 {n} 回で解放', exNeedPrevTpl:'（先に {n} を解放）', exNotYetTpl:'もう少し！探索を続ければ {n} に行けるよ', exEggFirst:'まずタマゴを孵化させてから一緒に探索しよう', exQuotaMsg:'今日の探索は使い切った（5時間に5回）、{h}時間{n}分後に回復', exDecoNote:'解放した飾りはドラゴンのステージ右上に表示されるよ。', exNoLog:'まだ探索記録がない。出発してみよう！', exFoundInTpl:'{p}で発見', devAllItemsDone:'全アイテム獲得：全フルーツ ×5、カネルビケンの牙 ×1', devAllAchDone:'全実績を解放した', verityGone:'Verity は一度現れたので、もう二度と現れない。', verityHint:'Verity が現れた！slap をタップして Verity までドラッグしよう！', itemRemove:'外す', itemUnequipped:'{n} を外した',
    unlimited:'∞ 回数無制限', devShow:'表示: ', devOn:'オン', devOff:'オフ', devAdult:'成体', devBaby:'幼体',
  },
  'ko':{
    title:'용을 키우자', exGoText:'🚀 탐험하기',
    theme:'테마', themeClassic:'클래식 다크', themeAero:'Frutiger Aero',
    name:'티니버 드래곤', settings:'설정', help:'도움말', music:'음악', sfx:'효과음',
    exportSave:'세이브 내보내기', importSave:'세이브 가져오기', dlJson:'JSON 파일 다운로드', importJson:'JSON 파일에서 가져오기',
    copy:'복사', paste:'붙여넣기', confirm:'확인', radio:'라디오', stopPlay:'⏹ 정지', playingNow:'재생 중',
    credit:'모든 음악의 저작권은 원작자에게 있으며, 개인 감상과 공유만을 위한 것이므로 상업적 이용을 금합니다.',
    chatLog:'채팅 기록', language:'언어', follow:'브라우저 따르기', ach:'업적', unlocked:'(미해금)',
    aff:'호감도', hun:'포만감', pet:'쓰다듬기', feed:'먹이', chat:'대화', sayTwo:'한마디',
    hatchFirst:'먼저 부화', lvSuffix:'후 회복', hintEgg:'알을 눌러 부화시키세요', hintDragon:'용을 눌러 쓰다듬으세요',
    inputPh:'티니버에게 말을 걸어보세요…', send:'전송', close:'✕', levelBaby:'유아', levelAdult:'성체', level:'레벨',
    chatPlaceholder:'세이브 텍스트', exportPh:'이것은 세이브입니다. 복사해서 안전하게 보관하세요.',
    importPh:'세이브 텍스트를 붙여넣고 확인을 누르세요', copied:'복사됨', pasteFail:'붙여넣기 실패. 길게 눌러 직접 붙여넣으세요',
    pasteManual:'길게 눌러 직접 붙여넣으세요', imported:'세이브를 가져왔습니다.', badFormat:'세이브 형식이 올바르지 않습니다.',
    dlOk:'세이브 파일을 다운로드했습니다', importOk:'세이브 파일을 불러왔습니다', importFail:'유효한 세이브 파일이 아닙니다.',
    noImage:'🖼 이미지 없음: ', noImageSub:'이 페이지와 같은 폴더에 넣어주세요', reloadImg:'이미지 다시 불러오기',
    chip:'한마디',
    oc:'OC 투고', ocMails:'이메일', ocMain:'주 수신 이메일', ocBackup:'예비 이메일',
    ocRules:'투고 규정\n순수 손그림 오리지널 작품만 받습니다. AI 생성, 트레이싱·수정, 도용, 표절 작품은 받지 않습니다.\n캐릭터 설정과 대사는 본인이 준비해야 하며, 모두 번역이 필요합니다.',
    ocCopyHint:'이메일을 클릭하면 복사됩니다', copyFail:'복사에 실패했습니다. 길게 눌러 직접 복사하세요',
    shell:'…껍질이 갈라졌다.', eyes:'눈을 뜨고 당신을 바라본다.', ignore:'고개를 돌리며 귀찮다는 듯 무시한다.', pat:'손에 몸을 비볐다.', gem10:' 💎 10개를 떨어뜨렸다!', gem1:' 💎 하나를 떨어뜨렸다', adultUp:'성운이 날개를 가득 채웠다……성체가 되었다.'
    , shop:'상점', bag:'가방', explore:'별 탐험', codex:'도감', exploreBtn:'🔭 별 탐험', codexBtn:'📖 도감', shopTip:'과일 카드를 누르면 수량 입력과 “구매”가 나타납니다.', bagTip:'과일 카드를 누르고 “먹이기”를 누르면 용이 하나 먹습니다.', exTip:'새 장소는 먼저 해금해야 합니다. 탐험 중에는 별, 성운 조각, 신비한 생물, 티니버의 특별한 대사가 무작위로 나옵니다. 컬렉션과 도감은 아래 “도감”에 있습니다.', cxTip:'잠긴 항목은 실루엣으로 표시됩니다. 탐험 중 새로운 것을 만나거나 컬렉션을 찾으면 밝혀집니다.', cxThings:'🧭 새로운 것', cxItems:'💠 컬렉션', goExplore:'🚀 탐험하기', tabDeco:'✨ 장식', tabLog:'📜 기록', walletCoin:'코인', walletGem:'다이아', walletCount:'탐험', walletUnit:'회', exPlaces:'해금한 장소', exCollect:'컬렉션', exDeco:'장식', exQuota:'이번 기간 남은 탐험 횟수', exHours:'{h}시간 {m}분 후 회복', exLimitOff:'탐험 횟수 제한: 개발자 모드에서 끔 (무제한)', exExhausted:'횟수를 다 썼어요 ({h}시간 후 회복)', buy:'구매', notEnough:'코인 부족', 
    fruit_apple:'사과', fruit_orange:'귤', fruit_banana:'바나나', item_name_fang:'카넬비켄의 이빨', item_desc_fang:'깊고 헤아릴 수 없는 물에서 온 연못의 물괴물. 도서관이 다시 기록했을 때 남은 것은 공포뿐이었다', itemActive:'효과 중', itemTiming:'효과 중', itemUse:'사용', itemStatus:'효과 중 · 다음 배고픔 -1까지 {t}', itemNeedHatch:'먼저 부화하고 {n}을(를) 끼자', itemAlready:'{n}은(는) 이미 효과 중, 타이머 재시작', itemUsed:'{n}을(를) 찼다: 쓰다듬기 코인 +50%, 다이아 확률 ×2, 5분마다 배고픔 -1', fangBonus:' (이빨 +50%)', feedMsg:'맛있게 먹는다. +{n} {h}', needHatch:'먼저 부화한 뒤 과일을 주세요', notEnoughBuy:'{f} {n}개를 살 코인이 부족해요', buyMsg:'{f} ×{n} 구매, 가방에 넣었어요', eatMsg:'{f} ×{n} 먹었다, 맛있게 먹는다. +{h} {hu} +{a} {af}', bagEmpty:'가방이 비었어요\n상점에서 과일을 사서 용에게 먹여 주세요~', place_orion:'오리온자리', place_orion_desc:'오리온의 허리띠가 밤하늘에 걸려 있다', place_nebula:'성운 바다', place_nebula_desc:'형형색색의 가스와 별먼지', place_moon:'달빛 영역', place_moon_desc:'은백색의 조수와 은은한 빛', place_ancient:'고대 성역', place_ancient_desc:'가장 오래된 별들이 여기서 잠든다', item_star:'빛나는 별', item_belt:'오리온 허리띠', item_nebulaShard:'성운 조각', item_starDust:'별먼지', item_moonFlower:'달빛 꽃', item_tidePearl:'조수 진주', item_etherCrystal:'에테르 수정', item_astralEgg:'별 알', cx_bunny:'성운 토끼', cx_jelly:'발광 해파리', cx_turtle:'작은 별거북', cx_fox:'초승달 여우', cx_orion:'오리온자리', cx_nebula:'성운 바다', cx_moon:'달빛 영역', cx_ancient:'고대 성역', cx_tiniber:'티니버', cx_coin:'별 코인', cx_song:'티니버의 노래', cxLocked:'미해금', cxMet:'만남', deco_d1:'작은 별 램프', deco_d2:'성운 장식', deco_d3:'달빛 풍경', deco_d4:'행성 모형', exTalk1:'오리온 냄새가 나는 것 같아, 금속 사탕일까?', exTalk2:'별들이 몰래 나를 보고 있어. 내가 봤다고 말하지 마.', exTalk3:'조금 더 밖으로 나가면, 나를 못 보게 될까?', exTalk4:'성운은 사실 우주의 솜사탕이야. 정말 한 입 물었어.', exTalk5:'달빛이 비치면 살짝 안아 주는 것 같아.', exTalk6:'고대 성역에서 누군가 노래하는 걸 들었어, 너보다 음치야.', exFoundTpl:'{p}에서 <b>{n}</b> 발견! 도감 +1, 보상 {r} 코인', exFoundAgainTpl:'{n}을(를) 또 발견(이미 수집), {r} 코인 획득', exCoinTpl:'{p}에서 성간 잔돈 주머니를 주웠다, <b>{g} 코인</b> 획득', exAnimalTpl:'{p}에서 신비한 <b>{a}</b>을(를) 만났다! 8코인과 다이아 1개를 줬다', exTalkTpl:'티니버: "{t}"', exCodexTpl:'📖 도감에 기록: {n}', exUnlockedTpl:'🗺 새 장소 해금: {n}', exUnlockSay:'새 장소 해금: {n}!', exDecoUnlockedTpl:'✨ 장식 해금: {n}', exSep:', ', exNeedTpl:'탐험 {n}회로 해금', exNeedPrevTpl:'({n}을(를) 먼저 해금)', exNotYetTpl:'조금만 더! 계속 탐험하면 {n}에 갈 수 있어요', exEggFirst:'먼저 알을 부화한 뒤 함께 탐험하자', exQuotaMsg:'오늘의 별 탐험 횟수를 다 썼어요(5시간에 5회), {h}시간 {n}분 후 회복', exDecoNote:'해금한 장식은 용 무대 오른쪽 위에 표시돼요.', exNoLog:'아직 탐험 기록이 없어요. 출발해 볼까요!', exFoundInTpl:'{p}에서 발견', devAllItemsDone:'모든 아이템 획득: 모든 과일 ×5, 카넬비켄의 이빨 ×1', devAllAchDone:'모든 업적 해금 완료', verityGone:'Verity는 한 번 나타났으니 다시는 나타나지 않습니다.', verityHint:'Verity가 나타났다! slap을 눌러 Verity로 끌어 주세요!', itemRemove:'벗기', itemUnequipped:'{n}을(를) 벗었다',
    unlimited:'∞ 횟수 제한 없음', devShow:'표시: ', devOn:'켜짐', devOff:'꺼짐', devAdult:'성체', devBaby:'아기',
  },
  'ru':{
    title:'Вырасти дракона', exGoText:'🚀 В путь',
    theme:'Тема', themeClassic:'Классическая тёмная', themeAero:'Frutiger Aero',
    name:'Дракон Тинибер', settings:'Настройки', help:'Справка', music:'Музыка', sfx:'Звук',
    exportSave:'Экспорт сохранения', importSave:'Импорт сохранения', dlJson:'Скачать JSON-файл', importJson:'Импорт из JSON-файла',
    copy:'Копировать', paste:'Вставить', confirm:'ОК', radio:'Радио', stopPlay:'⏹ Стоп', playingNow:'Играет',
    credit:'Все права на музыку принадлежат их авторам; только для личного прослушивания и обмена, без коммерческого использования.',
    chatLog:'История чата', language:'Язык', follow:'Как в браузере', ach:'Достижения', unlocked:'(не открыто)',
    aff:'Симпатия', hun:'Сытость', pet:'Гладить', feed:'Кормить', chat:'Чат', sayTwo:'Сказать пару слов',
    hatchFirst:'Сначала вылупить', lvSuffix:'до восстановления', hintEgg:'Нажмите на яйцо, чтобы вылупить', hintDragon:'Нажмите на дракона, чтобы погладить',
    inputPh:'Скажите что-нибудь Тиниберу…', send:'Отправить', close:'✕', levelBaby:'детёныш', levelAdult:'взрослый', level:'Уровень',
    chatPlaceholder:'Текст сохранения', exportPh:'Это ваше сохранение. Скопируйте и сохраните его.',
    importPh:'Вставьте текст сохранения и нажмите ОК', copied:'Скопировано', pasteFail:'Не удалось вставить. Нажмите и удерживайте поле',
    pasteManual:'Нажмите и удерживайте поле для вставки', imported:'Сохранение импортировано.', badFormat:'Неверный формат сохранения.',
    dlOk:'Файл сохранения скачан', importOk:'Файл сохранения загружен', importFail:'Этот файл не является сохранением.',
    noImage:'🖼 Нет изображения: ', noImageSub:'Положите его в папку с этой страницей', reloadImg:'Перезагрузить изображение',
    chip:'Сказать пару слов',
    oc:'Отправить OC', ocMails:'Почта', ocMain:'Основная почта', ocBackup:'Резервная почта',
    ocRules:'Правила отправки\nПринимаются только оригинальные работы, нарисованные вручную. Работы, созданные ИИ, перерисованные, украденные или плагиат, не принимаются.\nНужно самостоятельно предоставить описание персонажа и реплики; всё это должно быть переведено.',
    ocCopyHint:'Нажмите на почту, чтобы скопировать', copyFail:'Не удалось скопировать. Нажмите и удерживайте почту',
    shell:'…Скорлупа треснула.', eyes:'Оно открыло глаза и смотрит на тебя.', ignore:'Оно отвернулось и не хочет тебя замечать.', pat:'Трётся об твою руку.', gem10:' Выпало 10 💎!', gem1:' Выпал один 💎', adultUp:'Туманность заполнила крылья… оно выросло.'
    , shop:'Магазин', bag:'Сумка', explore:'Звёздное путешествие', codex:'Энциклопедия', exploreBtn:'🔭 Путешествие', codexBtn:'📖 Энциклопедия', shopTip:'Нажмите на карточку фрукта, чтобы открыть количество и «Купить».', bagTip:'Нажмите на карточку фрукта, затем «Покормить», чтобы дракон съел один.', exTip:'Новые места сначала нужно открыть. В путешествиях случайно встречаются звёзды, осколки туманности, таинственные существа и особые реплики Тинибера. Коллекция и энциклопедия находятся в разделе «Энциклопедия» ниже.', cxTip:'Закрытые записи показаны силуэтами; встречайте новое и находите коллекции во время экспедиций, чтобы открыть их.', cxThings:'🧭 Новое', cxItems:'💠 Коллекция', goExplore:'🚀 В путь', tabDeco:'✨ Декор', tabLog:'📜 Журнал', walletCoin:'Монеты', walletGem:'Алмазы', walletCount:'Походы', walletUnit:' ', exPlaces:'Открыто мест', exCollect:'Коллекция', exDeco:'Декор', exQuota:'Осталось походов в этом периоде', exHours:'восстановление через {h} ч {m} мин', exLimitOff:'Лимит походов: выключен в режиме разработчика (без лимита)', exExhausted:'Попытки закончились (через {h} ч)', buy:'Купить', notEnough:'Не хватает', 
    fruit_apple:'Яблоко', fruit_orange:'Апельсин', fruit_banana:'Банан', item_name_fang:'Клык Канельбикена', item_desc_fang:'Глубинный водяной монстр из непостижимых вод. Когда библиотека записала его снова, остался только страх.', itemActive:'Активно', itemTiming:'Активно', itemUse:'Использовать', itemStatus:'Активно · следующее -1 сытость через {t}', itemNeedHatch:'Сначала вылупи, затем возьми: {n}', itemAlready:'{n} уже активно — таймер сброшен', itemUsed:'Взял {n}: монеты за глажку +50%, шанс алмазов ×2, -1 сытости каждые 5 мин', fangBonus:' (клык +50%)', feedMsg:'Ест с удовольствием. +{n} {h}', needHatch:'Сначала вылупи яйцо, потом корми фруктами', notEnoughBuy:'Не хватает монет на {n} × {f}', buyMsg:'Куплено {f} ×{n}, положено в сумку', eatMsg:'Съел {f} ×{n}, ест с удовольствием. +{h} {hu} +{a} {af}', bagEmpty:'Сумка пуста\nЗайди в магазин и купи фруктов для дракона~', place_orion:'Орион', place_orion_desc:'Пояс Ориона висит в ночном небе', place_nebula:'Море туманностей', place_nebula_desc:'Разноцветный газ и звёздная пыль', place_moon:'Лунные владения', place_moon_desc:'Серебряные приливы и слабое сияние', place_ancient:'Древние владения', place_ancient_desc:'Здесь спят самые старые звёзды', item_star:'Сияющая звезда', item_belt:'Пояс Ориона', item_nebulaShard:'Осколок туманности', item_starDust:'Звёздная пыль', item_moonFlower:'Лунный цветок', item_tidePearl:'Жемчужина прилива', item_etherCrystal:'Кристалл эфира', item_astralEgg:'Звёздное яйцо', cx_bunny:'Туманный кролик', cx_jelly:'Светящаяся медуза', cx_turtle:'Звёздная черепашка', cx_fox:'Лисичка-полумесяц', cx_orion:'Орион', cx_nebula:'Море туманностей', cx_moon:'Лунные владения', cx_ancient:'Древние владения', cx_tiniber:'Тинибер', cx_coin:'Звёздная монета', cx_song:'Песня Тинибера', cxLocked:'Закрыто', cxMet:'Встречено', deco_d1:'Лампочка-звёздочка', deco_d2:'Украшение-туманность', deco_d3:'Лунный колокольчик', deco_d4:'Модель планеты', exTalk1:'Кажется, я слышу запах Ориона — это металлический сахар?', exTalk2:'Звёзды тайком смотрят на меня. Не говори, что я заметил.', exTalk3:'Если пройти ещё чуть дальше, ты меня перестанешь видеть?', exTalk4:'Туманности — это правда звёздная вата. Я куснул, честно.', exTalk5:'Лунный свет — как лёгкие объятия.', exTalk6:'Я слышал, в Древних владениях кто-то поёт — фальшивее тебя.', exFoundTpl:'В {p} найдено <b>{n}</b>! Коллекция +1, награда {r} монет', exFoundAgainTpl:'Снова найдено {n} (уже в коллекции), получено {r} монет', exCoinTpl:'В {p} найден мешочек межзвёздной мелочи, получено <b>{g} монет</b>', exAnimalTpl:'В {p} встречено таинственное <b>{a}</b>! Оно подарило 8 монет и 1 алмаз', exTalkTpl:'Тинибер говорит: «{t}»', exCodexTpl:'📖 Энциклопедия: {n}', exUnlockedTpl:'🗺 Открыто новое место: {n}', exUnlockSay:'Открыто новое место: {n}!', exDecoUnlockedTpl:'✨ Открыт декор: {n}', exSep:', ', exNeedTpl:'Открыть за {n} путешествий', exNeedPrevTpl:'(сначала открой {n})', exNotYetTpl:'Ещё чуть-чуть — продолжай путешествовать, и откроется {n}', exEggFirst:'Сначала вылупи яйцо, потом пойдём вместе', exQuotaMsg:'Лимит путешествий на этот период исчерпан (5 за 5 часов), восстановление через {h} ч {n} мин', exDecoNote:'Открытый декор появится справа вверху на сцене дракона.', exNoLog:'Записей ещё нет — отправляйся в путь!', exFoundInTpl:'Найдено в {p}', devAllItemsDone:'Получены все предметы: все фрукты ×5, Клык Канельбикена ×1', devAllAchDone:'Все достижения открыты', verityGone:'Verity уже появлялся один раз и больше не появится.', verityHint:'Verity появился! Нажми на slap и перетащи его на Verity!', itemRemove:'Снять', itemUnequipped:'Снято: {n}',
    unlimited:'∞ Без ограничений', devShow:'Показать: ', devOn:'Вкл', devOff:'Выкл', devAdult:'Взрослый', devBaby:'Детёныш',
  },
  'es':{
    title:'Cría a tu dragón', exGoText:'🚀 Explorar',
    theme:'Tema', themeClassic:'Oscuro clásico', themeAero:'Frutiger Aero',
    name:'Dragón Tiniber', settings:'Configuración', help:'Ayuda', music:'Música', sfx:'Sonido',
    exportSave:'Exportar partida', importSave:'Importar partida', dlJson:'Descargar archivo JSON', importJson:'Importar desde archivo JSON',
    copy:'Copiar', paste:'Pegar', confirm:'Aceptar', radio:'Radio', stopPlay:'⏹ Detener', playingNow:'Reproduciendo',
    credit:'Los derechos de la música pertenecen a sus autores originales; solo para uso personal, sin fines comerciales.',
    chatLog:'Historial de chat', language:'Idioma', follow:'Seguir navegador', ach:'Logros', unlocked:'(bloqueado)',
    aff:'Cariño', hun:'Saciedad', pet:'Acariciar', feed:'Alimentar', chat:'Chatear', sayTwo:'Di algo',
    hatchFirst:'Eclosiona primero', lvSuffix:'para recuperar', hintEgg:'Toca el huevo para eclosionarlo', hintDragon:'Toca al dragón para acariciarlo',
    inputPh:'Dile algo a Tiniber…', send:'Enviar', close:'✕', levelBaby:'Cría', levelAdult:'Adulto', level:'Nivel',
    chatPlaceholder:'Texto de partida', exportPh:'Esta es tu partida. Cópiala y guárdala.',
    importPh:'Pega aquí el texto de la partida y pulsa Aceptar', copied:'Copiado', pasteFail:'No se pudo pegar. Mantén pulsado el cuadro',
    pasteManual:'Mantén pulsado el cuadro para pegar', imported:'Partida importada.', badFormat:'Formato de partida incorrecto.',
    dlOk:'Archivo de partida descargado', importOk:'Archivo de partida cargado', importFail:'Ese archivo no es una partida válida.',
    noImage:'🖼 Falta imagen: ', noImageSub:'Ponla en la misma carpeta que esta página', reloadImg:'Recargar imagen',
    chip:'Di algo',
    oc:'Enviar OC', ocMails:'Correos', ocMain:'Correo principal', ocBackup:'Correo de respaldo',
    ocRules:'Reglas de envío\nSolo se aceptan obras originales dibujadas a mano. No se aceptan obras generadas por IA, calcos o ediciones, diseños robados ni plagiadas.\nDebes aportar tu propio diseño de personaje y sus diálogos; todo debe estar traducido.',
    ocCopyHint:'Toca un correo para copiarlo', copyFail:'No se pudo copiar. Mantén pulsado el correo',
    shell:'…La cáscara se agrieta.', eyes:'Abre los ojos y te mira.', ignore:'Aparta la cara, no te hace caso.', pat:'Se frota contra tu mano.', gem10:' ¡Soltó 10 💎!', gem1:' Soltó un 💎', adultUp:'La nebulosa llena sus alas… ha crecido.'
    , shop:'Tienda', bag:'Mochila', explore:'Exploración estelar', codex:'Enciclopedia', exploreBtn:'🔭 Exploración', codexBtn:'📖 Enciclopedia', shopTip:'Toca una tarjeta de fruta para ver la cantidad y «Comprar».', bagTip:'Toca una tarjeta de fruta y luego «Alimentar» para que el dragón coma una.', exTip:'Los lugares nuevos deben desbloquearse primero. Al explorar puede aparecer una estrella, un fragmento de nebulosa, una criatura misteriosa o una frase especial de Tiniber. Tu colección y enciclopedia están en «Enciclopedia» abajo.', cxTip:'Las entradas bloqueadas se muestran como siluetas; encuentra cosas nuevas o coleccionables durante una expedición para iluminarlas.', cxThings:'🧭 Cosas nuevas', cxItems:'💠 Coleccionables', goExplore:'🚀 Explorar', tabDeco:'✨ Adornos', tabLog:'📜 Registro', walletCoin:'Monedas', walletGem:'Diamantes', walletCount:'Viajes', walletUnit:' ', exPlaces:'Lugares', exCollect:'Colección', exDeco:'Adornos', exQuota:'Exploraciones restantes este periodo', exHours:'se renueva en {h} h {m} min', exLimitOff:'Límite de exploración: desactivado en modo desarrollador (ilimitado)', exExhausted:'Sin intentos ({h} h para renovar)', buy:'Comprar', notEnough:'Sin monedas', 
    fruit_apple:'Manzana', fruit_orange:'Naranja', fruit_banana:'Plátano', item_name_fang:'Colmillo de Kanelbiken', item_desc_fang:'Un monstruo acuático de aguas insondables. Cuando la biblioteca lo registró de nuevo, solo quedó miedo.', itemActive:'Activo', itemTiming:'Activo', itemUse:'Usar', itemStatus:'Activo · próxima -1 hambre en {t}', itemNeedHatch:'Eclosiona primero y luego toma: {n}', itemAlready:'{n} ya está activo — temporizador reiniciado', itemUsed:'Tomaste {n}: monedas por acariciar +50%, probabilidad de diamantes ×2, -1 hambre cada 5 min', fangBonus:' (colmillo +50%)', feedMsg:'Come feliz. +{n} {h}', needHatch:'Eclosiona el huevo antes de dar fruta', notEnoughBuy:'No hay monedas suficientes para {n} × {f}', buyMsg:'Compraste {f} ×{n}, guardado en la mochila', eatMsg:'Comió {f} ×{n}, come feliz. +{h} {hu} +{a} {af}', bagEmpty:'La mochila está vacía\nVe a la tienda y compra fruta para el dragón~', place_orion:'Orión', place_orion_desc:'El cinturón de Orión cuelga en el cielo nocturno', place_nebula:'Mar de Nebulosas', place_nebula_desc:'Gases de colores y polvo estelar', place_moon:'Reino Lunar', place_moon_desc:'Mareas plateadas y un brillo tenue', place_ancient:'Reino Antiguo', place_ancient_desc:'Las estrellas más viejas duermen aquí', item_star:'Estrella Brillante', item_belt:'Cinturón de Orión', item_nebulaShard:'Fragmento de Nebulosa', item_starDust:'Polvo Estelar', item_moonFlower:'Flor Lunar', item_tidePearl:'Perla de Marea', item_etherCrystal:'Cristal de Éter', item_astralEgg:'Huevo Astral', cx_bunny:'Conejo Nebuloso', cx_jelly:'Medusa Luminosa', cx_turtle:'Tortuguita Estelar', cx_fox:'Zorro Creciente', cx_orion:'Orión', cx_nebula:'Mar de Nebulosas', cx_moon:'Reino Lunar', cx_ancient:'Reino Antiguo', cx_tiniber:'Tiniber', cx_coin:'Moneda Estelar', cx_song:'Canción de Tiniber', cxLocked:'Bloqueado', cxMet:'Encontrado', deco_d1:'Lamparita Estelar', deco_d2:'Adorno de Nebulosa', deco_d3:'Campanilla Lunar', deco_d4:'Modelo de Planeta', exTalk1:'Creo que huelo a Orión… ¿es caramelo de metal?', exTalk2:'Las estrellas me miran a escondidas. No les digas que las vi.', exTalk3:'Si vamos un poco más lejos, ¿dejarás de verme?', exTalk4:'Las nebulosas son algodón de azúcar del universo. De verdad, le di un mordisco.', exTalk5:'La luz de la luna se siente como un abrazo suave.', exTalk6:'Oí a alguien cantar en el Reino Antiguo… peor que tú.', exFoundTpl:'¡Encontraste <b>{n}</b> en {p}! Colección +1, recompensa {r} monedas', exFoundAgainTpl:'Encontraste {n} otra vez (ya en la colección), ganaste {r} monedas', exCoinTpl:'Encontraste una bolsa de cambio interestelar en {p}, ganaste <b>{g} monedas</b>', exAnimalTpl:'¡Conociste a un misterioso <b>{a}</b> en {p}! Te dio 8 monedas y 1 diamante', exTalkTpl:'Tiniber dice: «{t}»', exCodexTpl:'📖 Enciclopedia: {n}', exUnlockedTpl:'🗺 Nuevo lugar desbloqueado: {n}', exUnlockSay:'¡Nuevo lugar desbloqueado: {n}!', exDecoUnlockedTpl:'✨ Adorno desbloqueado: {n}', exSep:', ', exNeedTpl:'Explora {n} veces para desbloquear', exNeedPrevTpl:'(desbloquea {n} primero)', exNotYetTpl:'Casi — sigue explorando para llegar a {n}', exEggFirst:'Eclosiona el huevo primero y luego exploramos juntos', exQuotaMsg:'Sin exploraciones por ahora (5 cada 5 horas), vuelve en {h} h {n} min', exDecoNote:'Los adornos desbloqueados aparecen arriba a la derecha en el escenario.', exNoLog:'Aún no hay registro — ¡sal a explorar!', exFoundInTpl:'Encontrado en {p}', devAllItemsDone:'Obtuviste todos los objetos: todas las frutas ×5, Colmillo de Kanelbiken ×1', devAllAchDone:'Todos los logros desbloqueados', verityGone:'Verity ya apareció una vez y no volverá a aparecer.', verityHint:'¡Verity apareció! Toca el slap y arrástralo sobre Verity.', itemRemove:'Quitar', itemUnequipped:'Quitaste: {n}',
    unlimited:'∞ Ilimitado', devShow:'Mostrar: ', devOn:'Sí', devOff:'No', devAdult:'Adulto', devBaby:'Bebé',
  }
};


var LANG='zh-CN';
function normLang(tag){
  tag=String(tag||'').toLowerCase().replace('_','-');
  if(tag.indexOf('zh-tw')===0||tag.indexOf('zh-hk')===0||tag.indexOf('zh-mo')===0) return 'zh-TW';
  if(tag.indexOf('zh')===0) return 'zh-CN';
  var p=tag.split('-')[0];
  return LANGS.indexOf(p)>=0 ? p : 'zh-CN';
}
function browserLang(){ return normLang(navigator.language || (navigator.languages && navigator.languages[0]) || 'zh-CN'); }
function savedLang(){ try{ return localStorage.getItem(LANG_KEY) || 'auto'; }catch(e){ return 'auto'; } }
function resolveLang(v){ return (!v || v==='auto') ? browserLang() : v; }
function T(k){ return (UI[LANG] && UI[LANG][k]) || (UI['zh-CN'][k]) || k; }
/* 通用翻译：找不到英文键时回简体中文（用于商店/探索/图鉴等内容） */
function TT(k){ return T(k); }
function isAdultStage(){ return S.stage!=='egg' && S.lv>=4; }
function isDevBuild(){ return document.documentElement.getAttribute('data-build')==='dev'; }
function maxHunger(){ return isAdultStage()?200:100; }
function feedCost(){ return isAdultStage()?100:CFG.feedCost; }
function dragonName(){ return T('name'); }

/* ================= 成就 ================= */
var ACH = [
  {id:'itemFang', name:'《深水之牙》', desc:'你从深渊里带回了它。', raw:'带上坎尔比肯之牙 · 奖励 100 金币'},
  {id:'first',  name:'《初次游玩》', desc:'欢迎来培养龙！', raw:'第一次游玩'},
  {id:'g1',     name:'《首次摸的一颗钻石》', desc:'你运气很好，抚摸一个龙，就获得了一颗钻石。', raw:'抚摸龙得到一颗钻石 · 奖励 75 金币'},
  {id:'luck3',  name:'《出类拔萃的运气》', desc:'你的运气令人大开眼界！麟麟七不羡慕你的运气，也是屈才了。', raw:'连续三次抚摸获 1 颗钻石 · 奖励 50 钻石'},
  {id:'o3',     name:'《究极欧皇出世！》', desc:'什么？！三次连续抚摸获得 10 颗钻石？bro 不去刮彩票可惜了。', raw:'连续三次抚摸获得 10 颗钻石 · 奖励 500 钻石'},
  {id:'meme',   name:'《爱在网上冲浪的老乐子》', desc:'你企图玩个老梗，结果它接住了。', raw:'聊天框输入一个老梗 · 奖励 5 钻石 20 金币'},
  {id:'emo',    name:'《古希腊掌管伤感的神》', desc:'嘉豪，你跟它说了什么伤感文案啊？', raw:'聊天框输入一个现代伤感网文 · 奖励 10 钻石 100 金币'},
  {id:'dialect',name:'《方言大神》', desc:'老屌，要不尝试一下英搁力史？', raw:'用方言跟它聊天 · 奖励 10 钻石'},
  {id:'rich10w', name:'《攒到10万金币来证明妈妈错了》', desc:'如果你有这个，我猜你大概已经肝硬化了。', raw:'获得 10 万金币 · 奖励 750 钻石'},
  {id:'rich1m',  name:'《坐拥100万金币的富豪》', desc:'我去，这么有钱？赶紧去买桶泡面，且加肠加蛋。', raw:'获得 100 万金币 · 奖励 1500 钻石'},
  {id:'rich10m', name:'《根本没有这样子的钱！》', desc:'你只是怕了。', raw:'拥有 1000 万金币 · 奖励 114514 金币 1145 钻石'},
  {id:'rich100m',name:'《啊啊啊！1亿金币！！！》', desc:'南山校长看到你，自愧不如！', raw:'拥有 1 亿金币 · 奖励 5000000 金币 5000 钻石'},
  {id:'play1h',  name:'《你如同上瘾般玩这款游戏！》', desc:'明明是由星云和星辰碎片组合的怪物，可在我眼里它是头龙。', raw:'游玩 1 小时 · 奖励 500 金币'},
  {id:'play10h', name:'《你住在游戏里了》', desc:'bro 我的生活就像驯龙师。', raw:'游玩 10 小时 · 奖励 2500 金币 150 钻石'},
  /* 探索相关成就 */
  {id:'explore1',  name:'《第一脚踩进星空》', desc:'因为我家里隐藏了太多菜鸟了，所以我才会跑到这里来。', raw:'探索 1 次 · 奖励 50 金币'},
  {id:'explore10', name:'《星空的常客》', desc:'既然你去了这么多次，里面的肯定会认得你的吧。', raw:'探索 10 次 · 奖励 300 金币 5 钻石'},
  {id:'explore50', name:'《星空街溜子》', desc:'此人已确诊旅游癌晚期。', raw:'探索 50 次 · 奖励 1200 金币 20 钻石'},
  {id:'collect5',  name:'《自动捡破烂机》', desc:'来都来了，不妨捡个破烂。', raw:'图鉴收藏 5 件 · 奖励 200 金币 3 钻石'},
  {id:'collect10', name:'《星空博物学家》', desc:'震惊？！人类首次记录打破了所有人类认知！', raw:'图鉴收藏 10 件 · 奖励 600 金币 10 钻石'},
  {id:'collectAll',name:'《排行榜前三旅游博主》', desc:'礼貌投稿:去死亡谷。', raw:'图鉴全部集齐 · 奖励 5000 金币 100 钻石'},
  {id:'exploreDeco',name:'《星空装饰师》', desc:'师傅，你是干什么工作的？', raw:'解锁全部装饰 · 奖励 500 金币 10 钻石'}
];

/* ================= 存档 ================= */
var KEY='tiniber_v5';
var THEME_KEY='tiniber_theme';
/* 外观只存放在浏览器设置中，与龙存档、语言各自独立。 */
function savedTheme(){
  try{ return localStorage.getItem(THEME_KEY)==='aero' ? 'aero' : 'classic'; }catch(e){ return 'classic'; }
}
function applyTheme(name){
  var theme=name==='aero' ? 'aero' : 'classic';
  document.documentElement.setAttribute('data-theme',theme);
  document.body.classList.toggle('theme-aero',theme==='aero');
  document.querySelectorAll('[data-theme-choice]').forEach(function(b){
    b.setAttribute('aria-pressed',b.getAttribute('data-theme-choice')===theme ? 'true' : 'false');
  });
  return theme;
}
function setTheme(name){
  var theme=applyTheme(name);
  try{ localStorage.setItem(THEME_KEY,theme); }catch(e){}
  return theme;
}
function defaultState(){
  return { stage:'egg', lv:1, aff:0, coin:0, gem:0,
    hunger:CFG.hungerStart, hungerAt:Date.now(), overeat:false,
    petCount:0, petResetAt:0, ach:{}, comboGems:[], devPetLimit:false, devG1:null, devG10:null,
    devExpLimit:false, expCount:0, expResetAt:0,
    playMs:0, playAt:Date.now(), coinTotal:0, eggStartAt:Date.now(),
    bag:{}, bagNew:0,
    /* 背包道具：items 拥有的道具数量，itemFx 道具效果状态（当前激活的 + 每 5 分钟的饱食度计时） */
    items:{}, itemFx:{ active:null, nextAt:0 },
    /* 探索：places 已解锁地点、decos 已获得装饰、log 最近探索记录 */
    explore:{ count:0, places:['orion'], found:{}, decos:{}, log:[], codex:{}, codexNew:0 } };
}
var S = defaultState();
CFG.fangAlt=false;
/* 这里只改外观，不要删除旧存档中的任何键。 */
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function load(){
  try{ var r=localStorage.getItem(KEY); if(r){ var o=JSON.parse(r); for(var k in o) S[k]=o[k]; } }catch(e){}
  S.stage=(S.stage==='baby' || S.stage==='adult') ? S.stage : 'egg';
  S.lv=Math.max(1,Math.min(CFG.maxLv,parseInt(S.lv,10)||1));
  S.bag=(S.bag && typeof S.bag==='object' && !Array.isArray(S.bag)) ? S.bag : {};
  S.items=(S.items && typeof S.items==='object' && !Array.isArray(S.items)) ? S.items : {};
  S.ach=(S.ach && typeof S.ach==='object') ? S.ach : {};
  ['coin','gem','aff','hunger'].forEach(function(k){ S[k]=Math.max(0,Math.round(+S[k]||0)); });
  S.coinTotal=Math.max(0,+S.coinTotal||0);
  if(typeof S.petResetAt!=='number') S.petResetAt=0;
  if(!S.comboGems || !Array.isArray(S.comboGems)) S.comboGems=[];
  var dev=document.documentElement.getAttribute('data-build')==='dev';
  if(!dev){
    /* 玩家版没有开发者模式：旧存档、导入文件和当前页面都不能绕过限制。 */
    S.devPetLimit=false; S.devExpLimit=true; S.devG1=null; S.devG10=null;
  }
}

/* ================= 音频 ================= */
function mk(src, loop, vol){
  var a=new Audio(src); a.loop=!!loop; a.volume=vol===undefined?0.5:vol; return a;
}
var bgm=mk(CFG.bgm,true,.4), setM=mk(CFG.settingsMusic,true,.4),
    rad=mk(CFG.radio[0],true,.45), sfx=mk(CFG.sfx,false,.55),
    vSfx=mk(CFG.verity.sfx,false,.6), flySfx=mk(CFG.verity.fly,false,.6),
    hitSfx=mk(CFG.verity.impact,false,.6), rainSfx=mk(CFG.rain,false,.55),
    alertSfx=mk(CFG.alertSfx,false,.6), meowSfx=mk(CFG.catMeow,false,.6),
    eatSfx=mk(CFG.eatSfx,false,.75), eggCrackSfx=mk(CFG.eggCrackSfx,false,.7);

var musicOn=true, sfxOn=true, playing=null, radioIdx=0;

function stopAll(){ [bgm,setM,rad,rainSfx].forEach(function(a){ try{a.pause();}catch(e){} }); }
function play(name){
  stopAll();
  if(!musicOn){ playing=null; return; }
  var a = name==='bgm'?bgm : name==='settings'?setM : rad;
  try{ a.currentTime=0; a.play().catch(function(){}); }catch(e){}
  playing=name;
}
function blip(a){
  if(!sfxOn || !a) return;
  try{ a.currentTime=0; a.play().catch(function(){}); }catch(e){}
}
function click(){ blip(sfx); }

var unlocked=false;
document.body.addEventListener('click', function(){
  if(unlocked) return; unlocked=true;
  if(playing===null && musicOn) play('bgm');
});

/* ================= 工具 ================= */
function $(id){ return document.getElementById(id); }
function say(t, opts){
  opts=opts||{};
  var box=$('bubs');
  if(opts.chat){
    /* 对话气泡：越大越宽，可滚动，5 秒后淡出消失（聊天记录仍会保留） */
    var b=document.createElement('div'); b.className='bub big';
    b.innerHTML='<div class="who"></div><div class="tx"></div>';
    b.querySelector('.who').textContent=dragonName();
    b.querySelector('.tx').innerHTML=htmlIcon(t);
    box.appendChild(b);
    b.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    b.addEventListener('mousedown', function(e){ e.stopPropagation(); });
    var maxH=Math.round(window.innerHeight*0.38);
    b.style.maxHeight=maxH+'px';
    b.scrollTop=b.scrollHeight;
    setTimeout(function(){ b.remove(); }, 5000);
    pushLog('dragon', t);
    return;
  }
  var el=document.createElement('div'); el.className='bub'; if(t.indexOf('<img')>=0){ el.innerHTML=htmlIcon(t.replace(/<img[^>]*>/g,'')); } else { el.innerHTML=htmlIcon(t); }
  box.appendChild(el);
  setTimeout(function(){ el.remove(); }, 2400);
}

/* 聊天记录 */
function pushLog(who, text){
  S.chatLog=S.chatLog||[];
  S.chatLog.push({w:who, t:String(text), ts:Date.now()});
  if(S.chatLog.length>200) S.chatLog=S.chatLog.slice(-200);
  save();
}
function renderLog(){
  var box=$('logList'); if(!box) return;
  var arr=S.chatLog||[];
  if(!arr.length){ box.innerHTML='<div class="logline note"><span class="lt">—</span></div>'; return; }
  var h='';
  arr.forEach(function(m){
    var cls = m.w==='me'?'me' : (m.w==='note'?'note':'dragon');
    var who = m.w==='me'?'Me' : (m.w==='note'?'' : dragonName());
    h+='<div class="logline '+cls+'"><span class="lw">'+(who?who:'')+'</span><span class="lt"></span></div>';
  });
  box.innerHTML=h;
  var lines=box.querySelectorAll('.logline');
  arr.forEach(function(m,i){ if(lines[i]) lines[i].querySelector('.lt').innerHTML=htmlIcon(m.t); });
  box.scrollTop=box.scrollHeight;
}

/* ================= 渲染 ================= */
var dragon=$('dragon'), verityEl=$('verity'), slapEl=$('slap');

function tickTime(){
  var now=Date.now();
  // 饥饿
  var miss=Math.floor((now-S.hungerAt)/CFG.hungerRate);
  if(miss>0){ S.hunger=Math.max(0,S.hunger-miss); S.hungerAt+=miss*CFG.hungerRate; }
  // 道具效果：每 5 分钟（在线计时）掉 1 点饱食度，归零后不再变负
  if(typeof tickItemFx==='function') tickItemFx();
  // 在线时长
  if(!document.hidden){
    S.playMs += now - S.playAt;
  }
  S.playAt = now;
  // 在线成就
  var h = S.playMs/3600000;
  if(h>=1)  tryUnlock('play1h');
  if(h>=10) tryUnlock('play10h');
}

/* ================= 蛋晃动 =================
   每 ~5 秒晃一次，持续 1.5s；只在 S.stage==='egg' 时动作；孵化后立即停。 */
var wobbleTimer=null, wobbleTick=0;
function scheduleWobble(){
  clearTimeout(wobbleTimer);
  wobbleTimer=setTimeout(function(){
    wobbleTick++;
    doWobble(wobbleTick % 3 === 0);   /* 每 15 秒（第 3 次）来一次大晃 */
    scheduleWobble();
  }, 5000);
}
function doWobble(big){
  if(S.stage!=='egg') return;
  var cls = big ? 'wobble-big' : 'wobble';
  dragon.classList.remove('wobble','wobble-big');
  dragon.classList.add(cls);
  setTimeout(function(){
    dragon.classList.remove('wobble','wobble-big');
  }, 1500);
}
function stopWobble(){
  clearTimeout(wobbleTimer);
  wobbleTick=0;
  dragon.classList.remove('wobble','wobble-big');
  dragon.style.transform='';
}

/* ================= 眨眼 ================= */
var blinkTimer=null, blinkOn=false, blinkOffTimer=null;
function blinkStage(){ return (S.stage==='egg' ? null : (S.lv>=4 ? 'adult' : 'baby')); }
function scheduleBlink(){
  clearTimeout(blinkTimer);
  var delay=3000 + Math.random()*2000; /* 3~5 秒随机 */
  blinkTimer=setTimeout(function(){
    doBlink();
    scheduleBlink();
  }, delay);
}
function doBlink(){
  var st2=blinkStage();
  if(!st2 || !CFG.blink || !CFG.blink[st2]) { return; }
  /* 只在当前显示的是主体图（非眨眼图）时切换，避免连拍 */
  if(blinkOn) return;
  /* 只在停着的时候眨眼：走动/拖动/回家途中不眨 */
  if(!isDragonIdle()) return;
  blinkOn=true;
  dragon.dataset.src='__blink__';
  dragon.src = CFG.blink[st2];
  clearTimeout(blinkOffTimer);
  blinkOffTimer=setTimeout(function(){
    blinkOn=false;
    dragon.dataset.src='';
    dragon.src = CFG.file[st2];
  }, 160);
}

function render(){
  tickTime();
  var st = S.stage==='egg' ? 'egg' : (S.lv>=4?'adult':'baby');
  var want = (st==='egg' && crackShown>0) ? eggImgFor(crackShown) : CFG.file[st];
  dragon.classList.remove('egg','baby','adult');
  dragon.classList.add(st);
  if(!blinkOn && dragon.dataset.src!==want){
    dragon.dataset.src=want;
    dragon.onerror=function(){
      dragon.onerror=null;
      var ph=document.querySelector('.ph');
      if(!ph){ ph=document.createElement('div'); ph.className='ph';
        document.getElementById('stage').appendChild(ph); }
      ph.innerHTML='<img class="ph-img" src="'+CFG.missingImg640+'" alt="">'+
        '<div>'+T('noImage')+want+'</div><div style="font-size:11.5px;color:#6e69a0">'+T('noImageSub')+'</div>'+
        '<button class="btn sm" style="margin-top:8px" onclick="retryImg()">'+T('reloadImg')+'</button>';
    };
    dragon.style.display='';
    var old=document.querySelector('.ph'); if(old) old.remove();
    dragon.src=want;
  }

  $('coin').innerHTML=iconMarkup('coin-ring')+' '+S.coin;
  $('gem').innerHTML=iconMarkup('gem')+' '+S.gem;
  $('lvl').textContent='Lv.'+S.lv+' '+(S.lv>=4?T('levelAdult'):T('levelBaby'));
  if($('hudLevel'))$('hudLevel').textContent=$('lvl').textContent;
  ['coin','gem'].forEach(function(k){if($('hud'+k[0].toUpperCase()+k.slice(1)))$('hud'+k[0].toUpperCase()+k.slice(1)).textContent=S[k];});
  $('namebar').textContent=dragonName()+' · '+T('name');

  var need=CFG.need(Math.min(S.lv+1,CFG.maxLv));
  var cur=Math.min(S.aff,need);
  $('affTxt').textContent=cur+'/'+need;
  $('affBar').style.width=(cur/need*100)+'%';
  var hunMax=maxHunger();
  if(S.hunger>hunMax) S.hunger=hunMax;
  $('hunTxt').textContent=S.hunger+'/'+hunMax;
  $('hunBar').style.width=(S.hunger/hunMax*100)+'%';

  var now=Date.now();
  if(typeof S.petResetAt!=='number' || !S.petResetAt){
    S.petResetAt=now+CFG.petCooldown;
    if(S.petCount>0) S.petCount=0;
  }
  if(now>=S.petResetAt){ S.petCount=0; S.petResetAt=now+CFG.petCooldown; }
  var left=CFG.petMax-S.petCount, bp=$('btnPet');
  if(S.stage==='egg'){ bp.disabled=true; $('petInfo').textContent=T('hatchFirst'); }
  else if(isDevBuild() && !S.devPetLimit){ bp.disabled=false; $('petInfo').textContent='∞'; }
  else{
    bp.disabled=left<=0;
    if(left>0) $('petInfo').textContent=left+'/'+CFG.petMax;
    else{
      var ms=S.petResetAt-now, mm=Math.floor(ms/60000), ss=Math.floor(ms%60000/1000);
      $('petInfo').textContent=mm+':'+('0'+ss).slice(-2)+' '+T('lvSuffix');
    }
  }
  var fcost=feedCost();
  var needBagFeed=!isDevBuild();
  $('btnFeed').disabled=(S.stage==='egg'||S.coin<fcost||S.hunger>=hunMax);
  $('btnChat').disabled=(S.stage==='egg');
  $('affLabel').textContent=T('aff'); $('hunLabel').textContent=T('hun');
  var actionRow=$('btnPet').parentNode;
  if(actionRow && actionRow.classList && actionRow.classList.contains('actions')){
    $('feedCost').innerHTML='<span class="price-text">'+fcost+'</span><img class="curico sm" src="'+CFG.coinIcon+'" alt="">';
    $('btnPet').childNodes[0].textContent=T('pet');
    $('btnFeed').childNodes[0].textContent=T('feed');
    $('btnChat').childNodes[0].textContent=T('chat');
    $('btnPet').setAttribute('aria-label',T('pet')+' · '+$('petInfo').textContent);
    $('btnFeed').setAttribute('aria-label',T('feed')+' · '+fcost+' '+T('walletCoin'));
    $('btnChat').setAttribute('aria-label',T('chat')+' · '+T('sayTwo'));
  }else{
    $('feedCost').innerHTML=fcost+'<img class="curico sm" src="'+CFG.coinIcon+'" alt="">';
    $('btnPet').childNodes[0].textContent=T('pet');
    $('btnFeed').childNodes[0].textContent=T('feed');
    $('btnChat').childNodes[0].textContent=T('chat');
  }
  $('chatSmall').textContent=T('sayTwo');
  $('chatLogBtn').title=T('chatLog');
  $('chatLogBtn').setAttribute('aria-label',T('chatLog'));
  $('hint').textContent = S.stage==='egg'?T('hintEgg'):T('hintDragon');
  $('btnSet').textContent=T('settings');
  $('btnAch').textContent=T('ach');
  if($('btnRadio').querySelector('.radio-label'))$('btnRadio').querySelector('.radio-label').textContent=T('radio');
  else $('btnRadio').textContent=T('radio');
  if($('btnRadioIcon'))$('btnRadioIcon').setAttribute('aria-label',T('radio'));
  /* 探索/图鉴/商店/背包图标按钮 + 弹窗标题按语言刷新 */
  if($('btnExplore')) $('btnExplore').innerHTML=iconMarkup('explore')+' '+T('explore').replace(/^[🔭\s]+/,'');
  if($('btnExploreBookTxt')) $('btnExploreBookTxt').innerHTML=iconMarkup('codex')+' '+T('codex').replace(/^[📖\s]+/,'');
  if($('shopTitle')) $('shopTitle').innerHTML=iconMarkup('shop')+' '+T('shop');
  if($('bagTitle')) $('bagTitle').innerHTML=iconMarkup('bag')+' '+T('bag');
  if($('exTitle')) $('exTitle').innerHTML=iconMarkup('explore')+' '+T('explore').replace(/^[🔭\s]+/,'');
  if($('cxTitle')) $('cxTitle').innerHTML=iconMarkup('codex')+' '+T('codex').replace(/^[📖\s]+/,'');
  if($('shopBtn')){ $('shopBtn').title=T('shop'); $('shopBtn').setAttribute('aria-label',T('shop')); }
  if($('bagBtn')){ $('bagBtn').title=T('bag'); $('bagBtn').setAttribute('aria-label',T('bag')); }
  if($('shopNote')) $('shopNote').textContent=T('shopTip');
  if($('bagNote')) $('bagNote').textContent=T('bagTip');
  if($('exHint')) $('exHint').textContent=T('exTip');
  if($('cxHint')) $('cxHint').textContent=T('cxTip');
  if($('tabDeco')) textIconIdentity($('tabDeco'),'sparkle',T('tabDeco').replace(/^[✨\s]+/,''));
  if($('tabLog')) textIconIdentity($('tabLog'),'log',T('tabLog').replace(/^[📜\s]+/,''));
  if($('cxTabThings')) textIconIdentity($('cxTabThings'),'compass',T('cxThings').replace(/^[🧭\s]+/,''));
  if($('cxTabItems')) textIconIdentity($('cxTabItems'),'gem',T('cxItems').replace(/^[💠\s]+/,''));
  if($('shopCoinLabel')) $('shopCoinLabel').textContent=T('walletCoin');
  if($('shopGemLabel')) $('shopGemLabel').textContent=T('walletGem');
  if($('exCoinLabel')) $('exCoinLabel').textContent=T('walletCoin');
  if($('exGemLabel')) $('exGemLabel').textContent=T('walletGem');
  if($('exCountLabel')) $('exCountLabel').textContent=T('walletCount');
  if($('exCountUnit')) $('exCountUnit').textContent=T('walletUnit');
  if($('exGo')) $('exGo').innerHTML=iconMarkup('rocket')+' '+T('goExplore').replace(/^[🚀\s]+/,'');
  $('chatInput').placeholder=T('inputPh');
  $('sendBtn').textContent=T('send');
  finishShopIcons();
  refreshItemUI();
  checkRichAch();
  if(typeof applyDecorVisual==='function') applyDecorVisual();
  try{ document.title=T('title'); }catch(e){}
  $('saveTxt').placeholder = (typeof saveMode!=='undefined' && saveMode==='import') ? T('importPh') : T('exportPh');
  save();
}

/* 缺图时手动重新加载：带动缓存刷新参数 */
function retryImg(){
  var want=CFG.file[S.stage==='egg'?'egg':(S.lv>=4?'adult':'baby')];
  dragon.dataset.src='__retry__'; dragon.onerror=null;
  var old=document.querySelector('.ph'); if(old) old.remove();
  dragon.style.display='';
  dragon.src=want+'?r='+Date.now();
}

/* ================= 成就 ================= */
function tryUnlock(id){
  if(S.ach && S.ach[id]) return;
  S.ach[id]=true;
  var a=null; for(var i=0;i<ACH.length;i++) if(ACH[i].id===id) a=ACH[i];
  if(a) setTimeout(function(){ say(iconMarkup('medal')+' '+a.name); }, 350);
  blip(alertSfx);
  if(id==='g1') S.coin+=75;
  else if(id==='luck3') S.gem+=50;
  else if(id==='o3') S.gem+=500;
  else if(id==='meme'){ S.gem+=5; S.coin+=20; }
  else if(id==='emo'){ S.gem+=10; S.coin+=100; }
  else if(id==='dialect') S.gem+=10;
  else if(id==='rich10w') S.gem+=750;
  else if(id==='rich1m') S.gem+=1500;
  else if(id==='rich10m'){ S.coin+=114514; S.gem+=1145; }
  else if(id==='rich100m'){ S.coin+=5000000; S.gem+=5000; }
  else if(id==='play1h') S.coin+=500;
  else if(id==='play10h'){ S.coin+=2500; S.gem+=150; }
  else if(id==='explore1') S.coin+=50;
  else if(id==='explore10'){ S.coin+=300; S.gem+=5; }
  else if(id==='explore50'){ S.coin+=1200; S.gem+=20; }
  else if(id==='collect5'){ S.coin+=200; S.gem+=3; }
  else if(id==='collect10'){ S.coin+=600; S.gem+=10; }
  else if(id==='collectAll'){ S.coin+=5000; S.gem+=100; }
  else if(id==='exploreDeco'){ S.coin+=500; S.gem+=10; }
  else if(id==='itemFang') S.coin+=100;
  save();
}
/* 新成就：按“当前拥有”的金币数判定（1000 万 / 1 亿） */
function checkRichAch(){
  if(typeof S==='undefined' || !S) return;
  if((S.coin||0)>=10000000) tryUnlock('rich10m');
  if((S.coin||0)>=100000000) tryUnlock('rich100m');
}
function addCoin(n){
  S.coin=Math.max(0,S.coin+n); S.coinTotal=Math.max(0,(S.coinTotal||0))+Math.max(0,n);
  if(S.coinTotal>=100000) tryUnlock('rich10w');
  if(S.coinTotal>=1000000) tryUnlock('rich1m');
  checkRichAch();
}

/* ================= 动作 ================= */
/* ================= 蛋裂痕 & 自动孵化 =================
   蛋阶段超过 2.3 分钟（138s）后每 30 秒换一张蛋图（egg → egg_crack1..4），最多 4 道；
   到 5 分钟（300s）自动孵化。手动/自动孵化都会停掉定时器并恢复 egg.png。 */
var CRACK_FIRST=138*1000, CRACK_STEP=30*1000, CRACK_MAX=4, AUTO_HATCH=300*1000;
var crackTimer=null, autoHatchTimer=null, crackShown=0;
function eggImgFor(n){
  n=Math.max(0,Math.min(CRACK_MAX,n));
  return n===0 ? CFG.file.egg : ('egg_crack'+n+'.png');
}
function showCrack(n, silent){
  var prev=crackShown;
  crackShown=Math.max(0,Math.min(CRACK_MAX,n));
  if(S.stage!=='egg') return;
  var want=eggImgFor(crackShown);
  if(dragon.dataset.src!==want){
    dragon.dataset.src=want;
    dragon.src=want;
  }
  /* 裂痕变多时播放蛋壳脆裂声（初始化/恢复存档时不响） */
  if(!silent && crackShown>prev && crackShown>0) playEggCrack();
}
/* 蛋壳脆裂声：裂痕出现一次响一次，孵化时再响一次 */
function playEggCrack(){
  blip(eggCrackSfx);
}
function clearCracks(){
  crackShown=0;
  if(S.stage==='egg'){
    var want=CFG.file.egg;
    if(dragon.dataset.src!==want){ dragon.dataset.src=want; dragon.src=want; }
  }
}
function clearEggTimers(){
  if(crackTimer){ clearTimeout(crackTimer); crackTimer=null; }
  if(autoHatchTimer){ clearTimeout(autoHatchTimer); autoHatchTimer=null; }
}
function eggElapsedMs(){
  return Date.now() - (S.eggStartAt||Date.now());
}
function scheduleEggTimers(){
  clearEggTimers();
  if(S.stage!=='egg'){ clearCracks(); return; }
  if(!S.eggStartAt) S.eggStartAt=Date.now();
  var elapsed=eggElapsedMs();
  /* 自动孵化 */
  var hatchIn=Math.max(0, AUTO_HATCH-elapsed);
  autoHatchTimer=setTimeout(function(){
    autoHatchTimer=null;
    if(S.stage==='egg') hatch();
  }, hatchIn);
  /* 裂痕：按 elapsed 计算已经该有几道 */
  var n;
  if(elapsed < CRACK_FIRST) n=0;
  else n=Math.min(CRACK_MAX, 1+Math.floor((elapsed-CRACK_FIRST)/CRACK_STEP));
  if(n>0) showCrack(n, true); else clearCracks();
  if(n<CRACK_MAX){
    var nextAt= (n>0 ? CRACK_FIRST + n*CRACK_STEP : CRACK_FIRST);
    var wait=Math.max(0, nextAt-elapsed);
    crackTimer=setTimeout(function tick(){
      crackTimer=null;
      if(S.stage!=='egg') return;
      showCrack(crackShown+1);
      if(crackShown<CRACK_MAX) crackTimer=setTimeout(tick, CRACK_STEP);
    }, wait);
  }
}

/* ================= 行走 & 跳跃 ================= */
var walkTimer=null, walkAnim=null, walkBusy=false;
var walkX=0, walkY=0;
var walkMoving=false;
var WALK_BOUND={ xr:0.28, yr:0.16 };
function dragonStageRect(){
  var stage=$('stage'), d=dragon;
  if(!stage) return null;
  return { sw:stage.clientWidth, sh:stage.clientHeight };
}
function clampWalkTarget(tx,ty){
  var r=dragonStageRect(); if(!r) return {x:0,y:0};
  var maxX=Math.max(0, r.sw*WALK_BOUND.xr), maxY=Math.max(0, r.sh*WALK_BOUND.yr);
  tx=Math.max(-maxX, Math.min(maxX, tx));
  ty=Math.max(-maxY, Math.min(maxY, ty));
  return {x:tx,y:ty};
}
function applyWalkOffset(x,y){
  walkX=x; walkY=y;
  dragon.style.setProperty('--walkX', x.toFixed(1)+'px');
  dragon.style.setProperty('--walkY', y.toFixed(1)+'px');
}
function setFacing(right){
  /* 翻转只作用于龙本体（#dragon 的 class 和 --flip 变量）；
     占位层 .ph 是 #stage 的兄弟节点，从不加 turn、也不读 --flip，所以不会被翻过去 */
  if(right){
    dragon.classList.add('turn');
    dragon.style.setProperty('--flip','-1');
  } else {
    dragon.classList.remove('turn');
    dragon.style.setProperty('--flip','1');
  }
}
function stopHop(){
  dragon.classList.remove('hop-baby','hop-adult');
}
function startHop(){
  stopHop();
  var cls = (S.lv>=4) ? 'hop-adult' : 'hop-baby';
  dragon.classList.add(cls);
}
function stopWalking(){
  walkMoving=false;
  if(walkAnim){ cancelAnimationFrame(walkAnim); walkAnim=null; }
  /* 拖动期间不要停跳 */
  if(!(hold && hold.dragging)) stopHop();
}
function walkToTarget(tx,ty){
  var r=dragonStageRect(); if(!r) return;
  var fromX=walkX, fromY=walkY;
  var dist=Math.abs(tx-fromX)+Math.abs(ty-fromY);
  var dur=Math.min(2800, Math.max(1400, 1000 + dist*3));
  var t0=(window.performance && performance.now) ? performance.now() : Date.now();
  walkMoving=true;
  startHop();
  function frame(now){
    if(!walkMoving) return;
    var p=Math.min(1, (now-t0)/dur);
    var e=p<0.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
    applyWalkOffset(fromX+(tx-fromX)*e, fromY+(ty-fromY)*e);
    if(p<1){ walkAnim=requestAnimationFrame(frame); }
    else {
      walkAnim=null; walkMoving=false; stopHop();
      applyWalkOffset(tx,ty);
      /* 走完一步停下了：原地晃着（眨眼由眨眼计时器负责），偶尔自言自语一句 */
      idleTalk();
    }
  }
  walkAnim=requestAnimationFrame(frame);
}
function doWalkStep(){
  if(S.stage==='egg') { stopWalking(); return; }
  var r=dragonStageRect(); if(!r) return;
  /* 拖拽中 / 正在回家：不自动乱走，等松手或回到原位后计时器会重新排 */
  if(hold || returnAnim || walkMoving) return;
  var maxX=Math.max(0, r.sw*WALK_BOUND.xr), maxY=Math.max(0, r.sh*WALK_BOUND.yr);
  var tx=(Math.random()*2-1)*maxX;
  var ty=(Math.random()*2-1)*maxY;
  if(Math.abs(tx-walkX)+Math.abs(ty-walkY) < r.sw*0.12){
    tx = -tx || maxX*0.6; ty = -ty || 0;
  }
  var t=clampWalkTarget(tx,ty);
  setFacing(t.x - walkX >= 0);
  walkToTarget(t.x, t.y);
}
/* 停着的时候（没在走、没被拖、没在回家）才有资格眨眼和自言自语；走动/拖动期间不眨眼不乱说话 */
function isDragonIdle(){
  if(S.stage==='egg') return false;
  if(walkMoving || returnAnim) return false;
  if(hold && hold.dragging) return false;
  if(typeof dragon!=='undefined' && dragon.classList &&
     (dragon.classList.contains('hop-baby') || dragon.classList.contains('hop-adult'))) return false;
  return true;
}
/* 偶尔自言自语：停下后有一小半概率冒一句（仍受 selfTalkBusy 限制，有弹窗时不说话） */
function idleTalk(){
  if(typeof trySelfTalkNow!=='function') return;
  if(!isDragonIdle()) return;
  if(selfTalkBusy && selfTalkBusy()) return;
  if(Math.random() < 0.35) trySelfTalkNow();
}
/* 自动走动：每次在 15~30 秒里随机抽一个间隔（不固定），抽完才走一步 */
var WALK_DELAY_MIN=15000, WALK_DELAY_MAX=30000;
function walkDelayMs(){ return WALK_DELAY_MIN + Math.random()*(WALK_DELAY_MAX-WALK_DELAY_MIN); }
function scheduleWalk(){
  clearTimeout(walkTimer);
  if(S.stage==='egg' || document.hidden) return;
  walkTimer=setTimeout(function(){
    walkTimer=null;
    if(document.hidden || S.stage==='egg'){ scheduleWalk(); return; }
    /* 拖拽中 / 正在回家：这一步不走，等状态结束后由 releaseHold / 回家完成 / 心跳重新计时 */
    if(hold || returnAnim || walkMoving){ return; }
    doWalkStep();
    scheduleWalk();
  }, walkDelayMs());
}
function stopWalkAll(){
  clearTimeout(walkTimer); walkTimer=null;
  stopWalking();
}
/* 原位（居中的初始位置）就是走动基准，回到这里即“回到家” */
function backHomeAndForget(){
  if(hold) return;              /* 正在拖：松手后会自己计时回家 */
  clearReturnTimer(); stopReturnAnim();
  stopWalking(); stopSlide();
  applyWalkOffset(0,0); setFacing(false);
}

/* ================= 按住龙拖动行走（手机长按拖动） ================= */
var HOLD_MS=350;            /* 手机需按住这么久才算长按，避免和点击混淆 */
var HOLD_SLOP=8;            /* 按住期间允许的手指抖动（px） */
var SLIDE_SPEED=340;        /* 拖动时龙跟随的速度（px/秒） */
var SLIDE_FOLLOW=0.2;       /* 跟随平滑 */
var RETURN_AFTER=5000;      /* 松手后多久回原位（毫秒） */
var RETURN_DUR_MIN=700, RETURN_DUR_MAX=1600;
var hold=null, slideRaf=null, dragTargetX=0, dragTargetY=0, exact=false;
var returnTimer=null, returnAnim=null, slidePoint=null;
function nowMs(){ return (window.performance && performance.now) ? performance.now() : Date.now(); }
function clearReturnTimer(){ if(returnTimer){ clearTimeout(returnTimer); returnTimer=null; } }
function stopReturnAnim(){ if(returnAnim){ cancelAnimationFrame(returnAnim); returnAnim=null; } exact=false; }
function stopSlide(){
  if(slideRaf){ cancelAnimationFrame(slideRaf); slideRaf=null; }
  slidePoint=null;
  dragon.classList.remove('walking');
}
function stopDrag(){
  if(hold && hold.timer){ clearTimeout(hold.timer); }
  if(hold && hold.dragging){ releaseHold(); return; }
  hold=null;
  stopSlide();
}
function releaseHold(){
  if(!hold) return;
  hold.dragging=false;
  dragon.classList.remove('walking');
  stopHop();
  if(slideRaf){ cancelAnimationFrame(slideRaf); slideRaf=null; }
  /* 让龙滑停在最后的目标点，再开始 5 秒倒计时 */
  if(Math.abs(dragTargetX-walkX)+Math.abs(dragTargetY-walkY)>0.5){
    exact=true; slideFrame.prev=0;
    slideRaf=requestAnimationFrame(slideFrame);
  }
  hold=null;
  /* 拖拽结束：自动走动从这一刻重新在 15~30 秒里抽一个间隔 */
  if(typeof scheduleWalk==='function') scheduleWalk();
  scheduleReturn();
}
/* 拖动中：龙以固定速度追向指尖 */
function slideFrame(now){
  slideRaf=null;
  if(!slidePoint || !isFinite(dragTargetX) || !isFinite(dragTargetY)){ return; }
  if(exact ? (hold && hold.dragging) : (!hold || !hold.dragging)){ stopSlide(); return; }
  var dt=Math.min(50, Math.max(0, now-(slideFrame.prev||now)));
  slideFrame.prev=now;
  if(!isFinite(walkX) || !isFinite(walkY)) applyWalkOffset(0,0);
  var dx=dragTargetX-walkX, dy=dragTargetY-walkY;
  var maxStep=SLIDE_SPEED*dt/1000;
  /* exact：松手后要停在原地；否则就是追向指尖 */
  if(exact){
    if(dx*dx+dy*dy<=4){ applyWalkOffset(dragTargetX, dragTargetY); slideRaf=null; exact=false; return; }
    var ex=dx, ey=dy, el=Math.hypot(dx,dy), ek=Math.min(1, SLIDE_FOLLOW*dt/16.7);
    if(el>maxStep){ ek=maxStep/el; }
    applyWalkOffset(walkX+ex*ek, walkY+ey*ek);
  } else if(Math.abs(dx)+Math.abs(dy)<=maxStep+0.5){
    applyWalkOffset(dragTargetX, dragTargetY);
  } else {
    var k=Math.min(1, SLIDE_FOLLOW*dt/16.7);
    var sx=dx*k, sy=dy*k, sl=Math.hypot(sx,sy);
    if(sl>maxStep){ sx*=maxStep/sl; sy*=maxStep/sl; }
    applyWalkOffset(walkX+sx, walkY+sy);
  }
  slideRaf=requestAnimationFrame(slideFrame);
}
function beginSlide(){
  exact=false;
  if(hold) hold.dragging=true;
  clearReturnTimer();
  stopReturnAnim();
  dragon.classList.add('walking');
  var r=dragonStageRect();
  if(r){
    dragTargetX=Math.max(-r.sw*WALK_BOUND.xr, Math.min(r.sw*WALK_BOUND.xr, walkX));
    dragTargetY=Math.max(-r.sh*WALK_BOUND.yr, Math.min(r.sh*WALK_BOUND.yr, walkY));
  } else { dragTargetX=walkX; dragTargetY=walkY; }
  slideFrame.prev=0;
  slidePoint={x:0, y:0};
  startHop();
  if(!slideRaf) slideRaf=requestAnimationFrame(slideFrame);
}
function aimAtPoint(cx,cy){
  var r=dragonStageRect(); if(!r) return;
  /* 龙按原来居中的位置为原点，跟随手指的位移 */
  dragTargetX = hold.follow ? (hold.baseX + cx - hold.startX) : (walkX + cx - hold.lastX);
  dragTargetY = hold.follow ? (hold.baseY + cy - hold.startY) : (walkY + cy - hold.lastY);
  var nx = Math.max(-r.sw*WALK_BOUND.xr, Math.min(r.sw*WALK_BOUND.xr, dragTargetX));
  var ny = Math.max(-r.sh*WALK_BOUND.yr, Math.min(r.sh*WALK_BOUND.yr, dragTargetY));
  if(!hold.follow){
    if(nx!==dragTargetX) hold.lastX = hold.startX + (dragTargetX - nx);
    if(ny!==dragTargetY) hold.lastY = hold.startY + (dragTargetY - ny);
  }
  dragTargetX=nx; dragTargetY=ny;
  /* 手指相对起点向右移就朝右，向左移就朝左（原图朝左） */
  var moved=cx-hold.startX, dir=hold.dir||0;
  if(moved>6) dir=1; else if(moved<-6) dir=-1;
  if(dir!==hold.dir){ hold.dir=dir; setFacing(dir>0); }
  if(!slideRaf) slideRaf=requestAnimationFrame(slideFrame);
}
/* 松手 5 秒后走回原位 */
function scheduleReturn(){
  clearReturnTimer();
  if(S.stage==='egg') return;
  returnTimer=setTimeout(function(){
    returnTimer=null;
    if(hold) return;
    if(Math.abs(walkX)<0.5 && Math.abs(walkY)<0.5){ applyWalkOffset(0,0); stopHop(); return; }
    returnToOrigin();
  }, RETURN_AFTER);
}
function returnToOrigin(){
  stopWalking();
  var fx=walkX, fy=walkY;
  if(Math.abs(fx)<0.5 && Math.abs(fy)<0.5){ applyWalkOffset(0,0); stopHop(); return; }
  if(Math.abs(fx)>2) setFacing(false);
  var dist=Math.hypot(fx,fy);
  var dur=Math.min(RETURN_DUR_MAX, Math.max(RETURN_DUR_MIN, dist/SLIDE_SPEED*1000));
  var t0=nowMs();
  startHop();
  function frame(now){
    if(hold || exact){ returnAnim=null; return; }
    var p=Math.max(0, Math.min(1, (now-t0)/dur));
    var e=1-Math.pow(1-p,2);
    applyWalkOffset(fx*(1-e), fy*(1-e));
    if(p<1){ returnAnim=requestAnimationFrame(frame); }
    else {
      returnAnim=null; applyWalkOffset(0,0); stopHop();
      /* 回到家了：重新开始 15~30 秒的自动走动计时 */
      if(typeof scheduleWalk==='function') scheduleWalk();
      if(typeof idleTalk==='function') idleTalk();
    }
  }
  returnAnim=requestAnimationFrame(frame);
}
/* 手机长按 = 右键：在龙的位置弹出小菜单 */
var ctxMenu=null, menuGuardAt=0;
function closeCtxMenu(){
  if(ctxMenu){ ctxMenu.remove(); ctxMenu=null; }
  document.removeEventListener('pointerdown', ctxMenuOutside, true);
}
function ctxMenuOutside(e){
  if(ctxMenu && !ctxMenu.contains(e.target)) closeCtxMenu();
}
function openCtxMenu(cx,cy){
  closeCtxMenu();
  var items=[
    {label:T('pet'), fn:function(){
      if(S.stage==='egg'){ hatch(); return; }
      if(!isDevBuild() || S.devPetLimit){
        if(S.petCount>=CFG.petMax){ render(); say(T('ignore')); return; }
      }
      pet();
    }},
    {label:T('feed'), fn:function(){ feed(); }},
    {label:T('chat'), fn:function(){ $('btnChat').onclick(); }}
  ];
  var m=document.createElement('div');
  m.className='ctxmenu';
  if(document.documentElement.getAttribute('data-theme')==='aero') m.classList.add('aero-context');
  m.style.cssText='position:fixed;z-index:9999;display:flex;flex-direction:column;gap:2px;padding:6px;'
    +'background:rgba(30,26,64,.95);border:1px solid rgba(160,150,255,.38);border-radius:12px;'
    +'box-shadow:0 10px 30px rgba(0,0,0,.5);backdrop-filter:blur(6px)';
  m.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
  m.addEventListener('contextmenu', function(ev){ ev.preventDefault(); ev.stopPropagation(); });
  items.forEach(function(it){
    var b=document.createElement('button');
    if(m.classList.contains('aero-context')) b.classList.add('aero-context-item');
    b.type='button'; b.textContent=it.label;
    b.style.cssText='display:block;min-width:96px;padding:9px 14px;border:0;border-radius:8px;background:transparent;'
      +'color:#e8e6ff;font-size:14px;font-family:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent';
    b.addEventListener('click', function(ev){ ev.stopPropagation(); closeCtxMenu(); it.fn(); });
    m.appendChild(b);
  });
  document.body.appendChild(m);
  var w=m.offsetWidth, h=m.offsetHeight;
  var x=Math.min(window.innerWidth-w-8, Math.max(8, cx-w/2));
  var y=Math.min(window.innerHeight-h-8, Math.max(8, cy-h-10));
  m.style.left=x+'px'; m.style.top=y+'px';
  ctxMenu=m;
  setTimeout(function(){ document.addEventListener('pointerdown', ctxMenuOutside, true); }, 0);
}
function onDragonDown(e){
  var pt=e.pointerType;
  if(!pt){
    /* 没有 PointerEvent 的老浏览器：只有鼠标左键 */
    if(typeof e.button==='number' && e.button!==0) return;
    pt='mouse';
  }
  /* 右键 = 弹出控制菜单，不拖动 */
  if(typeof e.button==='number' && e.button===2){
    if(S.stage==='egg' || hold) return;
    closeCtxMenu();
    openCtxMenu(e.clientX, e.clientY);
    e.preventDefault();
    return;
  }
  if(pt==='mouse' && typeof e.button==='number' && e.button!==0) return;
  if(S.stage==='egg' || hold) return;
  closeCtxMenu();
  var p;
  if(pt==='mouse'){
    /* 鼠标：按下即可拖动 */
    p={id:e.pointerId, pointerType:'mouse', x:e.clientX, y:e.clientY, startX:e.clientX, startY:e.clientY,
       lastX:e.clientX, lastY:e.clientY, baseX:walkX, baseY:walkY, follow:true, dragging:false, dir:0, timer:null};
    hold=p;
    try{ dragon.setPointerCapture(e.pointerId); }catch(err){}
    beginSlide();
    e.preventDefault();
    return;
  }
  /* 触屏 / 触控笔：按住 HOLD_MS 进入长按拖动，未到时间就松开算点击 */
  p={id:e.pointerId, pointerType:e.pointerType, x:e.clientX, y:e.clientY, startX:e.clientX, startY:e.clientY,
     lastX:e.clientX, lastY:e.clientY, baseX:walkX, baseY:walkY, follow:false, dragging:false, dir:0, timer:null};
  hold=p;
  p.timer=setTimeout(function(){
    if(!hold || hold!==p || hold.dragging) return;
    p.timer=null;
    if(S.stage==='egg'){ hold=null; return; }
    try{ dragon.setPointerCapture(p.id); }catch(err){}
    beginSlide();
  }, HOLD_MS);
  e.preventDefault();
}
function onDragonMove(e){
  if(!hold || e.pointerId!==hold.id) return;
  hold.x=e.clientX; hold.y=e.clientY;
  if(!hold.dragging){
    if(Math.hypot(e.clientX-hold.startX, e.clientY-hold.startY)>HOLD_SLOP){
      /* 还没长按就移动手指：取消（交给页面滚动等） */
      if(hold.timer) clearTimeout(hold.timer);
      hold=null;
    }
    return;
  }
  e.preventDefault();
  slidePoint={x:e.clientX, y:e.clientY};
  aimAtPoint(e.clientX, e.clientY);
}
function onDragonUp(e){
  if(!hold || e.pointerId!==hold.id) return;
  var dragStarted=hold.dragging;
  try{ if(dragon.hasPointerCapture && dragon.hasPointerCapture(e.pointerId)) dragon.releasePointerCapture(e.pointerId); }catch(err){}
  if(dragStarted){
    /* 松手：龙停在原地，5 秒后走回原位 */
    releaseHold();
    e.preventDefault();
  } else {
    if(hold.timer) clearTimeout(hold.timer);
    hold=null;
    /* 系统长按菜单会紧接着发出 contextmenu，这里记一下，6 秒内不再主动弹菜单 */
    menuGuardAt=Date.now();
  }
}
function onDragonCancel(e){
  if(!hold || e.pointerId!==hold.id) return;
  var dragStarted=hold.dragging;
  if(hold.timer) clearTimeout(hold.timer);
  hold=null;
  stopSlide();
  stopHop();
  if(dragStarted){
    scheduleReturn();
    if(typeof scheduleWalk==='function') scheduleWalk();   /* 拖拽被取消，自动走动重新计时 */
  }
}
if(window.PointerEvent){
  dragon.addEventListener('pointerdown', onDragonDown);
  dragon.addEventListener('pointermove', onDragonMove);
  dragon.addEventListener('pointerup', onDragonUp);
  dragon.addEventListener('pointercancel', onDragonCancel);
  dragon.addEventListener('lostpointercapture', onDragonCancel);
} else {
  /* 老浏览器退回鼠标 / 触摸事件 */
  dragon.addEventListener('mousedown', onDragonDown);
  window.addEventListener('mousemove', onDragonMove);
  window.addEventListener('mouseup', onDragonUp);
  dragon.addEventListener('touchstart', function(e){
    e.preventDefault();
    var t=e.changedTouches[0];
    onDragonDown({pointerType:'touch', pointerId:t.identifier, clientX:t.clientX, clientY:t.clientY, preventDefault:function(){}});
  }, {passive:false});
  dragon.addEventListener('touchmove', function(e){
    var t=e.changedTouches[0];
    onDragonMove({pointerType:'touch', pointerId:t.identifier, clientX:t.clientX, clientY:t.clientY, preventDefault:function(){ e.preventDefault(); }});
  }, {passive:false});
  dragon.addEventListener('touchend', function(e){
    var t=e.changedTouches[0];
    onDragonUp({pointerType:'touch', pointerId:t.identifier, clientX:t.clientX, clientY:t.clientY, preventDefault:function(){}});
  });
  dragon.addEventListener('touchcancel', function(e){
    var t=e.changedTouches[0];
    onDragonCancel({pointerType:'touch', pointerId:t.identifier});
  });
}
dragon.addEventListener('dragstart', function(e){ e.preventDefault(); });
/* 触屏上的长按不弹出系统菜单；右键菜单改为龙的控制菜单 */
dragon.addEventListener('contextmenu', function(e){
  e.preventDefault();
  /* 刚结束拖动（系统长按菜单跟着弹出）时不要弹自定义菜单 */
  if(hold && hold.dragging) return;
  if(Date.now()-menuGuardAt < 6000) return;
  if(e.pointerType==='mouse' || e.button===2) return;
  openCtxMenu(e.clientX, e.clientY);
});
window.addEventListener('blur', function(){ if(hold && hold.dragging){ releaseHold(); } else stopDrag(); });

/* ================= 破壳残渣动画 ================= */
var shardBusy=false, shardCleanTimer=null;
var SHARD_OFFSETS=[
  {sx:-14, sy:46, sr:-14},
  {sx:12,  sy:56, sr:18},
  {sx:-22, sy:52, sr:-10},
  {sx:20,  sy:60, sr:12},
  {sx:6,   sy:64, sr:-16},
  {sx:24,  sy:54, sr:14}
];
function shardLayerEl(){ return $('shardLayer'); }
function cleanupShards(){
  shardBusy=false;
  if(shardCleanTimer){ clearTimeout(shardCleanTimer); shardCleanTimer=null; }
  var layer=shardLayerEl(); if(!layer) return;
  layer.classList.remove('on');
  layer.style.display='none';
  layer.querySelectorAll('.shard').forEach(function(s){ s.style.animation='none'; s.style.opacity='0'; });
}
function playShellShards(){
  var layer=shardLayerEl(); if(!layer) return;
  if(shardBusy) return;
  shardBusy=true;
  var stage=$('stage');
  if(stage){
    var dw=stage.clientWidth*0.48, dh=stage.clientHeight*0.48, size=Math.min(dw,dh);
    layer.style.left=((stage.clientWidth-size)/2)+'px';
    layer.style.top=((stage.clientHeight-size)/2)+'px';
    layer.style.width=size+'px';
    layer.style.height=size+'px';
  }
  layer.style.display='block';
  layer.classList.remove('on');
  void layer.offsetWidth;
  var shards=layer.querySelectorAll('.shard');
  for(var i=0;i<shards.length;i++){
    var o=SHARD_OFFSETS[i%SHARD_OFFSETS.length];
    shards[i].style.setProperty('--sx', o.sx+'px');
    shards[i].style.setProperty('--sy', o.sy+'px');
    shards[i].style.setProperty('--sr', o.sr+'deg');
    shards[i].style.setProperty('--sx2', (o.sx*1.25)+'px');
    shards[i].style.setProperty('--sy2', (o.sy*1.9)+'px');
    shards[i].style.setProperty('--sr2', (o.sr*1.8)+'deg');
    shards[i].style.setProperty('--sx3', (o.sx*1.4)+'px');
    shards[i].style.setProperty('--sy3', (o.sy*2.6)+'px');
    shards[i].style.setProperty('--sr3', (o.sr*2.2)+'deg');
    shards[i].style.opacity='';
    shards[i].style.animation='';
  }
  layer.classList.add('on');
  shardCleanTimer=setTimeout(function(){ cleanupShards(); }, 1750);
}

function hatch(){
  if(S.stage!=='egg') return;
  stopWobble();
  clearEggTimers(); clearCracks();
  click(); S.stage='baby'; S.lv=1; S.aff=0;
  if(typeof selfTalkSchedule==='function') selfTalkSchedule();
  playEggCrack();
  playShellShards();
  backHomeAndForget();
  scheduleWalk();
  dragon.classList.remove('egg','baby','adult','pulse'); dragon.classList.add('pulse'); setTimeout(function(){ dragon.classList.remove('pulse'); dragon.classList.add(S.stage==='egg'?'egg':(S.lv>=4?'adult':'baby')); },500);
  say(T('shell'));
  setTimeout(function(){ say(T('eyes')); },700);
  render();
}

function pet(){
  if(S.stage==='egg'){ hatch(); return; }
  if(typeof S.petResetAt!=='number') S.petResetAt=0;
  var now=Date.now();
  if(now>=S.petResetAt){ S.petCount=0; S.petResetAt=now+CFG.petCooldown; }
  S.petCount=Math.max(0,parseInt(S.petCount,10)||0);
  if(!isDevBuild() || S.devPetLimit){
    if(S.petCount>=CFG.petMax){ render(); say(T('ignore')); return; }
  }
  click();
  var r=CFG.petReward(S.lv);
  if(S.devG1!=null || S.devG10!=null){ r={coin:r.coin, g1:(S.devG1!=null?S.devG1:r.g1), g10:(S.devG10!=null?S.devG10:r.g10)}; }
  /* 坎尔比肯之牙：抚摸金币 +50%，钻石概率 ×2（两者独立计算，互不影响） */
  var fangOn=itemActive('fang');
  var coinGain=r.coin;
  if(fangOn) coinGain=Math.round(r.coin*CFG.fangCoinMul);
  var g1=r.g1, g10=r.g10;
  if(fangOn){ g1=Math.min(1, g1*CFG.fangGemMul); g10=Math.min(1, g10*CFG.fangGemMul); }
  S.petCount=Math.min(S.petCount+1,CFG.petMax);
  addCoin(coinGain);
  var got10=0, got1=0, roll=Math.random();
  if(roll<g10){ got10=10; S.gem+=10; }
  else if(roll<g10+g1){ got1=1; S.gem+=1; }
  S.aff+=CFG.petAff;
  var msg=T('pat')+'+'+coinGain+'<img class="curico sm" src="'+CFG.coinIcon+'" alt="">'+(fangOn?T('fangBonus'):'');
  if(got10) msg+=T('gem10');
  else if(got1) msg+=T('gem1');
  dragon.classList.remove('egg','baby','adult'); dragon.classList.add(S.stage==='egg'?'egg':(S.lv>=4?'adult':'baby')); dragon.classList.add('pulse'); setTimeout(function(){ dragon.classList.remove('pulse'); },500);
  say(msg);
  if(got1||got10) tryUnlock('g1');
  S.comboGems=S.comboGems||[];
  S.comboGems.push(got10?10:got1?1:0);
  if(S.comboGems.length>=3){
    var seg=S.comboGems.slice(-3);
    if(seg[0]>=1&&seg[1]>=1&&seg[2]>=1) tryUnlock('luck3');
    if(seg[0]+seg[1]+seg[2]>=10) tryUnlock('o3');
  }
  checkLevel(); render();
}

function feed(){
  if(S.stage==='egg' || S.hunger>=maxHunger()) return;
  /* 玩家版：背包里有苹果先吃苹果（背包喂食），没有苹果就照旧花金币喂 */
  if(!isDevBuild() && bagCount('apple')>0){ eatFruit('apple',1); return; }
  click();
  S.coin-=feedCost();
  S.hunger=Math.min(maxHunger(),S.hunger+CFG.feedHunger);
  S.aff+=CFG.feedAff;
  say(TT('feedMsg').replace('{n}',CFG.feedHunger).replace('{h}',T('hun')));
  checkLevel(); render();
}

/* ================= 商店 & 背包 =================
   水果买下后进背包，在背包里点“喂食”才吃掉：
   苹果 +20 饱食 +20 好感 / 橘子 +30 饱食 +25 好感 / 香蕉 +50 饱食 +50 好感 */
function shopNoteMsg(t){
  var n=$('shopNote'); if(!n) return;
  n.textContent=t;
  n.classList.add('flash');
  if(n._flashT) clearTimeout(n._flashT);
  n._flashT=setTimeout(function(){ n.classList.remove('flash'); }, 2200);
}
function fruitById(id){
  for(var i=0;i<CFG.fruits.length;i++) if(CFG.fruits[i].id===id) return CFG.fruits[i];
  return null;
}
/* 水果数量（道具不算在 bag 里，单独放在 S.items） */
function bagCount(id){ return (S.bag && S.bag[id]) ? S.bag[id] : 0; }
/* 背包里的“还能吃的水果”总数（道具不算，红点和“背包是否为空”只看水果） */
function bagTotal(){
  var n=0; if(!S.bag) return 0;
  for(var k in S.bag) if(S.bag[k]>0 && fruitById(k)) n+=S.bag[k];
  return n;
}
/* 记住展开状态和没买成的输入值，避免重绘时把它们弄丢 */
var shopOpenId=null, shopQty={};
/* 背包单选展开状态：使用带类型前缀的 ID，避免水果与道具 ID 冲突 */
var bagOpenId=null;
function setBagOpen(id){
  bagOpenId=(bagOpenId===id)?null:id;
  var list=$('bagList'); if(!list) return;
  var cards=list.querySelectorAll('.itemcard');
  for(var i=0;i<cards.length;i++){
    var card=cards[i], key=card.getAttribute('data-bag-key');
    card.classList.toggle('open', !!bagOpenId && key===bagOpenId);
  }
}
/* 读取卡片上的数量输入框（商店的输入框默认 1；背包没有输入框） */
function qtyInCard(card){
  var inp=card && card.querySelector ? card.querySelector('.qty') : null;
  if(!inp) return 1;
  var n=parseInt(inp.value, 10);
  if(!(n>=1)) n=1;
  if(n>999) n=999;
  return n;
}
/* 买 n 个水果；买不起就买 0 个 */
function buyFruit(id, n){
  var f=fruitById(id); if(!f) return;
  n=Math.floor(n||0)||1; if(n<1) n=1; if(n>999) n=999;
  if(S.stage==='egg'){ var mh=TT('needHatch'); say(mh); try{shopNoteMsg(mh);}catch(e){} return; }
  var cost=f.price*n;
  if(S.coin<cost){ var nb=TT('notEnoughBuy').replace('{n}',n).replace('{f}',TT('fruit_'+f.id)); say(nb); try{shopNoteMsg(nb);}catch(e){} return; }
  click();
  S.coin-=cost;
  S.bag=S.bag||{}; S.bag[id]=(S.bag[id]||0)+n;
  /* 新买的水果还没看过：背包图标亮小红点；点开背包后清零 */
  S.bagNew=(S.bagNew||0)+n;
  var bm=TT('buyMsg').replace('{f}',TT('fruit_'+f.id)).replace('{n}',n); say(bm); try{shopNoteMsg(bm);}catch(e){}
  shopQty[id]=1;                  /* 买成功后数量回到 1 */
  render(); renderShop(true);     /* 买完重建卡片：数量显示回到 1，展开状态仍保留 */
  if($('mBag').classList.contains('on')) renderBag();
}
function eatFruit(id, n){
  var f=fruitById(id); if(!f) return;
  n=Math.floor(n||1)||1; if(n<1) n=1;
  if(S.stage==='egg'){ say(TT('needHatch')); return; }
  var have=bagCount(id);
  if(have<=0) return;
  if(n>have) n=have;
  S.bag[id]-=n;
  if(S.bag[id]<=0) delete S.bag[id];
  click();
  blip(eatSfx);
  S.hunger=Math.min(maxHunger(), S.hunger+f.hunger*n);
  S.aff+=f.aff*n;
  dragon.classList.remove('egg','baby','adult'); dragon.classList.add(S.stage==='egg'?'egg':(S.lv>=4?'adult':'baby')); dragon.classList.add('pulse');
  setTimeout(function(){ dragon.classList.remove('pulse'); },500);
  say(TT('eatMsg').replace('{f}',TT('fruit_'+f.id)).replace('{n}',n).replace('{h}',f.hunger*n).replace('{hu}',T('hun')).replace('{a}',f.aff*n).replace('{af}',T('aff')));
  checkLevel(); render(); renderBag();
}
/* 更新某张商店卡片的购买按钮状态（输入变化时调用，不重建卡片，输入框焦点和数值都不会丢） */
function syncBuyBtn(card, f){
  if(!card || !f) return;
  var b=card.querySelector('.ibtn.buy'); if(!b) return;
  var n=qtyInCard(card);
  /* 余额不足时仍可点击，由 buyFruit 提示差额且不扣款、不入包。 */
  b.disabled=(S.stage==='egg');
  b.textContent=(S.coin<f.price*n)?T('notEnough'):T('buy');
}
/* 输入框输入时，只更新同一张卡片上的按钮状态（不重绘、不把数字改回 1） */
function refreshShopButtons(){
  var list=$('shopList'); if(!list) return;
  var cards=list.querySelectorAll('.itemcard');
  for(var i=0;i<cards.length;i++){
    var card=cards[i], id=card.getAttribute('data-fruit'), f=fruitById(id);
    /* 只同步按钮状态，不把 DOM 值写回 shopQty（购买成功后 shopQty 已被归 1） */
    if(f) syncBuyBtn(card, f);
  }
}
/* 物品卡片：方形卡片；点一下展开数量输入框（商店）或“喂食”按钮（背包） */
function itemCard(f, mode){
  var open=(mode==='shop' && shopOpenId===f.id) || (mode==='bag' && bagOpenId==='fruit:'+f.id);
  var card=document.createElement('div');
  card.className='itemcard'+(open?' open':'');
  card.setAttribute('data-fruit', f.id);
  if(mode==='bag') card.setAttribute('data-bag-key','fruit:'+f.id);
  var pic=document.createElement('div'); pic.className='pic';
  var img=document.createElement('img'); img.src=f.img; img.alt=f.name; img.draggable=false;
  pic.appendChild(img);
  var nm=document.createElement('div'); nm.className='nm'; nm.textContent=TT('fruit_'+f.id);
  card.appendChild(pic); card.appendChild(nm);
  if(mode==='shop'){
    var price=document.createElement('div'); price.className='price';
    var c=document.createElement('img'); c.src=CFG.coinIcon; c.alt='';
    price.appendChild(c); price.appendChild(document.createTextNode(' '+f.price));
    if(S.coin<f.price) price.classList.add('short');
    card.appendChild(price);
    /* 展开区（默认隐藏）：数量输入框 + 购买按钮 */
    var panel=document.createElement('div'); panel.className='panel';
    var q=document.createElement('input'); q.className='qty'; q.type='number'; q.min='1'; q.max='999'; q.step='1';
    q.value=String((shopQty[f.id] && shopQty[f.id]>=1) ? shopQty[f.id] : 1);
    q.setAttribute('inputmode','numeric'); q.setAttribute('aria-label',TT('fruit_'+f.id)+' '+T('walletCount'));
    q.addEventListener('input', function(){ shopQty[f.id]=qtyInCard(card); syncBuyBtn(card, f); });
    q.addEventListener('change', function(){ shopQty[f.id]=qtyInCard(card); syncBuyBtn(card, f); });
    q.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
    q.addEventListener('click', function(ev){ ev.stopPropagation(); });
    panel.appendChild(q);
    var b=document.createElement('button'); b.className='ibtn buy';
    b.onclick=function(ev){ ev.stopPropagation(); buyFruit(f.id, qtyInCard(card)); };
    panel.appendChild(b);
    card.appendChild(panel);
    syncBuyBtn(card, f);
    card.addEventListener('click', function(){
      if(shopOpenId===f.id){ shopOpenId=null; }
      else { shopOpenId=f.id; }
      renderShop(true);   /* 只重建卡片来处理展开/收起，其它任何调用都不重建 */
    });
  } else {
    var cnt=document.createElement('div'); cnt.className='cnt'; cnt.textContent='×'+bagCount(f.id);
    card.appendChild(cnt);
    var panel2=document.createElement('div'); panel2.className='panel';
    var e=document.createElement('button'); e.className='ibtn eat';
    e.textContent=T('feed');
    e.disabled=(bagCount(f.id)<=0||S.stage==='egg');
    e.onclick=function(ev){ ev.stopPropagation(); eatFruit(f.id, 1); };
    panel2.appendChild(e);
    card.appendChild(panel2);
    card.addEventListener('click', function(){
      /* 背包采用统一单选状态；不重建 DOM，避免点击后状态丢失 */
      setBagOpen('fruit:'+f.id);
    });
  }
  return card;
}
/* 背包里的道具卡片（坎尔比肯之牙）：点开卡片看简介，点“使用”带上 */
function itemCardBag(it){
  var card=document.createElement('div');
  card.className='itemcard'+(itemActive(it.id)?' owned':'')+(bagOpenId==='item:'+it.id?' open':'');
  card.setAttribute('data-item', it.id);
  card.setAttribute('data-bag-key','item:'+it.id);
  var pic=document.createElement('div'); pic.className='pic';
  var img=document.createElement('img'); img.src=it.img; img.alt=it.name; img.draggable=false;
  pic.appendChild(img);
  var nm=document.createElement('div'); nm.className='nm'; nm.textContent=TT('item_name_'+it.id);
  card.appendChild(pic); card.appendChild(nm);
  var fx=document.createElement('div'); fx.className='fx'; fx.textContent=itemActive(it.id)?T('itemActive'):('×'+itemHave(it.id));
  card.appendChild(fx);
  var desc=document.createElement('div'); desc.className='desc'; desc.textContent=TT('item_desc_'+it.id);
  card.appendChild(desc);
  var panel=document.createElement('div'); panel.className='panel';
  /* 生效中：显示“卸下”按钮（可以换别的道具）；未生效时显示“使用” */
  var b=document.createElement('button'); b.className='ibtn eat';
  if(itemActive(it.id)){ b.textContent=T('itemRemove'); b.onclick=function(ev){ ev.stopPropagation(); unequipItem(it.id); }; }
  else { b.textContent=T('itemUse'); b.disabled=(S.stage==='egg' || itemHave(it.id)<=0); b.onclick=function(ev){ ev.stopPropagation(); useItem(it.id); }; }
  panel.appendChild(b);
  card.appendChild(panel);
  card.addEventListener('click', function(){ setBagOpen('item:'+it.id); });
  /* 生效中：每秒刷新“下次 -1 饱食度”的倒计时（只在卡片展开时） */
  if(itemActive(it.id)){
    var st=document.createElement('div'); st.className='fx'; st.textContent=itemStatusText(it.id);
    card.appendChild(st);
    fx.textContent=T('itemActive');
    card._tick=function(){ st.textContent=itemStatusText(it.id); };
  }
  return card;
}
/* 刷新背包里道具卡片上的倒计时文字 */
function tickBagItemStatus(){
  var list=$('bagList'); if(!list) return;
  var cards=list.querySelectorAll('.itemcard');
  for(var i=0;i<cards.length;i++) if(cards[i]._tick) cards[i]._tick();
}
/* 只重绘商店卡片、保持当前展开状态和数量（切语言时用） */
function renderShopKeepingOpen(){
  /* 切语言等场景：强制重建卡片以刷新文字，但 shopOpenId 保留 -> 展开的卡片仍然展开 */
  renderShop(true);
}
/* 商店网格是不是已经建好了（只要没变，就绝不再重建卡片） */
var shopBuilt=false;
function renderShop(force){
  var list=$('shopList'); if(!list) return;
  $('shopCoin').textContent=S.coin; $('shopGem').textContent=S.gem;
  /* 卡片已经存在且不强制重建：只更新状态，避免任何重绘把展开的卡片关掉 */
  if(shopBuilt && !force && list.children.length>0){ refreshShopButtons(); return; }
  list.innerHTML='';
  CFG.fruits.forEach(function(f){ list.appendChild(itemCard(f,'shop')); });
  shopBuilt=true;
  /* 卡片重新生成后，把购买按钮按当前的输入值同步一次 */
  refreshShopButtons();
}
function renderBag(){
  var list=$('bagList'); if(!list) return;
  list.innerHTML='';
  var any=false;
  CFG.fruits.forEach(function(f){
    if(bagCount(f.id)>0){ any=true; list.appendChild(itemCard(f,'bag')); }
  });
  /* 道具（坎尔比肯之牙）：拥有或生效中都会显示 */
  for(var ik in CFG.items){
    var it=CFG.items[ik];
    if(itemHave(ik)>0 || itemActive(ik)){ any=true; list.appendChild(itemCardBag(it)); }
  }
  if(bagOpenId){
    var stillExists=false;
    var currentCards=list.querySelectorAll('.itemcard');
    for(var ci=0;ci<currentCards.length;ci++){
      if(currentCards[ci].getAttribute('data-bag-key')===bagOpenId){ stillExists=true; break; }
    }
    if(!stillExists) bagOpenId=null;
    for(var cj=0;cj<currentCards.length;cj++){
      currentCards[cj].classList.toggle('open', !!bagOpenId && currentCards[cj].getAttribute('data-bag-key')===bagOpenId);
    }
  }
  if(!any){
    var d=document.createElement('div'); d.className='empty';
    d.textContent=T('bagEmpty');
    d.style.whiteSpace='pre-line';
    list.appendChild(d);
  }
  syncBagBadge();
}
/* 背包图标上的小红点：只表示“买了还没看过”的新水果；数量在背包卡片里看 */
function syncBagBadge(){
  var badge=$('bagBadge'), n=bagNewCount();
  if(badge){
    badge.textContent=n>99?'99+':String(n);
    badge.classList.toggle('on', n>0);
  }
  save();
}
function bagNewCount(){
  var n=parseInt(S.bagNew,10); if(!(n>0)) n=0;
  /* 老存档可能没有这个字段（undefined）；有水果但没有“新”标记时，不显示红点 */
  if(bagTotal()<=0) n=0;
  if(n>bagTotal()) n=bagTotal();
  return n;
}
/* 点开背包：红点立刻消失并写回存档 */
function openBag(){
  S.bagNew=0; save();
  syncBagBadge();
}
function refreshItemUI(){
  if($('mShop') && $('mShop').classList.contains('on')) updateShopUI();
  /* 心跳/普通 render() 只同步背包动态数字，绝不重建卡片 DOM。
     原先这里调用 renderBag()，而 render() 每 3 秒执行一次，
     导致展开卡片被清空重建，表现为自动收起。 */
  if($('mBag') && $('mBag').classList.contains('on')) updateBagUI();
  syncBagBadge();
}
/* 背包心跳刷新：只改现有节点，不清空列表、不丢失展开状态 */
function updateBagUI(){
  var list=$('bagList'); if(!list) return;
  var cards=list.querySelectorAll('.itemcard');
  for(var i=0;i<cards.length;i++){
    var card=cards[i], fruitId=card.getAttribute('data-fruit');
    if(fruitId){
      var count=bagCount(fruitId);
      var cnt=card.querySelector('.cnt');
      if(cnt) cnt.textContent='×'+count;
      var eat=card.querySelector('.ibtn.eat');
      if(eat) eat.disabled=(count<=0 || S.stage==='egg');
    }
    if(typeof card._tick==='function') card._tick();
    var key=card.getAttribute('data-bag-key');
    card.classList.toggle('open', !!bagOpenId && key===bagOpenId);
  }
}
/* 只更新商店里会变的数字（金币、按钮状态、价格颜色），不重建卡片：
   这样 3 秒心跳/存档刷新时，展开的卡片不会闪一下再合上，输入框也不会丢焦点 */
function updateShopUI(){
  var list=$('shopList'); if(!list) return;
  if($('shopCoin')) $('shopCoin').textContent=S.coin;
  if($('shopGem')) $('shopGem').textContent=S.gem;
  refreshShopButtons();
  var cards=list.querySelectorAll('.itemcard');
  for(var i=0;i<cards.length;i++){
    var card=cards[i], id=card.getAttribute('data-fruit'), f=fruitById(id);
    var pr=card.querySelector('.price'); if(pr && f){ pr.classList.toggle('short', S.coin<f.price); }
  }
}

/* ================= 背包道具（坎尔比肯之牙） =================
   使用后永久生效：抚摸金币 +50%，抚摸出钻石的概率 ×2；
   每 5 分钟（仅在线计时）龙掉 1 点饱食度，饱食度归零后不再变负；
   计时从“带上”的那一刻开始；线下（页面隐藏/关闭）暂停并重置计时器。 */
function itemById(id){ return CFG.items[id] || null; }
function itemHave(id){ return (S.items && S.items[id] > 0) ? S.items[id] : 0; }
function itemActive(id){ return !!(S.itemFx && S.itemFx.active===id); }
function itemFxState(){
  if(!S.itemFx || typeof S.itemFx!=='object') S.itemFx={ active:null, nextAt:0 };
  if(typeof S.itemFx.active==='undefined') S.itemFx.active=null;
  if(typeof S.itemFx.nextAt!=='number') S.itemFx.nextAt=0;
  return S.itemFx;
}
/* 给背包卡片用：道具的副标题（是否生效 + 到下一次扣饱食度的时间） */
function itemStatusText(id){
  if(!itemActive(id)) return '';
  var fx=itemFxState(), left=fx.nextAt-Date.now();
  if(!(left>0)) left=0;
  var m=Math.floor(left/60000), s=Math.floor(left%60000/1000);
  return T('itemStatus').replace('{t}', m+':'+('0'+s).slice(-2));
}
/* 重新开始 5 分钟计时（从“现在”起算） */
function armItemTimer(){
  var fx=itemFxState();
  if(!fx.active) return;
  fx.nextAt=Date.now()+CFG.fangHungerEvery;
}
/* 每 5 分钟扣 1 点饱食度；饱食度归零后不再扣（不会变负） */
function tickItemFx(){
  var fx=itemFxState();
  if(!fx.active || S.stage==='egg') return;
  if(!(fx.nextAt>0)){ fx.nextAt=Date.now()+CFG.fangHungerEvery; return; }
  var now=Date.now(), changed=false;
  while(now>=fx.nextAt){
    if(S.hunger>0){ S.hunger=Math.max(0, S.hunger-CFG.fangHungerLoss); }
    fx.nextAt+=CFG.fangHungerEvery;
    changed=true;
  }
  if(changed) save();
}
/* 带上道具（永久生效；重复使用只是重新开始计时） */
function useItem(id){
  var it=itemById(id); if(!it) return false;
  if(S.stage==='egg'){ say(TT('itemNeedHatch').replace('{n}',TT('item_name_'+it.id))); return false; }
  if(itemHave(id)<=0) return false;
  click();
  var fx=itemFxState();
  if(fx.active===id){
    armItemTimer();
    say(TT('itemAlready').replace('{n}',TT('item_name_'+it.id)));
  } else {
    fx.active=id;
    armItemTimer();
    say(TT('itemUsed').replace('{n}',TT('item_name_'+it.id)));
    tryUnlock('itemFang');
  }
  if($('mBag').classList.contains('on')) renderBag();
  render(); save();
  return true;
}
/* 卸下道具：停用效果、计时归零（之后可以换别的道具；重新“使用”会从 0 重新计时） */
function unequipItem(id){
  var it=itemById(id); if(!it) return false;
  var fx=itemFxState();
  if(fx.active!==id) return false;
  click();
  fx.active=null;
  fx.nextAt=0;
  say(T('itemUnequipped').replace('{n}',TT('item_name_'+it.id)));
  if($('mBag').classList.contains('on')) renderBag();
  render(); save();
  return true;
}
/* 页面隐藏（下线）：暂停效果并重置计时器；回来时重新从 0 开始计时 */
function pauseItemFx(){
  var fx=itemFxState();
  if(!fx.active) return;
  fx.nextAt=0;
  save();
}
function resumeItemFx(){
  var fx=itemFxState();
  if(!fx.active) return;
  fx.nextAt=Date.now()+CFG.fangHungerEvery;
  save();
}

/* ================= 探索 =================
   四个地点：猎户座（初始）→ 星云海 → 月光领域 → 远古星域（按顺序解锁）
   每次探索随机事件：发现星星 / 星云碎片 / 神秘生物 / 提尼泊尔对话
   探索次数、解锁地点、收藏品、装饰、记录都存在 S.explore 里 */
var EXPLORE_PLACES=[
  { id:'orion',   key:'place_orion',   icon:'🌌', need:0,   descKey:'place_orion_desc' },
  { id:'nebula',  key:'place_nebula',  icon:'☁️', need:10,  descKey:'place_nebula_desc' },
  { id:'moon',    key:'place_moon',    icon:'🌙', need:30,  descKey:'place_moon_desc' },
  { id:'ancient', key:'place_ancient', icon:'🪐', need:60,  descKey:'place_ancient_desc' }
];
/* 收藏品：key -> { key(TT), icon, place, reward(金币) } */
var EXPLORE_ITEMS={
  star:        { key:'item_star',        icon:'⭐', svg:'star', place:'orion',   reward:20  },
  belt:        { key:'item_belt',        icon:'✨', svg:'bling', place:'orion',   reward:35  },
  nebulaShard: { key:'item_nebulaShard', icon:'💠', svg:'gem', place:'nebula',  reward:30  },
  starDust:    { key:'item_starDust',    icon:'🌟', svg:'bling', place:'nebula',  reward:45  },
  moonFlower:  { key:'item_moonFlower',  icon:'🌸', svg:'flower', place:'moon',    reward:40  },
  tidePearl:   { key:'item_tidePearl',   icon:'🦪', svg:'shell', place:'moon',    reward:55  },
  etherCrystal:{ key:'item_etherCrystal',icon:'💎', svg:'gem', place:'ancient', reward:60  },
  astralEgg:   { key:'item_astralEgg',   icon:'🥚', svg:'egg', place:'ancient', reward:90  }
};
/* 图鉴（新事物）：名字为键（存储用，不随语言变）；显示时用 CX_KEYS 映射到翻译键，未遇到时显示剪影 */
var CODEX_ITEMS=[
  { name:'星云小兔', icon:'🐇' }, { name:'荧光水母', icon:'🪼' },
  { name:'小小星龟', icon:'🐢' }, { name:'月牙狐狸', icon:'🦊' },
  { name:'猎户座',   icon:'🌌' }, { name:'星云海',   icon:'☁️' },
  { name:'月光领域', icon:'🌙' }, { name:'远古星域', icon:'🪐' },
  { name:'提尼泊尔', icon:'🐉' }, { name:'星币',     icon:'🪙' },
  { name:'提尼泊尔的歌声', icon:'🎵' }
];
CODEX_ITEMS.forEach(function(it){CODEX_ARCHIVE[it.name]=THING_ICONS[it.name]||ICON_PATHS[it.icon]||'unknown';});
var CX_KEYS={ '星云小兔':'cx_bunny', '荧光水母':'cx_jelly', '小小星龟':'cx_turtle', '月牙狐狸':'cx_fox',
  '猎户座':'cx_orion', '星云海':'cx_nebula', '月光领域':'cx_moon', '远古星域':'cx_ancient',
  '提尼泊尔':'cx_tiniber', '星币':'cx_coin', '提尼泊尔的歌声':'cx_song' };
/* 装饰：deco -> { name, icon, need(探索次数), place(需要的地点) } */
var EXPLORE_DECOS={
  d1:{ key:'deco_d1', icon:'🌟', need:3,  place:'orion' },
  d2:{ key:'deco_d2', icon:'💠', need:12, place:'nebula' },
  d3:{ key:'deco_d3', icon:'🔔', need:35, place:'moon' },
  d4:{ key:'deco_d4', icon:'🪐', need:65, place:'ancient' }
};
var EXPLORE_TALKS=[
  '我好像闻到了猎户座的味道，是金属做的糖？',
  '星星们都在偷偷看我，别告诉它们我看见了。',
  '如果再往外走一点点，你会不会看不见我了？',
  '星云其实是宇宙的棉花糖，真的，我咬过一口。',
  '月光照在身上，有点像被人轻轻抱了一下。',
  '我听见远古星域里有人在唱歌，比你还跑调。'
];
var EXPLORE_TALK_KEYS=['exTalk1','exTalk2','exTalk3','exTalk4','exTalk5','exTalk6'];
var EXPLORE_ANIMALS=[
  { name:'星云小兔', key:'cx_bunny', icon:'🐇' }, { name:'荧光水母', key:'cx_jelly', icon:'🪼' },
  { name:'小小星龟', key:'cx_turtle', icon:'🐢' }, { name:'月牙狐狸', key:'cx_fox', icon:'🦊' }
];
var explorePlace=null, exploreTab='deco';

function exploreState(){
  if(!S.explore || typeof S.explore!=='object') S.explore={};
  var e=S.explore;
  if(typeof e.count!=='number') e.count=0;
  if(!Array.isArray(e.places)) e.places=['orion'];
  if(e.places.indexOf('orion')<0) e.places.unshift('orion');
  if(!e.found || typeof e.found!=='object') e.found={};
  if(!e.decos || typeof e.decos!=='object') e.decos={};
  if(!Array.isArray(e.log)) e.log=[];
  if(!e.codex || typeof e.codex!=='object') e.codex={};
  if(typeof e.codexNew!=='number' || !(e.codexNew>0)) e.codexNew=0;
  return e;
}
/* 图鉴：遇到新事物（探索事件/地点/提尼泊尔对话里出现的关键词）就记一笔，算“未解锁→解锁” */
function codexMeet(name){
  var e=exploreState();
  if(!name || !(name in CFG.codexThings)) return false;
  if(e.codex[name]) return false;
  e.codex[name]=1;
  e.codexNew=(e.codexNew||0)+1;
  return true;
}
function codexCount(){
  var e=exploreState(), n=0;
  for(var k in CFG.codexThings) if(e.codex[k]) n++;
  return n;
}
function codexTotal(){ var n=0; for(var k in CFG.codexThings) n++; return n; }
function explorePlaces(){
  var e=exploreState();
  return EXPLORE_PLACES.filter(function(p){ return e.places.indexOf(p.id)>=0; });
}
function explorePlaceById(id){
  for(var i=0;i<EXPLORE_PLACES.length;i++) if(EXPLORE_PLACES[i].id===id) return EXPLORE_PLACES[i];
  return null;
}
/* 未解锁地点：需要探索次数 + 前一个地点已解锁 */
function exploreUnlockInfo(p){
  var e=exploreState();
  if(e.places.indexOf(p.id)>=0) return { ok:true };
  var idx=EXPLORE_PLACES.indexOf(p);
  var prev=idx>0 ? EXPLORE_PLACES[idx-1] : null;
  var prevOk=!prev || e.places.indexOf(prev.id)>=0;
  if(prevOk && e.count>=p.need) return { ok:true, canUnlock:true };
  return { ok:false, prevOk:prevOk, need:p.need, prev:prev };
}
function exploreUnlock(id){
  var p=explorePlaceById(id); if(!p) return false;
  var info=exploreUnlockInfo(p);
  if(!info.canUnlock) return false;
  var e=exploreState();
  e.places.push(id);
  say('🏅 '+TT('exUnlockSay').replace('{n}',TT(p.key)));
  blip(alertSfx);
  return true;
}
function exploreItemsAt(id){
  var out=[];
  for(var k in EXPLORE_ITEMS) if(EXPLORE_ITEMS[k].place===id) out.push(k);
  return out;
}
function explorePick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function exploreItemCount(){
  var n=0; for(var k in EXPLORE_ITEMS) n++; return n;
}
function exploreDecoCount(){
  var n=0; for(var k in EXPLORE_DECOS) n++; return n;
}
function exploreDecoKeys(){
  var a=[]; for(var k in EXPLORE_DECOS) a.push(k); return a;
}

/* ---------- 探索次数限制：每 5 小时 5 次（可通过开发者模式“探索次数限制”关闭） ---------- */
function expLimitState(){
  if(typeof S.expCount!=='number' || S.expCount<0) S.expCount=0;
  if(typeof S.expResetAt!=='number') S.expResetAt=0;
  var now=Date.now();
  /* 过了 5 小时窗口，次数清零并重新开始计时 */
  if(!S.expResetAt || now>=S.expResetAt){ S.expCount=0; S.expResetAt=now+CFG.expCooldown; }
  return { left:Math.max(0, CFG.expMax-S.expCount), resetAt:S.expResetAt };
}
/* 是否还能探索；返回 {ok, left, resetAt, limited} */
function exploreQuota(){
  var st=expLimitState();
  /* 玩家版：探索次数限制始终生效（每 5 小时 5 次） */
  return { ok:st.left>0, left:st.left, resetAt:st.resetAt, limited:true };
}
/* 探索一次：随机事件 -> 奖励 -> 记录 -> 存档 -> 联动成就 */
function exploreGo(){
  var e=exploreState();
  if(S.stage==='egg'){ say(TT('exEggFirst')); return null; }
  var q=exploreQuota();
  if(!q.ok){
    var ms=Math.max(0, q.resetAt-Date.now()), hh=Math.floor(ms/3600000), mm=Math.floor(ms%3600000/60000);
    say(TT('exQuotaMsg').replace('{m}',CFG.expMax).replace('{h}',hh).replace('{n}',mm));
    renderExplore();
    return null;
  }
  expLimitState();
  S.expCount=(S.expCount||0)+1;
  var pid=explorePlace||'orion';
  var p=explorePlaceById(pid)||EXPLORE_PLACES[0];
  if(e.places.indexOf(pid)<0) pid='orion';
  p=explorePlaceById(pid)||EXPLORE_PLACES[0];
  e.count++;
  if(isDevBuild() && !S.devExpLimit) S.expCount=S.expMax;
  var res={ place:p, kind:'', text:'', coin:0, gem:0, item:null, newItem:false };
  var r=Math.random();
  /* 每次探索都算“见过”当前地点和提尼泊尔（图鉴按遇到的“新事物”记录，名字是存储用的固定键） */
  var newThings=[], newThingKeys=[];
  if(codexMeet(p.name)){ newThings.push(p.name); newThingKeys.push(CX_KEYS[p.name]); }
  if(codexMeet('提尼泊尔')){ newThings.push('提尼泊尔'); newThingKeys.push(CX_KEYS['提尼泊尔']); }
  if(r<0.45){
    /* 发现星星 / 收藏品：优先抽当前地点还没收藏过的（不会永远抽不到） */
    var pool=exploreItemsAt(pid);
    var fresh=pool.filter(function(k){ return !e.found[k]; });
    /* 偶尔也允许重复发现（给一点点奖励） */
    var key=explorePick((fresh.length && Math.random()<0.8) ? fresh : pool);
    var it=EXPLORE_ITEMS[key];
    res.kind='find'; res.item=it; res.itemKey=key;
    var itName=TT(it.key), pName=TT(p.key);
    if(!e.found[key]){ e.found[key]=1; res.newItem=true; res.coin=it.reward; res.text=TT('exFoundTpl').replace('{p}',pName).replace('{n}',itName).replace('{r}',it.reward); }
    else { e.found[key]++; res.coin=Math.max(5, Math.round(it.reward/2)); res.text=TT('exFoundAgainTpl').replace('{n}',itName).replace('{r}',res.coin); }
  } else if(r<0.70){
    /* 星尘 / 金币事件 */
    res.kind='coin';
    var g=Math.min(120, 15+e.count);
    res.coin=g;
    if(codexMeet('星币')){ newThings.push('星币'); newThingKeys.push(CX_KEYS['星币']); }
    res.text=TT('exCoinTpl').replace('{p}',TT(p.key)).replace('{g}',g);
  } else if(r<0.85){
    /* 神秘生物 */
    var a=explorePick(EXPLORE_ANIMALS);
    res.kind='animal';
    res.animal=a;
    if(codexMeet(a.name)){ newThings.push(a.name); newThingKeys.push(CX_KEYS[a.name]); }
    res.coin=8;
    res.gem=1;
    res.text=TT('exAnimalTpl').replace('{p}',TT(p.key)).replace('{a}',TT(a.key));
    res.animal=a;
  } else {
    /* 提尼泊尔专属对话 */
    res.kind='talk';
    res.coin=5;
    var tk=explorePick(EXPLORE_TALKS);
    var tkKey=EXPLORE_TALK_KEYS[EXPLORE_TALKS.indexOf(tk)];
    res.talkKey=tkKey;
    if(tk.indexOf('唱歌')>=0 && codexMeet('提尼泊尔的歌声')){ newThings.push('提尼泊尔的歌声'); newThingKeys.push(CX_KEYS['提尼泊尔的歌声']); }
    res.text=TT('exTalkTpl').replace('{t}',TT(tkKey));
  }
  res.newThings = newThings; res.newThingKeys = newThingKeys;
  if(newThingKeys.length) res.text += '<br>' + TT('exCodexTpl').replace('{n}', newThingKeys.map(function(k){ return TT(k); }).join(TT('exSep')));
  if(res.coin) S.coin+=res.coin;
  if(res.gem) S.gem+=res.gem;
  if(res.coin||res.gem) S.coinTotal=(S.coinTotal||0)+res.coin;
  /* 记录 */
  var rec={ t:Date.now(), place:p.name, placeKey:p.key, kind:res.kind, text:res.text,
            itemKey:res.itemKey||null, animalKey:(res.animal||{}).key||null, talkKey:res.talkKey||null, coin:res.coin||0, newItem:!!res.newItem };
  e.log.unshift(rec); if(e.log.length>20) e.log.length=20;
  /* 探索次数够了自动解锁下一个地点 */
  var unlocked=[];
  EXPLORE_PLACES.forEach(function(pl){
    if(e.places.indexOf(pl.id)<0){
      var info=exploreUnlockInfo(pl);
      if(info.canUnlock){ e.places.push(pl.id); unlocked.push(pl); }
    }
  });
  res.unlocked = unlocked;
  if(unlocked.length) res.text += '<br>' + TT('exUnlockedTpl').replace('{n}', unlocked.map(function(x){ return x.icon + ' ' + TT(x.key); }).join(TT('exSep')));
  /* 装饰：按次数 + 对应地点解锁 */
  var newDecos=[];
  for(var dk in EXPLORE_DECOS){
    var d=EXPLORE_DECOS[dk];
    if(!e.decos[dk] && e.count>=d.need && e.places.indexOf(d.place)>=0){ e.decos[dk]=1; newDecos.push(d); }
  }
  res.newDecos = newDecos;
  /* 联动成就 */
  if(e.count>=1) tryUnlock('explore1');
  if(e.count>=10) tryUnlock('explore10');
  if(e.count>=50) tryUnlock('explore50');
  var foundN=0; for(var fk in e.found) if(e.found[fk]>0) foundN++;
  if(foundN>=5) tryUnlock('collect5');
  if(foundN>=8) tryUnlock('collect10');   /* 目前图鉴共 8 件：收集 8 件也解锁“星空博物学家” */
  if(foundN>=exploreItemCount()) tryUnlock('collectAll');
  if(Object.keys(e.decos).length>=exploreDecoCount()) tryUnlock('exploreDeco');
  render();
  save();
  return res;
}
/* 找到的装饰显示在右上角（用文字图标，不依赖图片） */
function applyDecorVisual(){
  var box=$('decorShow'); if(!box) return;
  var e=exploreState();
  var keys=exploreDecoKeys().filter(function(k){ return !!e.decos[k]; });
  if(!keys.length){ box.textContent=''; box.style.display='none'; return; }
  box.textContent=keys.map(function(k){ return EXPLORE_DECOS[k].icon; }).join(' ');
  box.style.removeProperty('display');
  box.setAttribute('title',keys.map(function(k){ return TT(EXPLORE_DECOS[k].key); }).join(TT('exSep')));
}

/* ---------- 探索界面渲染 ---------- */
function renderExplore(){
  var e=exploreState();
  if($('exCoin')) $('exCoin').textContent=S.coin;
  if($('exGem')) $('exGem').textContent=S.gem;
  if($('exCount')) $('exCount').innerHTML=iconMarkup('compass')+' '+e.count;
  var box=$('exPlaces');
  if(box){
    box.innerHTML='';
    EXPLORE_PLACES.forEach(function(p){
      var unlocked=e.places.indexOf(p.id)>=0;
      var info=exploreUnlockInfo(p);
      var el=document.createElement('div');
      el.className='explace'+(unlocked?'':' locked')+(explorePlace===p.id?' on':'');
      var needPrev=(info.prev && e.places.indexOf(info.prev.id)<0);
      el.innerHTML='<span class="ico">'+iconMarkup(EXPLORE_PLACE_ICONS[p.id]||'compass')+'</span><div><div class="nm">'+TT(p.key)+(unlocked?'':' '+iconMarkup('lock'))+'</div>'+
        '<div class="st">'+(unlocked?TT(p.descKey):(TT('exNeedTpl').replace('{n}',p.need)+(needPrev?' '+TT('exNeedPrevTpl').replace('{n}',TT(info.prev.key)):'')))+'</div></div>';
      el.onclick=function(){
        if(unlocked){ explorePlace=p.id; click(); renderExplore(); }
        else if(exploreUnlock(p.id)){ explorePlace=p.id; renderExplore(); }
        else { say(TT('exNotYetTpl').replace('{n}',TT(p.key))); }
      };
      box.appendChild(el);
    });
  }
  if($('exProgress')){
    var e2=exploreState();
    var txt=T('exPlaces')+' '+e2.places.length+'/'+EXPLORE_PLACES.length+' · '+T('exCollect')+' '+Object.keys(e2.found).length+'/'+Object.keys(EXPLORE_ITEMS).length+' · '+T('exDeco')+' '+Object.keys(e2.decos).length+'/'+Object.keys(EXPLORE_DECOS).length;
    var q=exploreQuota();
    if(q.limited){
      var rms=Math.max(0, q.resetAt-Date.now()), rh=Math.floor(rms/3600000), rm=Math.floor(rms%3600000/60000);
      txt+='<br>'+iconMarkup('rocket')+' '+T('exQuota')+' '+q.left+'/'+CFG.expMax+(q.left<=0?' ('+T('exHours').replace('{h}',rh).replace('{m}',rm)+')':'');
    } else {
      txt+='<br>'+iconMarkup('rocket')+' '+T('exLimitOff');
    }
    $('exProgress').innerHTML=txt;
  }
  /* 次数用完后把“出发探索”按钮置灰 */
  var qNow=exploreQuota();
  if($('exGo')){
    $('exGo').disabled=!qNow.ok || S.stage==='egg';
    $('exGo').innerHTML=iconMarkup('rocket')+' '+htmlIcon(qNow.ok?T('goExplore'):('🚀 '+T('exExhausted').replace('{h}',Math.floor(Math.max(0,qNow.resetAt-Date.now())/3600000)))).replace(/^<svg[\s\S]*?<\/svg>\s*/,'');
  }
  renderExploreTab();
  applyDecorVisual();
  save();
}
function renderExploreTab(){
  var e=exploreState();
  ['Deco','Log'].forEach(function(t){
    var b=$('tab'+t); if(b) b.classList.toggle('on', exploreTab===t.toLowerCase());
    var p=$('exTab'+t); if(p) p.style.display=(exploreTab===t.toLowerCase())?'':'none';
  });
  if(exploreTab==='find') exploreTab='deco';
  if(exploreTab==='deco'){
    var deco=$('exTabDeco'); if(!deco) return;
    deco.innerHTML='';
    var grid=document.createElement('div'); grid.className='decos';
    for(var dk in EXPLORE_DECOS){
      var d=EXPLORE_DECOS[dk], has=!!e.decos[dk];
      var cell=document.createElement('div');
      cell.className='decor'+(has?'':' locked');
      cell.innerHTML='<span class="em">'+iconMarkup(has?(DECOR_ICONS[dk]||'unknown'):'lock')+'</span>'+(has?TT(d.key):TT('exNeedTpl').replace('{n}',d.need));
      grid.appendChild(cell);
    }
    deco.appendChild(grid);
    var note=document.createElement('div'); note.className='explore-hint';
    note.textContent=TT('exDecoNote');
    deco.appendChild(note);
  } else {
    var log=$('exTabLog'); if(!log) return;
    log.innerHTML='';
    var box=document.createElement('div'); box.className='exlog';
    if(!e.log.length) box.textContent=TT('exNoLog');
    else e.log.forEach(function(r){
      var d=document.createElement('div');
      var pn = r.placeKey ? TT(r.placeKey) : r.place;
      /* 记录按“事件类型 + 关键字段”重新按当前语言生成文字；老记录没有字段时退回保存的文字 */
      d.innerHTML='<span style="color:var(--dim);font-size:10.5px">'+new Date(r.t).toLocaleString()+' · '+pn+'</span><br>'+logEntryText(r);
      box.appendChild(d);
    });
    log.appendChild(box);
  }
}
/* ================= 图鉴（独立窗口） =================
   新事物：探索中遇到的生物/地点/对话关键词；未解锁时显示剪影
   收藏品：探索发现的 8 件物品；未解锁时显示剪影 */
var codexTab='things';
function renderCodex(){
  var e=exploreState();
  if($('cxProgress')) $('cxProgress').textContent=T('cxThings')+' '+codexCount()+'/'+codexTotal()+' · '+T('cxItems')+' '+Object.keys(e.found).length+'/'+Object.keys(EXPLORE_ITEMS).length;
  ['Things','Items'].forEach(function(t){
    var b=$('cxTab'+t); if(b){ b.classList.toggle('on', codexTab===t.toLowerCase()); b.onclick=function(){ click(); codexTab=t.toLowerCase(); renderCodex(); }; }
    var p=$('cx'+(t==='Things'?'Things':'Items')); if(p) p.style.display=(codexTab===t.toLowerCase())?'':'none';
  });
  if(codexTab==='things'){
    var box=$('cxThings'); if(!box) return;
    box.innerHTML='';
    CODEX_ITEMS.forEach(function(it){
      var got=!!(e.codex && e.codex[it.name]);
      var card=document.createElement('div');
      card.className='itemcard cxcard'+(got?'':' locked');
      var icon=document.createElement('div'); icon.className='pic cxpic';
      icon.innerHTML=iconMarkup(got?CODEX_ARCHIVE[it.name]||'unknown':'unknown','codex-card-glyph');
      var nm=document.createElement('div'); nm.className='nm'; nm.textContent=got?TT(CX_KEYS[it.name]):TT('cxLocked');
      var st=document.createElement('div'); st.className='cnt'; st.textContent=got?T('cxMet'):T('cxLocked');
      card.appendChild(icon); card.appendChild(nm); card.appendChild(st);
      box.appendChild(card);
    });
  } else {
    var box2=$('cxItems'); if(!box2) return;
    box2.innerHTML='';
    for(var k in EXPLORE_ITEMS){
      var it2=EXPLORE_ITEMS[k], got2=e.found[k]>0;
      var card2=document.createElement('div');
      card2.className='itemcard cxcard'+(got2?'':' locked');
      var icon2=document.createElement('div'); icon2.className='pic cxpic';
      icon2.innerHTML=iconMarkup(got2?EXPLORE_ITEMS[k].svg||ICON_PATHS[it2.icon]||'unknown':'unknown','codex-card-glyph');
      var nm2=document.createElement('div'); nm2.className='nm'; nm2.textContent=got2?TT(it2.key):TT('cxLocked');
      var st2=document.createElement('div'); st2.className='cnt'; st2.textContent=got2?('×'+e.found[k]):(TT('exFoundInTpl').replace('{p}',TT(explorePlaceById(it2.place).key)));
      card2.appendChild(icon2); card2.appendChild(nm2); card2.appendChild(st2);
      box2.appendChild(card2);
    }
  }
  syncCodexBadge();
  save();
}
function syncCodexBadge(){
  var b=$('codexBadge'); if(!b) return;
  var e=exploreState();
  var n=e.codexNew||0;
  b.textContent=n>99?'99+':String(n);
  b.classList.toggle('on', n>0);
}
function openCodex(tab){
  click();
  codexTab=tab||codexTab||'things';
  var e=exploreState();
  e.codexNew=0; save();
  revealRoot($('mCodex'));
  renderCodex();
}
function closeCodex(){
  setRootVisible('mCodex',false);
}
/* 探索记录文字：按当前语言重新生成（r.itemKey / r.animalKey / r.talkKey 保存了关键字段） */
function logEntryText(r){
  if(!r) return '';
  var pn=TT(r.placeKey || 'place_orion');
  if(r.kind==='find' && r.itemKey){
    var it=EXPLORE_ITEMS[r.itemKey]; if(!it) return r.text||'';
    return r.newItem ? TT('exFoundTpl').replace('{p}',pn).replace('{n}',TT(it.key)).replace('{r}',r.coin||it.reward)
                     : TT('exFoundAgainTpl').replace('{n}',TT(it.key)).replace('{r}',r.coin||Math.max(5,Math.round(it.reward/2)));
  }
  if(r.kind==='coin') return TT('exCoinTpl').replace('{p}',pn).replace('{g}',r.coin||0);
  if(r.kind==='animal' && r.animalKey) return TT('exAnimalTpl').replace('{p}',pn).replace('{a}',TT(r.animalKey));
  if(r.kind==='talk' && r.talkKey) return TT('exTalkTpl').replace('{t}',TT(r.talkKey));
  return r.text||'';
}
/* 关闭商店时收起展开的卡片，下次打开从干净状态开始 */
function collapseShop(){
  shopOpenId=null;
  shopQty={};
}

function checkLevel(){
  while(S.lv<CFG.maxLv && S.aff>=CFG.need(S.lv+1)){
    S.aff-=CFG.need(S.lv+1); S.lv++;
    if(S.lv===4) setTimeout(function(){ say(T('adultUp')); },500);
  }
  if(S.lv===CFG.maxLv) S.aff=Math.min(S.aff,CFG.need(CFG.maxLv));
}


/* ================= 台词（长句优先） ================= */
var RULES = [];
function R(keys, baby, adult){ RULES.push({keys:keys, baby:baby, adult:adult}); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

R(['妙脆角'], ['我特别想吃妙脆角。'], ['因为我不是猫:)','妙脆角听起来很好吃']);
R(['吃了我','会不会吃我'], ['胡说八道！只有你的手指头才好舔。'], ['放心，我不会吃你。但我好奇你的味道']);
R(['尝一口试试'], null, ['不得了，人类的味道像没洗的臭袜子']);
R(['多少岁','年龄'], ['我年纪小，不要说！'], ['我年轻时，地球还没有诞生']);
R(['有钱','富有'], ['你有钱？那我岂不是能吃的更多噻？'], ['如此之多的财富']);
R(['捡破烂'], ['这只是我一个癖好！'], ['我不捡，你看什么呀？','我不当浩辰，你看什么呀？','你个臭乐乐，咋看到我捡破烂的？']);
R(['棍母'], ['你说的什么啊？'], ['你说的什么啊？']);
R(['阿米诺斯'], ['你骂了我？我真的蓝瘦香菇了。'], ['神马都是浮云啊，我居然被主人给骂了']);
R(['bad apple'], ['我才不想吃坏苹果。'], ['我跟你这么久，原来你是车万人啊(doge)']);
R(['小胡子'], null, null); // 单独处理
R(['提建国'], ['这是我爸的名字，我不跟你玩了~'], ['这是我爸的名字，我不跟你玩了~']);
R(['你只是怕'], ['这谁不怕？'], ['这谁不怕？']);
R(['配了你'], ['配了我干什么？','你想干啥子。'], ['我真怀疑你有点说法了','你个扎啤，这么贪是吧','666是不是魔了','我可不想让某人配了我']);
R(['松哥纳尔瑞特'], null, ['请输入文本','这不该溜子吗？']);
R(['67'], null, ['SIX SEVEN！！！','刘夫妻小子正在与刘琦先生矛盾']);
R(['verity','巴拉迪','维里帝'], null, ['嘿，我是我，我是巴拉迪']);
R(['发呆'], ['我没在发呆！','因为那边有流星啊','居然有点看上头了。'], ['芜湖，居然想过头了','我正沉浸自己的幻想里呢，结果被你打断','我正在看旁边的流星呢']);
R(['卡哇伊','可爱','漂亮','beautiful','cute'], ['我本来就是啊。'], ['我本来就是啊。']);
R(['不知道'], ['不知道是什么？能吃吗？'], ['不知道也是一种答案。']);
R(['蓝蓝路','高龄化'], ['这个是什么？'], ['谁把祖教大人给请过来了？']);
R(['上下床'], ['别压坏我的床！'], ['你可别把床压坏了，你这一肘下去床不破谁破？']);
R(['微笑着面对','奥利给','消除恐惧'], ['坚持才是胜利，加油！奥利给！'], ['坚持才是胜利，加油！奥利给！']);
R(['汉堡','生菜和肉饼'], ['欢迎沃利大爷，我们的「巨无霸套餐」绝对会让您满意的！'], ['欢迎沃利大爷，我们的「巨无霸套餐」绝对会让您满意的！']);
R(['病名为爱'], ['我已经认不出爱这个字了！'], ['我已经认不出爱这个字了！']);
R(['韦一敏'], ['韦一敏是谁？我根本不认识这个…'], ['韦一敏？这是你的名字吗？']);
R(['两年半'], ['暗藏玄鸡是吧？'], ['暗藏玄鸡是吧？']);
R(['死亡笔记'], ['恳求L不要写我的冥字！'], ['恳求L不要写我的冥字！']);
R(['吴家村'], ['根本没有这样子的村。'], ['根本没有这样子的村。']);
R(['114514'], ['为什么会有味道啊。'], ['好臭啊（首）']);
R(['收集癖'], ['那只是我随手捡的。'], ['那只是我随手捡的。']);
R(['喜欢','爱'], ['嗯？'], ['人类有点麻烦，但也还可以。']);
R(['吃饭','饿'], null, 'HUNGER');
R(['摘下面具','覆如薄冰','真容','伤感'], ['嘉豪，你可别装很伤感'], ['嘉豪，你可别装很伤感']);

var MEME_IDS = {0:0};
/* 设计3 新增台词仅用于“识别”，在旧版已有规则之后加入 */
function R2(keys, baby, adult){ RULES.push({keys:keys, baby:baby, adult:adult, _new:true}); }
R2(['妈妈','老妈'], ['谁是你妈妈呀','我才不是你妈','我才不认得呢'], ['哪来的瓦学弟？','打瓦的','我看你是饿坏了','行，别叫我老妈','我都跑这儿了，怎么还有瓦学弟']);
R2(['爸爸','老爸'], ['谁是你爸爸呀','我才不是你爸','我还年纪小呢'], ['诶，龟儿子','行啊，都叫我爸来了','诶~']);
R2(['画画','画图','绘画'], ['我想尝试去画星空，可就是画的一团糟','你画的好厉害，可以给我看看吗？','我想啊，画画肯定要花更多的时间去思考怎么去画','画画是一件很废手废脑子的事。'], ['画画也是一种美术','画画是时间和身体为代价的','你画画画的好？那就给我看看吧']);
R2(['音乐','歌','听歌','BGM','bgm','music','Music'], ['嗯，对的，这首是真的好听！','把你的苦情歌给换掉吧','那你能不能哼一下歌？','我好想听音乐。'], ['把苦情歌换成播客吧，免得天天心情很差','你有过只要一天不听音乐就难受一整天吗？','网上一些音乐，看似很多人听，实则不好听且流水线','别放伤感歌，不然你自己听着难受，我也难受']);
R2(['坎尔比肯','KanelbiKen'], ['嘘！你刚才说的什么？','别说啊，这可是所有人都不敢读的','这玩意连图书馆记录了留下来的就只有恐惧','你还好没大声叫'], ['嘘！你刚才说的什么？','别说啊，这可是所有人都不敢读的','这玩意连图书馆记录了留下来的就只有恐惧','你还好没大声叫']);
var randBaby=['我梦到星星了。','那边好亮。','你手好暖。','星星…在动。','抱抱？'];
var randAdult=['我的翅膀很好摸，你要摸吗？','人类，你想看看星云吗？','猎户座今晚很安静。','我的星云又亮了一点。','那只是我随手捡的。'];

/* 按触发词长度排序（长句优先）；同长度时旧规则优先，其次按“识别”顺序 */
function ruleLen(r){ var m=0; r.keys.forEach(function(k){ if(k.length>m) m=k.length; }); return m; }
RULES.forEach(function(r,i){ r._i=i; });
RULES = RULES.slice().sort(function(a,b){
  var la=ruleLen(a), lb=ruleLen(b);
  if(lb!==la) return lb-la;
  var an=a._new?1:0, bn=b._new?1:0;
  if(an!==bn) return an-bn;
  return a._i-b._i;
});

function chatReply(raw){
  if(S.stage==='egg') return;
  var t=(raw||'').trim();
  if(!t){ say('…？'); return; }
  var adm = S.lv>=4;
  pushLog('me', t);
  function reply(msg){ say(msg, {chat:true}); }

  /* 雨爱彩蛋 */
  if(t.indexOf('雨爱')>=0){
    click();
    if(musicOn){
      stopAll(); rainSfx.currentTime=0; rainSfx.play().catch(function(){}); playing='rain';
      setTimeout(function(){
        try{ rainSfx.pause(); rainSfx.currentTime=0; }catch(e){}
        if(musicOn) play('bgm');
      }, CFG.rainSec*1000);
    }
    reply('🎵 ……');
    return;
  }

  /* 小胡子单独判断 */
  if(t.indexOf('小胡子')>=0){
    click();
    if(/你知道|你知道吗/.test(t)) reply('那位落榜的美术生？');
    else reply(adm?'小部分人类有时候为了颜值，去除了这个':'胡子不就是人类身上的特征嘛。');
    return;
  }

  /* 长句优先走规则 */
  for(var i=0;i<RULES.length;i++){
    var r=RULES[i], hit=false;
    for(var j=0;j<r.keys.length;j++){
      if(t.indexOf(r.keys[j])>=0){ hit=true; break; }
    }
    if(!hit) continue;

    /* 吃饭/饿：看饥饿 */
    if(r.adult==='HUNGER'){
      if(S.hunger<=30) reply('救命吧，我快饿成饿死鬼了~已经在地府里求饭吃了');
      else reply('吃饭？老子还撑着呢。');
      click(); return;
    }

    var out = adm ? r.adult : r.baby;
    if(!out) out = adm ? r.baby : r.adult;
    if(!out) continue;
    click();
    reply(Array.isArray(out) ? pick(out) : out);

    /* 梗类解锁 */
    if(/蓝蓝路|高龄化|汉堡|韦一敏/.test(t)) tryUnlock('meme');
    if(/摘下面具|覆如薄冰|真容|伤感/.test(t)) tryUnlock('emo');
    render(); return;
  }

  /* 方言 */
  if(/整啥|干啥呢|咋个|啥子|唔使|唔知|恁|俺们|巴适/.test(t)){
    click(); reply('你讲方言的啊？'); tryUnlock('dialect'); render(); return;
  }

  click();
  reply(pick(adm?randAdult:randBaby));
  render();
}

/* ================= Verity 彩蛋 =================
   Scratch 积木式行为：
     当角色被点击 -> 重复执行：如果碰到鼠标指针 -> 移动到鼠标指针
     维里帝出现一次之后再也不会出现（无论如何）
   · 点一下 slap 小人，它就跟着鼠标指针/手指走，碰到维里帝就把它打飞；
   · 不点它、鼠标也没碰到它时，它会慢慢朝维里帝飘过去；
   · 维里帝只在第一次出现，之后不会再出现（哪怕没打中，或页面关掉再开）。 */
var VERITY_ONCE_KEY='tiniber_verity_seen';
var vActive=false, vTimer=null, vAuto=null, vShown=false;
function veritySeen(){
  if(vShown) return true;
  try{ if(localStorage.getItem(VERITY_ONCE_KEY)==='1'){ vShown=true; return true; } }catch(e){}
  return false;
}
function markVeritySeen(){
  vShown=true;
  try{ localStorage.setItem(VERITY_ONCE_KEY,'1'); }catch(e){}
}
/* 下一次可能出现的随机时间（5~9 分钟），每 3 秒心跳检查一次 */
var nextChance=0;
function scheduleVerity(){
  nextChance = Date.now() + 5*60*1000 + Math.random()*4*60*1000;
}
function trySpawnVerity(){
  if(vActive || veritySeen() || S.stage==='egg') return;
  if(Date.now() > nextChance){
    if(Math.random() < 0.15) spawnVerity();
    else scheduleVerity();
  }
}

/* 把 verityEl 居中放到某个坐标（像素，相对舞台） */
function placeVerity(x,y){
  var st=$('stage'); if(!st) return;
  var sw=st.clientWidth, sh=st.clientHeight;
  var w=verityEl.offsetWidth || sw*0.14, h=verityEl.offsetHeight || w;
  verityEl.style.left=Math.max(0, Math.min(sw-w, x-w/2))+'px';
  verityEl.style.top =Math.max(0, Math.min(sh-h, y-h/2))+'px';
}
/* 让 verityEl 回到默认位置（每次出现前重置） */
function resetVerityStyle(){
  verityEl.className='verity';
  verityEl.style.left='6%'; verityEl.style.top='42%';
  verityEl.style.transition=''; verityEl.style.opacity='1';
  verityEl.style.display='none';
}
/* 把 Verity 摆到舞台中央附近（上下左右留点边）——用舞台的像素坐标，不依赖 offsetTop */
function placeVerityDefault(){
  var st=$('stage'); if(!st) return;
  var sw=st.clientWidth||300, sh=st.clientHeight||400;
  var x=sw*0.5, y=sh*0.45;
  placeVerity(x,y);
}
function spawnVerity(){
  if(vActive || veritySeen()) return;           /* 一辈子只出现一次 */
  vActive=true;
  markVeritySeen();
  slapPicked=false;
  resetVerityStyle();
  verityEl.src = CFG.verity.img;
  verityEl.style.display='block';
  blip(vSfx);
  placeVerityDefault();

  /* slap 出现在舞台偏右下的位置 */
  slapEl.src = CFG.verity.slap;
  slapEl.className='slap show';
  slapEl.style.left='70%'; slapEl.style.top='68%';

  /* 15 秒没打中，自己飞走（之后再也不会出现） */
  clearTimeout(vAuto);
  vAuto = setTimeout(function(){
    if(vActive) endVerity(false);
  }, 15000);
}

function endVerity(hit){
  if(!vActive) return;
  vActive=false;
  slapPicked=false;
  clearTimeout(vAuto);
  slapEl.className='slap';
  slapEl.style.display='none';
  slapEl.style.transform='';
  slapEl.style.left='34%'; slapEl.style.top='62%';

  if(hit){
    verityEl.src = CFG.verity.hit;
    blip(hitSfx); blip(flySfx);
    verityEl.classList.add('fly');
    setTimeout(function(){
      resetVerityStyle(); verityEl.style.display='none';
    }, 850);
  } else {
    verityEl.style.transition='opacity .35s';
    verityEl.style.opacity='0';
    setTimeout(function(){
      resetVerityStyle(); verityEl.style.display='none';
    }, 360);
  }
}

/* ---------- slap 的角色脚本 ----------
   `slapFollow` 相当于“当角色被点击”这个积木的开关：
   只有点过 slap 之后才进入下面的“重复执行”，才会真正执行“如果碰到鼠标指针 -> 移动到鼠标指针”。
   （如果一直没人碰它，就让它自己慢慢飘向维里帝，保证还能玩。） */
var slapPicked=false;
var pointer={ x:null, y:null, has:false };
function SlapSprite_mousePos(){
  if(!pointer.has) return null;
  return { x:pointer.x, y:pointer.y };
}
function SlapSprite_touchingMouse(){
  var m=SlapSprite_mousePos(); if(!m) return false;
  var s=slapEl.getBoundingClientRect();
  return m.x>=s.left && m.x<=s.right && m.y>=s.top && m.y<=s.bottom;
}
function SlapSprite_moveToMouse(){
  var m=SlapSprite_mousePos(); if(!m) return;
  /* slapEl 用 left/top 的百分比定位，这里换算成像素位置 */
  var st=$('stage'), sr=st.getBoundingClientRect();
  slapEl.style.left=(m.x-sr.left)+'px';
  slapEl.style.top =(m.y-sr.top )+'px';
}
function SlapSprite_touchingVerity(){
  var s=slapEl.getBoundingClientRect(), v=verityEl.getBoundingClientRect();
  return s.left < v.right && s.right > v.left && s.top < v.bottom && s.bottom > v.top;
}
function SlapSprite_goToVerity(dt){
  /* 没人点它时，朝维里帝慢慢飘 */
  var st=$('stage'); if(!st) return;
  var s=slapEl.getBoundingClientRect(), v=verityEl.getBoundingClientRect();
  var sr=st.getBoundingClientRect();
  var tx=v.left+v.width/2, ty=v.top+v.height/2;
  var cx=s.left+s.width/2, cy=s.top+s.height/2;
  /* 注意：getBoundingClientRect 的 left/top 是 slap 左上角，不是中心——两者都用左上角算 */
  var dx=tx-s.left, dy=ty-s.top, d=Math.hypot(dx,dy)||1;
  var step=Math.min(d, 90*dt);          /* 约 90px/秒 */
  slapEl.style.left=(s.left-sr.left+dx/d*step)+'px';
  slapEl.style.top =(s.top -sr.top +dy/d*step)+'px';
}
function SlapSprite_tick(){
  if(!vActive){ slapPicked=false; return; }
  /* 当角色被点击 -> 重复执行：
       如果碰到鼠标指针 那么 移动到鼠标指针
       否则（没碰到指针）就慢慢飘向维里帝
     没点过它时也慢慢飘，保证 15 秒内能玩上 */
  if(slapPicked && pointer.has && SlapSprite_touchingMouse()){
    SlapSprite_moveToMouse();
  } else {
    SlapSprite_goToVerity(0.05);
  }
  /* 如果碰到维里帝 -> 打飞 */
  if(SlapSprite_touchingVerity()) endVerity(true);
}
var slapTimer=setInterval(SlapSprite_tick, 50);

/* “当角色被点击”：点 slap 后它就会跟着指针/手指走 */
function slapPickedBy(e){
  if(!vActive) return;
  slapPicked=true;
  slapTrackPointer(e);
  e.preventDefault();
}
slapEl.addEventListener('pointerdown', slapPickedBy);
slapEl.addEventListener('mousedown', slapPickedBy);
slapEl.addEventListener('touchstart', slapPickedBy, {passive:false});
/* 记录鼠标指针 / 手指位置（用 pointermove 同时覆盖鼠标和触摸） */
function slapTrackPointer(e){
  var t = e.touches ? e.touches[0] : e;
  if(!t) return;
  pointer.x=t.clientX; pointer.y=t.clientY; pointer.has=true;
}
document.addEventListener('pointermove', slapTrackPointer);
document.addEventListener('pointerdown', slapTrackPointer);
document.addEventListener('mousemove', slapTrackPointer);
document.addEventListener('mousedown', slapTrackPointer);
document.addEventListener('touchmove', slapTrackPointer, {passive:true});
document.addEventListener('touchstart', slapTrackPointer, {passive:true});

/* ================= 面板 ================= */
function renderAch(){
  var h='';
  ACH.forEach(function(a){
    var got=!!S.ach[a.id];
    h+='<div class="ach'+(got?'':' locked')+'">'+
       '<div class="ic">'+iconMarkup(got?'medal':'lockAch')+'</div>'+
       '<div class="txt"><div class="nm">'+a.name+(got?'':' '+T('unlocked'))+'</div>'+
       '<div class="ds">'+a.desc+'</div>'+
       '<div class="ds ach-raw">'+a.raw+'</div></div></div>';
  });
  $('achList').innerHTML=h;
}
renderAch();

function renderRadio(){
  var box=$('radioList');
  var h='<div class="row" id="rStop"><span>'+iconMarkup('stop')+' '+T('stopPlay').replace(/^[⏹\s]+/,'')+'</span><span>'+(playing==='radio'?'播放中':'')+'</span></div>';
  CFG.radioNames.forEach(function(n,i){
    var on=(playing==='radio' && radioIdx===i);
    h+='<div class="row rad'+(on?' active':'')+'" data-i="'+i+'"><span>'+(i+1)+'. '+n+'</span><span>'+(on?'▶':'')+'</span></div>';
  });
  box.innerHTML=h;
  box.querySelector('#rStop').onclick=function(){ click(); rad.pause(); playing=null; renderRadio(); };
  box.querySelectorAll('.rad').forEach(function(el){
    el.onclick=function(){
      click();
      radioIdx=parseInt(el.dataset.i);
      rad.src=CFG.radio[radioIdx];
      if(musicOn){ stopAll(); try{rad.play().catch(function(){});}catch(e){} playing='radio'; }
      renderRadio();
    };
  });
}

/* ================= 设置面板 ================= */
/* 小猫造型文件：cat_happy.png=笑脸，cat_surprise.png=惊讶（页面内嵌数据见 CFG.catGem/catCoin） */
var catSrc=['happy','surprise'], catIdx=0, catTimer=null;
function bindToggle(el,get,set){
  el.classList.toggle('on',get());
  el.onclick=function(){ click(); set(!get()); el.classList.toggle('on',get()); save(); };
}

var catBusy=false;
/* 小猫造型数据：CFG.catHappy = cat_happy.png（笑脸），CFG.catSurprise = cat_surprise.png（惊讶）
   未点击时显示 cat_surprise；点击 → cat_happy；200ms 后 → cat_surprise */
if(!CFG.catHappy){ CFG.catHappy = CFG.catGem; }
if(!CFG.catSurprise){ CFG.catSurprise = CFG.catCoin; }
function initCat(){
  var c=$('cat');
  c.src = CFG.catSurprise;       /* 默认（未点击）：cat_surprise */
  c.onclick=function(){
    if(catBusy) return;
    catBusy=true;
    blip(meowSfx);
    c.src = CFG.catHappy;        /* 点击：cat_happy */
    setTimeout(function(){
      c.src = CFG.catSurprise;   /* 200ms 后：cat_surprise */
      catBusy=false;
    }, 200);
  };
}

/* ================= 语言应用 ================= */
function applyLang(){
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(function(el){
    var key=el.getAttribute('data-i18n');
    if(!el.hasAttribute('data-i18n-text')){
      el.setAttribute('data-i18n-text',el.textContent);
      el.setAttribute('data-i18n-aria',el.getAttribute('aria-label') || (key==='theme'?'':el.textContent));
    }
    var fallback=el.getAttribute('data-i18n-text') || key;
    var label=(UI[LANG] && UI[LANG][key]) ? UI[LANG][key] : fallback;
    if(el.querySelector('svg')) iconTextIdentity(el,key,label);
    else el.innerHTML=htmlIcon(label);
    var aria=el.getAttribute('data-i18n-aria');
    if(aria) el.setAttribute('aria-label',aria);
  });
  var deviceCopy=uiDevice();
  ['title','hint'].forEach(function(k){var el=$('device'+k[0].toUpperCase()+k.slice(1));if(el)el.textContent=deviceCopy[k];});
  document.querySelectorAll('[data-device-choice]').forEach(function(b){var k=b.getAttribute('data-device-choice');var el=b.querySelector('[data-device-label]');if(el)el.textContent=deviceCopy[k];var note=b.querySelector('[data-device-hint]');if(note)note.textContent=deviceCopy[k+'Note'];b.setAttribute('aria-label',deviceCopy[k]);});
  $('deviceSel').textContent=deviceCopy.device;
  syncDevice();
  document.title=T('title');
  $('langCur').textContent = (savedLang()==='auto') ? T('follow') : LANG_NAMES[LANG];
  if($('chatInput'))$('chatInput').placeholder=document.documentElement.classList.contains('device-wide')?'请输入文本':T('inputPh');
  document.querySelectorAll('.logcard h3 span[data-i18n], .helpcard h3 span[data-i18n]').forEach(function(el){ el.textContent=T(el.getAttribute('data-i18n')); });
  renderLangMenu();
  renderHelps();
  renderLog();
  renderOc();
  if($('cxHint')) $('cxHint').textContent=T('cxTip');
  if($('hudAllLevel'))$('hudAllLevel').innerHTML=iconMarkup('level-glyph')+' '+T('hudAllLevel').replace('{level}',S.lv).replace('{stage}',S.lv>=4?T('levelAdult'):T('levelBaby'));
  iconText($('lvl'),$('lvl').textContent);
  iconText($('namebar'),$('namebar').textContent);
  if($('cxHint')) iconText($('cxHint'),T('cxTip'));
  var arrow=$('ocArrow'); if(arrow&&arrow.querySelector('svg'))arrow.innerHTML=iconMarkup(arrow.dataset.open==='1'?'chevron-down':'chevron');
  if($('decorShow')) applyDecorVisual();
  render();
  /* 切换语言后，商店/背包/探索/图鉴的卡片文字也跟着换语言（即使弹窗开着） */
  try{ if($('mShop') && $('mShop').classList.contains('on')){ renderShopKeepingOpen(); } }catch(e){}
  try{ if($('mBag') && $('mBag').classList.contains('on')) renderBag(); }catch(e){}
  try{ if($('mExplore') && $('mExplore').classList.contains('on')) renderExplore(); }catch(e){}
  try{ if($('mCodex') && $('mCodex').classList.contains('on')) renderCodex(); }catch(e){}
}
/* 如果探索窗口正开着，切换语言后也刷新一下它的标题/说明文字 */
function refreshExploreUI(){
  if(typeof renderExplore==='function' && $('mExplore') && $('mExplore').classList.contains('on')){ try{ renderExplore(); }catch(e){} }
}
/* 投稿 OC 区块文字（语言切换时刷新） */
function renderOc(){
  var box=$('ocBox'); if(!box) return;
  var r=box.querySelector('.ocrules');
  if(r) r.textContent=T('ocRules');
  var m=box.querySelector('.ocmaintag'); if(m) m.textContent=T('ocMain')+':';
  var b=box.querySelector('.ocbackuptag'); if(b) b.textContent=T('ocBackup')+':';
  var h=box.querySelector('.occopyhint'); if(h) h.textContent=T('ocCopyHint');
}
function renderLangMenu(){
  var box=$('langSel'); if(!box) return;
  var cur=savedLang();
  var h='<div data-l="auto" class="'+(cur==='auto'?'cur':'')+'">'+iconMarkup('globe')+' '+T('follow')+'</div>';
  LANGS.forEach(function(l){
    h+='<div data-l="'+l+'" class="'+(cur===l?'cur':'')+'">'+(l===LANG?iconMarkup('active-check')+' ':'')+LANG_NAMES[l]+'</div>';
  });
  box.innerHTML=h;
  box.querySelectorAll('div[data-l]').forEach(function(el){
    el.onclick=function(){
      click();
      var v=el.getAttribute('data-l');
      LANG=resolveLang(v);
      applyLang();
      try{ localStorage.setItem(LANG_KEY, v); }catch(e){}
      setRootVisible(box,false);
    };
  });
}

/* ================= 帮助 ================= */
var HELP_ITEMS=[
  {g:'一、存档', q:'我如何把存档保存下来？', a:'先点击设置，往下滑，找到导出存档。把一大串代码复制下来，然后找个文件管理。创造一个txt，把这串代码粘贴到文本里。如果你有一个新存档，请别把旧存档给替换下去，在下面添加一个新存档的代码'},
  {g:'一、存档', q:'我的存档丢失了，且没复制！', a:'丢失存档毫无办法，你可以试着把网页文件改成以前的数据。根据你自己的记忆来更改'},
  {g:'一、存档', q:'为什么退出浏览器，存档就没了？', a:'本地文件的localStorage是跟着浏览器的。在一个网站里玩游戏，是避免不了丢存档的风险。所以在网站玩的时候，一定要在退出前复制或者下载下载Json'},
  {g:'一、存档', q:'为什么导入文本，还是格式错误？', a:'查看有些地方是不是出错了？如果没问题的话，是真的没法救回来了。但没关系，我们之后会写上网站。这个网站会提供给你网页文件'},
  {g:'二、货币', q:'钻石如何获得？', a:'通过抚摸龙和成就来获得，但抚摸几率很小。其他获得方法稍等添加'},
  {g:'二、货币', q:'金币如何获得？', a:'通过抚摸龙和成就来获得，而且每升1级，获得金币的数量越多'},
  {g:'三、龙', q:'关于饥饿值', a:'饥饿值的初始数值有60值，喂一次增加20点，且增加亲密度。饥饿值清空了也不会有什么事'},
  {g:'三、龙', q:'关于亲密度', a:'亲密度最开始只有0/100。随着等级越来越高，需要的亲密度上限越来越高直到4级。亲密值最高上限就是0/200'},
  {g:'三、龙', q:'亲密值怎么增加？', a:'花钱喂食或者抚摸'},
  {g:'三、龙', q:'关于等级', a:'龙最初的时候是一颗蛋，点击就可以孵化。成年需要4级，最高75级'},
  {g:'四、关于游戏', q:'收音机有什么用？', a:'播放音乐的'},
  {g:'四、关于游戏', q:'聊天有什么用？', a:'跟龙聊天的，用来驱散你的无聊'},
  {g:'四、关于游戏', q:'商店和背包怎么用？', a:'左上角的商店图标可以用金币买水果：苹果50金币（+20饱食 +20好感）、橘子100金币（+30饱食 +25好感）、香蕉200金币（+50饱食 +50好感）。买到的水果会放进右上角的背包，点背包里的“喂食”就能喂给龙。'},
  {g:'五、遇到其他问题', q:'为什么显示缺图？', a:'没有把文件和照片以及音频放在同一个文件夹里'},
  {g:'五、遇到其他问题', q:'把文件和照片放在同一个文件夹里，怎么还是显示缺图？', a:'因为大部分手机的浏览器为了安全起见，所以不是file://来打开的。只能内嵌，或者用电脑打开'},
  {g:'六、探索', q:'怎么解锁新地点？', a:'点下方的“🔭 探索”按钮。初始只有猎户座；探索 10 次解锁星云海，30 次解锁月光领域，60 次解锁远古星域（要按顺序解锁）。'},
  {g:'六、探索', q:'探索能得到什么？', a:'每次探索随机遇到星星、星云碎片、神秘生物或提尼泊尔的专属对话，可能获得金币、钻石、收藏品；收藏品收进图鉴，重复发现会给少量金币；探索次数够了还会解锁装饰，装饰会显示在龙舞台的右上角。'},
  {g:'六、探索', q:'图鉴是什么？', a:'下方“📖 图鉴”按钮，能看到已经发现的收藏品和它们的发现地点。'}
];
function renderHelps(){
  var box=$('helpList'); if(!box) return;
  var h='', lastG='';
  HELP_ITEMS.forEach(function(it, i){
    if(it.g!==lastG){ h+='<div style="font-size:12px;color:#8f89c8;margin:10px 0 4px">'+it.g+'</div>'; lastG=it.g; }
    h+='<div class="helpitem" data-i="'+i+'"><div class="q">'+it.q+'</div><div class="a"></div></div>';
  });
  box.innerHTML=h;
  var items=box.querySelectorAll('.helpitem');
  items.forEach(function(el){
    var i=parseInt(el.getAttribute('data-i'));
    el.querySelector('.a').innerHTML=htmlIcon(HELP_ITEMS[i].a);
    el.querySelector('.q').onclick=function(){ el.classList.toggle('open'); };
  });
}

/* ================= 事件绑定 ================= */
/* 投稿 OC：点开后展开邮箱与规则 */
$('btnOc').onclick=function(){
  click();
  var box=$('ocBox'); var open=box.style.display==='block';
  box.style.display=open?'none':'block';
  $('ocArrow').innerHTML=iconMarkup(open?'chevron':'chevron-down'); $('ocArrow').dataset.open=open?'1':'0';
};
/* 点邮箱直接复制（兼容 file:// 与剪贴板 API 不可用的环境） */
function bindOcMailCopy(){
  var mails=document.querySelectorAll('.ocmail');
  for(var i=0;i<mails.length;i++){
    (function(el){
      el.style.cursor='pointer';
      el.onclick=function(e){
        try{ e.stopPropagation(); }catch(err){}
        copyOcMail(el.textContent.trim());
      };
    })(mails[i]);
  }
}
bindOcMailCopy();
function copyOcMail(v){
  function done(){ say(T('copied')+' '+v); }
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(v).then(done).catch(function(){ fallback(); });
    } else fallback();
  }catch(e){ fallback(); }
  function fallback(){
    try{
      var ta=document.createElement('textarea');
      ta.value=v; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.left='-9999px'; ta.style.top='0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, v.length);
      var ok=document.execCommand('copy');
      ta.remove();
      if(ok) done(); else say(T('copyFail'));
    }catch(e){ say(T('copyFail')); }
  }
}
dragon.addEventListener('click', function(){
  if(S.stage==='egg') hatch(); else pet();
});
$('btnPet').onclick=pet;
$('btnFeed').onclick=feed;
function toggleChatPanel(){
  click();
  var chat=$('chatbox');
  if(chat.classList.contains('on')){ setRootVisible(chat,false); return; }
  revealRoot(chat);
}
$('btnChat').onclick=toggleChatPanel;
$('sendBtn').onclick=function(){ var i=$('chatInput'); chatReply(i.value); i.value=''; };
$('chatInput').addEventListener('keydown',function(e){
  if(e.key==='Enter'){ chatReply(e.target.value); e.target.value=''; }
});
/* 激活按钮的原生 click 顺序：浏览器先分派 click，再调用 onclick。
   只在入口记录，避免内置或插件按鈕漏掉锚点；不会将输入框回填状态或改变数值。 */



/* ================= 键盘快捷键 =================
   E 抚摸 / F 喂食 / C 聊天 / R 收音机 / S 设置 / H 帮助 / A 成就
   焦点在输入框/文本域里时不触发（避免打字误触） */
document.addEventListener('keydown', function(e){
  var t=e.target||{};
  var tag=(t.tagName||'').toLowerCase();
  if(t.closest && t.closest('.modal[inert],.chatbox[inert]')) return;
  if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  var k=(e.key||'').toLowerCase();
  if(k==='e'){ if(S.stage==='egg') hatch(); else pet(); e.preventDefault(); }
  else if(k==='f'){ feed(); e.preventDefault(); }
  else if(k==='c'){ toggleChatPanel(); e.preventDefault(); }
  else if(k==='r'){ $('btnRadio').onclick(); e.preventDefault(); }
  else if(k==='s'){ $('btnSet').onclick(); e.preventDefault(); }
  else if(k==='h'){ $('helpBtn').onclick(); e.preventDefault(); }
  else if(k==='a'){ $('btnAch').onclick(); e.preventDefault(); }
});

document.querySelectorAll('[data-close]').forEach(function(el){
  el.onclick=function(){
    click(); var m=el.closest('.modal'); if(m) closeItemModal(el);
    var box=$('ocBox'); if(box) box.style.display='none';
    var ar=$('ocArrow'); if(ar) ar.textContent='▸';
  };
});
$('shopBtn').onclick=function(){
  try{ click(); closeCtxMenu(); }catch(e){}
  if(!$('mShop').classList.contains('on')) collapseShop();
  if($('mBag').classList.contains('on')) setRootVisible('mBag',false);
  revealRoot($('mShop'));
  renderShop(true);   /* 每次打开商店都重建一次卡片（收起全部） */
};
$('bagBtn').onclick=function(){
  try{ click(); closeCtxMenu(); }catch(e){}
  if($('mShop').classList.contains('on')) setRootVisible('mShop',false);
  openBag();                       /* 点开的这一刻红点就消失（并写进存档） */
  revealRoot($('mBag'));
  renderBag();
};
/* 关闭只改变退场类；保留事件、探索和背包状态，等动画后再失焦。 */
function closeItemModal(el){
  var m=el && el.closest ? el.closest('.modal') : null;
  if(!m) return;
  setRootVisible(m,false);
  if(m.id==='mShop') collapseShop();
  /* 关设置面板时把设置音乐换回主界面音乐（无论从哪条路径关闭） */
  if(m.id==='mSet' && playing==='settings') play('bgm');
}
/* 导入存档后：清掉存档里没有的新字段，再按新存档重新渲染探索/背包/装饰 */
function afterSaveLoaded(){
  var e=S.explore;
  if(!e || typeof e!=='object' || typeof e.count!=='number' || !Array.isArray(e.places) || !e.found || !e.decos || !Array.isArray(e.log)){
    S.explore = defaultState().explore;
  }
  S.bag = (S.bag && typeof S.bag==='object') ? S.bag : {};
  S.bagNew = (typeof S.bagNew==='number' && S.bagNew>0) ? S.bagNew : 0;
  S.items = (S.items && typeof S.items==='object') ? S.items : {};
  if(!S.itemFx || typeof S.itemFx!=='object' || typeof S.itemFx.active==='undefined' || typeof S.itemFx.nextAt!=='number'){
    S.itemFx = { active:null, nextAt:0 };
  }
  /* 玩家版导入旧文件也不能恢复开发者开关。 */
  if(!isDevBuild()){ S.devPetLimit=false; S.devExpLimit=true; S.devG1=null; S.devG10=null; }
  S.expCount = (typeof S.expCount==='number' && S.expCount>0) ? S.expCount : 0;
  S.expResetAt = (typeof S.expResetAt==='number') ? S.expResetAt : 0;
  if(typeof explorePlace!=='undefined') explorePlace=null;
  if(typeof renderExplore==='function' && $('mExplore') && $('mExplore').classList.contains('on')){ try{ renderExplore(); }catch(err){} }
  if(typeof applyDecorVisual==='function') applyDecorVisual();
  if(typeof syncBagBadge==='function') syncBagBadge();
  if(typeof refreshItemUI==='function') refreshItemUI();
}

$('btnSet').onclick=function(){
  click(); revealRoot($('mSet')); $('saveArea').style.display='none';
  $('btnDl').style.display='none'; $('btnFileImport').style.display='none';
  setRootVisible('langSel',false);
  $('ocBox').style.display='none'; $('ocArrow').innerHTML=iconMarkup('chevron');
  if(playing!=='settings') play('settings');
};
$('mSet').addEventListener('click',function(e){
  var hit=(e.target && e.target.closest) ? e.target.closest('[data-close]') : null;
  if(e.target.id==='mSet' || hit){
    if(playing==='settings') play('bgm');
  }
});
/* 语言下拉 */
$('langCur').onclick=function(e){
  e.stopPropagation();
  click();
  var box=$('langSel');
  if(box.classList.contains('on')) setRootVisible(box,false);
  else revealRoot(box);
};
document.addEventListener('click', function(e){
  var box=$('langSel');
  if(box.classList.contains('on') && !box.contains(e.target) && e.target!==$('langCur') && !(box.classList.contains('root-leaving') && e.target.closest && e.target.closest('.langsel'))) setRootVisible(box,false);
});

bindToggle($('tgMusic'),
  function(){ return musicOn; },
  function(v){
    musicOn=v;
    if(!v) stopAll();
    else play('bgm');
  });
bindToggle($('tgSfx'),
  function(){ return sfxOn; },
  function(v){ sfxOn=v; });
document.querySelectorAll('[data-theme-choice]').forEach(function(b){
  b.onclick=function(){ click(); setTheme(b.getAttribute('data-theme-choice')); if($('mAch').classList.contains('on')) renderAch(); };
});

/* 导出 / 导入 */
var saveMode='export';
$('btnExport').onclick=function(){
  click(); saveMode='export';
  $('saveArea').style.display='block';
  $('btnDl').style.display='block';
  $('btnFileImport').style.display='none';
  $('saveTxt').value=JSON.stringify(S);
  $('saveTxt').placeholder=T('exportPh');
};
$('btnImport').onclick=function(){
  click(); saveMode='import';
  $('saveArea').style.display='block';
  $('btnDl').style.display='none';
  $('btnFileImport').style.display='block';
  $('saveTxt').value='';
  $('saveTxt').placeholder=T('importPh');
  $('saveTxt').focus();
};
/* 下载 JSON 文件 */
$('btnDl').onclick=function(){
  click();
  try{
    var blob=new Blob([JSON.stringify(S)], {type:'application/json'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='tiniber-save-'+(function(){ var d=new Date(); function p(n){return ('0'+n).slice(-2);} return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()); })()+'.json';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    say(T('dlOk'));
  }catch(e){ say(T('badFormat')); }
};
/* 从 JSON 文件导入 */
$('btnFileImport').onclick=function(){ click(); $('fileInput').click(); };
$('fileInput').onchange=function(e){
  var f=e.target.files && e.target.files[0]; if(!f) return;
  var rd=new FileReader();
  rd.onload=function(){
    try{
      var o=JSON.parse(rd.result);
      var base=defaultState();
      for(var rk in S) delete S[rk];
      for(var k in base){ S[k] = (o[k]!==undefined) ? o[k] : base[k]; }
      S.playAt=Date.now(); save(); render();
      if(typeof afterSaveLoaded==='function') afterSaveLoaded();
      $('saveArea').style.display='none';
      say(T('importOk'));
    }catch(err){ say(T('importFail')); }
  };
  rd.readAsText(f, 'utf-8');
  e.target.value='';
};
$('btnCopy').onclick=function(){
  click();
  var v=$('saveTxt').value;
  if(!v) return;
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(v).then(function(){ say(T('copied')); }).catch(function(){
      $('saveTxt').select(); document.execCommand('copy'); say(T('copied'));
    });
  } else {
    $('saveTxt').select();
    try{ document.execCommand('copy'); say(T('copied')); }catch(e){}
  }
};
$('btnPaste').onclick=function(){
  click();
  if(navigator.clipboard && navigator.clipboard.readText){
    navigator.clipboard.readText().then(function(t){ $('saveTxt').value=t; }).catch(function(){
      say(T('pasteFail'));
    });
  } else {
    say(T('pasteManual'));
  }
};
$('saveDo').onclick=function(){
  var v=$('saveTxt').value.trim();
  if(v && saveMode==='import' && v.charAt(0)==='{'){
    try{
      var o=JSON.parse(v);
      var base=defaultState();
      /* 先清空当前存档，再写入导入的字段：新字段（探索等）在旧存档里没有时回到默认值 */
      for(var rk in S) delete S[rk];
      for(var k in base){ S[k] = (o[k]!==undefined) ? o[k] : base[k]; }
      S.playAt=Date.now();
      save(); render();
      if(typeof afterSaveLoaded==='function') afterSaveLoaded();
      $('saveArea').style.display='none';
      say(T('imported'));
    }catch(e){ say(T('badFormat')); }
  } else if(saveMode==='export'){
    $('saveArea').style.display='none';
  }
};

$('btnAch').onclick=function(){ click(); revealRoot($('mAch')); renderAch(); };
function openRadio(){ click(); revealRoot($('mRadio')); renderRadio(); }
$('btnRadio').onclick=openRadio;
if($('btnRadioIcon')){
 $('btnRadioIcon').onclick=openRadio;
 $('btnRadioIcon').addEventListener('keydown',function(e){
  if(e.key==='Enter'||e.key===' '){e.preventDefault();openRadio();}
 });
}

/* ================= 探索 绑定 ================= */
function openExplore(tab){
  click();
  if(!explorePlace){
    var ps=explorePlaces();
    explorePlace=ps.length?ps[0].id:'orion';
    if(exploreState().places.indexOf('orion')<0) explorePlace='orion';
  }
  exploreTab=(tab==='log'||tab==='deco')?tab:(exploreTab==='log'||exploreTab==='deco'?exploreTab:'deco');
  revealRoot($('mExplore'));
  renderExplore();
}
function closeExplore(){
  setRootVisible('mExplore',false);
}
if($('btnExplore')) $('btnExplore').onclick=function(){ openExplore('deco'); };
if($('btnExploreBook')) $('btnExploreBook').onclick=function(){ openCodex('things'); };
if($('exGo')) $('exGo').onclick=function(){
  var res=exploreGo();
  if(!res) return;
  var box=$('exResult');
  box.classList.add('on');
  var h=res.text;
  if(res.newDecos && res.newDecos.length) h+='<br>'+TT('exDecoUnlockedTpl').replace('{n}',res.newDecos.map(function(d){ return d.icon+' '+TT(d.key); }).join(TT('exSep')));
  var e=exploreState();
  box.innerHTML=h;
  if(res.kind==='talk') say(res.text.replace(/<[^>]+>/g,''));
  renderExplore();
};
['find','deco','log'].forEach(function(t){
  var b=$('tab'+t.charAt(0).toUpperCase()+t.slice(1));
  if(b) b.onclick=function(){ click(); exploreTab=t; renderExploreTab(); };
});
if($('mExplore')){
  $('mExplore').querySelectorAll('[data-close]').forEach(function(el){
    el.addEventListener('click', function(){ try{ click(); }catch(e){} closeExplore(); });
  });
}
if($('mCodex')){
  $('mCodex').querySelectorAll('[data-close]').forEach(function(el){
    el.addEventListener('click', function(){ try{ click(); }catch(e){} closeCodex(); });
  });
}

/* 帮助 / 聊天记录 */
$('helpBtn').onclick=function(){ renderHelps(); revealRoot($('mHelp')); };
$('chatLogBtn').onclick=function(){ renderLog(); revealRoot($('mLog')); };

/* ================= 启动 ================= */
(function(){
  var box=document.getElementById('stars'), h='';
  for(var i=0;i<70;i++){
    var sz=(Math.random()*2+1).toFixed(1);
    h+='<i class="star" style="width:'+sz+'px;height:'+sz+'px;left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*3).toFixed(1)+'s"></i>';
  }
  box.innerHTML=h;
})();

LANG=resolveLang(savedLang());
deviceMode=(function(){try{return localStorage.getItem(DEVICE_KEY);}catch(e){return null;}})();
if(!deviceMode)deviceMode=detectDevice();
initRootMotion();
applyTheme(savedTheme());
load();
initCat();
bindDeviceUI();
if(!S.ach.first) setTimeout(function(){ if(!$('mDevice').classList.contains('on'))tryUnlock('first'); }, 600);
scheduleVerity();
scheduleBlink();
scheduleWobble();
selfTalkSchedule();
scheduleEggTimers();
scheduleWalk();
applyLang();

/* ================= 外部音乐播放时暂停游戏音乐 ================= */
(function(){
  var extPaused=false;
  var mine=[bgm,setM,rad,rainSfx];
  function otherActive(){
    try{
      var acts=document.querySelectorAll('audio,video');
      for(var i=0;i<acts.length;i++){
        var m=acts[i];
        if(m && !m.paused && !m.ended && mine.indexOf(m)<0) return true;
      }
      if(navigator.mediaSession && navigator.mediaSession.playbackState==='playing' && playing===null) return true;
    }catch(e){}
    return false;
  }
  function onOther(){
    if(!extPaused){ extPaused=true; stopAll(); playing=null; }
  }
  function onOtherStop(){
    if(extPaused){
      extPaused=false;
      if(musicOn && playing===null) play('bgm');
    }
  }
  setInterval(function(){
    if(otherActive()) onOther();
    else onOtherStop();
  }, 1500);
})();

/* 行走守护：若没有挂起定时器且没在走路，就补一个（避免任何意外清掉定时器后永远站桩） */
setInterval(function(){
  if(S.stage!=='egg' && !document.hidden && !walkMoving && walkTimer===null){ scheduleWalk(); }
}, 2000);

/* 心跳：时间、饥饿、Verity 判定 */
setInterval(function(){
  if(S.stage!=='egg'){
    render();
    trySpawnVerity();
    if(typeof tickBagItemStatus==='function') tickBagItemStatus();
  }
}, 3000);

/* ================= 自言自语 ================= */
var TALK_BABY = [
  '好无聊...好想娱乐一下',
  '你能放一下音乐吗？什么都可以',
  '我在猎户座里捡到一个很酷的东西！你要看吗？',
  '我梦到了星星与我交朋友'
];
var TALK_ADULT = [
  '猎户座很安静。但有你在，这里也不会如履薄冰',
  '嗯...我要捡什么来着？',
  '人类这个物种怎么样？',
  '我想吃什么？'
];
var TALK_HUNGRY_NEED = [
  '好饿...有没有东西吃',
  '救命啊，快饿死了',
  '谁能给我口饭吃',
  '肚子咕咕叫了'
];
function selfTalkBusy(){
  /* 有弹窗打开或正在打字聊天框时不主动说话 */
  var mods=document.querySelectorAll('.modal.on'), i;
  for(i=0;i<mods.length;i++){ if(mods[i].classList.contains('on')) return true; }
  var cb=$('chatbox');
  return !!(cb && cb.classList.contains('on'));
}
function selfTalkPick(){
  if(S.stage==='egg') return null;
  if(S.hunger<=30) return TALK_HUNGRY_NEED[Math.floor(Math.random()*TALK_HUNGRY_NEED.length)];
  var arr = S.lv>=4 ? TALK_ADULT : TALK_BABY;
  return arr[Math.floor(Math.random()*arr.length)];
}
var selfTalkTimer=null;
function selfTalkClear(){ if(selfTalkTimer){ clearTimeout(selfTalkTimer); selfTalkTimer=null; } }
function selfTalkSchedule(){
  selfTalkClear();
  if(!S || S.stage==='egg' || document.hidden) return;
  selfTalkTimer=setTimeout(function(){
    selfTalkTimer=null;
    if(document.hidden){ selfTalkClear(); return; }
    if(S.stage==='egg'){ return; }
    if(selfTalkBusy()){ selfTalkTimer=setTimeout(function(){ selfTalkTimer=null; trySelfTalkNow(); }, 5000); return; }
    trySelfTalkNow();
  }, 3*60*1000);
}
function trySelfTalkNow(){
  if(S.stage==='egg'){ selfTalkSchedule(); return; }
  if(document.hidden){ selfTalkClear(); return; }
  if(selfTalkBusy()){ selfTalkTimer=setTimeout(function(){ selfTalkTimer=null; selfTalkSchedule(); }, 5000); return; }
  var line=selfTalkPick(); if(!line) return;
  say(line);
  selfTalkSchedule();
}

document.addEventListener('visibilitychange', function(){
  if(!document.hidden){
    S.playAt = Date.now();
    /* 回到页面：坎尔比肯之牙的 5 分钟计时从头开始（线下暂停并重置） */
    if(typeof resumeItemFx==='function') resumeItemFx();
    render(); selfTalkSchedule();
    /* 切回来后若不在原位，重新排一次“5 秒回家” */
    if(!hold && (Math.abs(walkX)>0.5 || Math.abs(walkY)>0.5)) scheduleReturn();
    scheduleWalk();
  }
  else {
    /* 离开页面：先结算在线期间到点的效果，再暂停计时（下次回来重新计时，线下不扣饱食度） */
    tickTime();
    if(typeof pauseItemFx==='function') pauseItemFx();
    save(); selfTalkClear(); clearTimeout(walkTimer); walkTimer=null;
    /* 拖动被打断就停在原地，页面回来后再计时回家 */
    if(hold){ if(hold.timer) clearTimeout(hold.timer); hold=null; }
    stopSlide(); stopWalking();
    clearReturnTimer();
    if(returnAnim){ cancelAnimationFrame(returnAnim); returnAnim=null; }
  }
});
