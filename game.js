'use strict';
const $=id=>document.getElementById(id);
const foods={
  "paw": {
    "name": "猫爪饼干",
    "price": 5,
    "color": "#bf854d"
  },
  "croissant": {
    "name": "黄油可颂",
    "price": 8,
    "color": "#d39948"
  },
  "pretzel": {
    "name": "扭结面包",
    "price": 7,
    "color": "#a76f44"
  },
  "donut": {
    "name": "草莓甜甜圈",
    "price": 9,
    "color": "#da9699"
  },
  "roll": {
    "name": "抹茶卷",
    "price": 10,
    "color": "#97a275"
  },
  "cat": {
    "name": "猫脸奶包",
    "price": 6,
    "color": "#cd9461"
  },
  "toast": {
    "name": "蜂蜜吐司",
    "price": 8,
    "color": "#e8af62"
  },
  "baguette": {
    "name": "蒜香法棍",
    "price": 11,
    "color": "#dfae60"
  },
  "macaron": {
    "name": "莓果马卡龙",
    "price": 12,
    "color": "#d890ac"
  },
  "tart": {
    "name": "焦糖蛋挞",
    "price": 9,
    "color": "#e2aa66"
  },
  "muffin": {
    "name": "蓝莓玛芬",
    "price": 13,
    "color": "#b59ac8"
  },
  "waffle": {
    "name": "枫糖华夫",
    "price": 12,
    "color": "#dda04f"
  },
  "puff": {
    "name": "香草泡芙",
    "price": 12,
    "color": "#dfac77"
  },
  "cake": {
    "name": "樱桃切片蛋糕",
    "price": 16,
    "color": "#e2ac99"
  },
  "crown": {
    "name": "皇冠布里欧",
    "price": 18,
    "color": "#efbb64"
  }
};
let menu;
const food=k=>foods[menu[k]];
const icon=k=>"art/"+menu[k]+".svg";
const money=value=>value+'元';
let cells,stage=1,sales=0,steps,customers,served,goal,selected=-1,busy=false,shakes;
const fresh=()=>({k:Math.floor(Math.random()*6),star:false});
function groups(){const runs=[];for(let p=0;p<64;p++){for(const d of [1,8]){const k=cells[p].k;if(p>=d&&(d===8||p%8)&&cells[p-d].k===k)continue;const run=[p];for(let q=p+d;q<64&&(d===8||q%8)&&cells[q].k===k;q+=d)run.push(q);if(run.length>=3)runs.push(run)}}return runs}
function swap(a,b){[cells[a],cells[b]]=[cells[b],cells[a]]}
function possible(){for(let a=0;a<64;a++){for(const b of [a%8<7?a+1:64,a+8]){if(b>=64)continue;swap(a,b);const ok=groups().length;swap(a,b);if(ok)return [a,b]}}return []}
function deal(){do{cells=[];for(let i=0;i<64;i++){let c;do{c=fresh()}while((i%8>=2&&cells[i-1].k===c.k&&cells[i-2].k===c.k)||(i>=16&&cells[i-8].k===c.k&&cells[i-16].k===c.k));cells.push(c)}}while(!possible().length);selected=-1}
function render(){ $('board').innerHTML=cells.map((c,i)=>'<button data-i="'+i+'" aria-label="'+food(c.k).name+(c.star?'（糖霜）':'')+'" class="tile '+(i===selected?'sel ':'')+(c.star?'special':'')+'"><span class="pastry"><img draggable="false" src="'+icon(c.k)+'"></span></button>').join('');$('moves').textContent=steps;$('sales').textContent=sales;$('shake').textContent='换盘 ×'+shakes;}
const coats=['#d79b66','#a9a5a2','#eee0bd','#d7ab88','#a89b92','#f4cb99'];
let guestId=0;
function newGuest(kind){
  const amount=2+Math.floor(Math.random()*3);
  return {id:guestId++,kind,amount,left:amount};
}
function guestFace(guest){
  const id=guest.id;
  const marking=[
    '<path d="M22 16q0 6 3 8m3-9 1 7m5-7-2 7" stroke="#a16b49"/>',
    '<path d="M9 21q5-13 14-7l-3 14q-8 6-11-1z" fill="#817872" stroke="none"/>',
    '<path d="M32 15q10-5 14 7l-4 10q-10 0-13-8z" fill="#c78a59" stroke="none"/>'
  ][id%3];
  return '<svg viewBox="0 0 56 51" aria-hidden="true"><g stroke="#6e5142" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path fill="'+coats[id%6]+'" d="M8 27 7 8q0-4 4-2l11 8q7-2 13 0l10-8q4-3 4 2l-1 20q5 15-13 16H20Q4 42 8 27z"/>'+marking+'<path d="m10 10 7 6-6 2m29-2 6-6-1 8" fill="#db9b88" stroke="none"/><path d="M17 27q2-3 4 0m13 0q2-3 4 0m-15 6q3 3 5 0 2 3 5 0m-7-3h4l-2 2z" fill="none"/><path d="M12 43q15-6 32 0l3 8H9z" fill="'+['#819f93','#d59379','#a4a1bd','#d5ae72'][id%4]+'"/></g></svg>';
}
function guestPlate(guest){
  const portions = guest.amount - guest.left;
  const pastry = '<img alt="" src="'+icon(guest.kind)+'">';
  return '<div class="guest-plate" aria-hidden="true">'+pastry.repeat(portions)+'</div>';
}
function drawQueue(completed=new Set()){
  $('served').textContent=served+'/'+goal;
  $('queue').innerHTML=customers.map(g=>'<div class="guest '+(completed.has(g.id)?'filled':'')+'" aria-label="'+food(g.kind).name+'，还需'+g.left+'份"><div class="wish"><img alt="" src="'+icon(g.kind)+'"><b>'+(g.left?'×'+g.left:'✓')+'</b></div>'+guestFace(g)+guestPlate(g)+'</div>').join('');
}
async function changeGuests(completed){
  const queue = $('queue');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oldSlots = new Map(customers.map((guest,i)=>[guest.id,queue.children[i].getBoundingClientRect()]));
  const leaving = customers.filter(guest=>completed.has(guest.id));
  const departures = customers.flatMap((guest,i)=>{
    if(!completed.has(guest.id)) return [];
    const frames = reduced ? [{opacity:1},{opacity:0}] : [
      {opacity:1,transform:'translate(0,0)'},
      {opacity:1,transform:'translate(2%,-4%)',offset:.22},
      {opacity:0,transform:'translate(-68%,5%) rotate(-5deg)'}
    ];
    return [queue.children[i].animate(frames,{duration:reduced?100:260,easing:'ease-in',fill:'forwards'}).finished];
  });
  await Promise.all(departures);
  customers = customers.filter(g=>!completed.has(g.id)).concat(leaving.map(g=>newGuest(g.kind)));
  drawQueue();
  const movement = customers.map((guest,i)=>{
    const node = queue.children[i];
    const rect = node.getBoundingClientRect();
    const old = oldSlots.get(guest.id);
    const dx = old ? old.left-rect.left : rect.width*.9;
    const dy = old ? old.top-rect.top : 4;
    if(old && (reduced || (!dx && !dy))) return;
    const frames = reduced ? [{opacity:0},{opacity:1}] : [
      {opacity:old?1:0,transform:'translate('+dx+'px,'+dy+'px)'},
      {opacity:1,transform:'translate(0,0)'}
    ];
    return node.animate(frames,{duration:reduced?120:350,delay:old?0:70,
      easing:'cubic-bezier(.22,.75,.25,1)',fill:'backwards'}).finished;
  });
  await Promise.all(movement);
}
async function serveWave(baked){
  // Carry surplus from this batch to the next waiting guest.
  while(baked.some(n=>n>0)){
    const completed=new Set();
    for(const guest of customers){
      const take=Math.min(guest.left,baked[guest.kind]);
      guest.left-=take;
      baked[guest.kind]-=take;
      if(!guest.left)completed.add(guest.id);
    }
    served+=completed.size;
    drawQueue(completed);
    if(!completed.size)break;
    await delay(250);
    await changeGuests(completed);
  }
}
const shifts = [
  {name:'清晨试营业', menu:["paw", "croissant", "pretzel", "donut", "roll", "cat"], guests:9, moves:16, shakes:2, tasks:[['croissant',6]]},
  {name:'早餐外带', menu:["toast", "cat", "croissant", "donut", "paw", "roll"], guests:11, moves:16, shakes:2, tasks:[['donut',9]]},
  {name:'午间赶集', menu:["baguette", "toast", "pretzel", "cat", "croissant", "paw"], guests:13, moves:16, shakes:2, tasks:[['chain',3]]},
  {name:'午后茶会', menu:["macaron", "roll", "donut", "cat", "toast", "croissant"], guests:14, moves:16, shakes:1, tasks:[['roll',9],['frost',1]]},
  {name:'黄昏集市', menu:["tart", "baguette", "toast", "roll", "pretzel", "macaron"], guests:16, moves:16, shakes:1, tasks:[['chain',4],['frost',1]]},
  {name:'满座晚餐', menu:["muffin", "tart", "cat", "macaron", "roll", "donut"], guests:18, moves:15, shakes:1, tasks:[['chain',5],['frost',2]]},
  {name:'周末早午餐', menu:["waffle", "muffin", "croissant", "donut", "toast", "tart"], guests:18,moves:16,shakes:1,tasks:[['waffle',12],['chain',5]]},
  {name:'泡芙下午茶', menu:["puff", "roll", "waffle", "macaron", "baguette", "muffin"], guests:19,moves:16,shakes:1,tasks:[['puff',12],['frost',2]]},
  {name:'樱桃生日会', menu:["cake", "puff", "tart", "muffin", "macaron", "cat"], guests:20,moves:16,shakes:1,tasks:[['cake',14],['chain',6]]},
  {name:'周年庆典', menu:["crown", "cake", "waffle", "puff", "tart", "baguette"], guests:21,moves:16,shakes:1,tasks:[['crown',15],['chain',6],['frost',2]]}
];
const taskNames={chain:'连锁追加波',frost:'引爆糖霜'};
let taskCounts;
function taskText(shift,live=false){
  return shift.tasks.map(([key,target])=>(foods[key]?.name||taskNames[key])+' '+(live?Math.min(taskCounts[key],target)+'/':'')+target).join(' · ');
}
function goalReached(){
  return served>=goal && shifts[stage-1].tasks.every(([key,target])=>taskCounts[key]>=target);
}
function updateChallenges(hit,chain){
  for(const index of hit){
    const cell=cells[index];
    if(cell.star)taskCounts.frost++;
    taskCounts[menu[cell.k]]++;
  }
  if(chain>1)taskCounts.chain++;
  $('challenge').textContent=taskText(shifts[stage-1],true);
}
const progressKey='cat-bakery-completed-v1';
let completedShifts=0, activeShift=false;
try {
  completedShifts=Math.min(shifts.length,Math.max(0,parseInt(localStorage.getItem(progressKey),10)||0));
} catch {}
const levelOptions=$('level-options');
const rail=$('scroll-rail'), thumb=rail.firstElementChild;
function syncRail(){
  const height=levelOptions.clientHeight, range=levelOptions.scrollHeight-height;
  rail.style.visibility=range>0?'visible':'hidden';
  if(range<=0 || !height)return;
  const length=Math.max(28,rail.clientHeight*height/levelOptions.scrollHeight);
  thumb.style.height=length+'px';
  thumb.style.top=(rail.clientHeight-length)*levelOptions.scrollTop/range+'px';
}
levelOptions.addEventListener('scroll',syncRail,{passive:true});
new ResizeObserver(syncRail).observe(levelOptions);
let grip=0;
function moveThumb(event){
  const travel=rail.clientHeight-thumb.offsetHeight;
  if(travel>0)levelOptions.scrollTop=(event.clientY-rail.getBoundingClientRect().top-grip)/travel*(levelOptions.scrollHeight-levelOptions.clientHeight);
}
rail.onpointerdown=event=>{
  if(!event.isPrimary||event.button!==0)return;
  grip=event.target===thumb?event.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2;
  rail.setPointerCapture(event.pointerId);moveThumb(event);
};
rail.onpointermove=event=>{if(rail.hasPointerCapture(event.pointerId))moveThumb(event)};
function showPage(id){
  for(const page of ['home','levels','game']) $(page).hidden=page!==id;
  if(id==='home'){
    const next=activeShift?stage:Math.min(completedShifts+1,shifts.length);
    $('home-goal').textContent='第 '+next+' 关 · '+shifts[next-1].name+' · '+shifts[next-1].moves+'步招待'+shifts[next-1].guests+'位 · '+taskText(shifts[next-1]);
    $('play').textContent=activeShift?'继续本局':'开门营业';
  }
  if(id==='levels'){
    levelOptions.replaceChildren(...shifts.map((shift,i)=>{
      const state=i<completedShifts?'已通关':i===completedShifts?'可营业':'未解锁';
      const row=document.createElement('button');
      row.innerHTML='<strong>'+String(i+1).padStart(2,'0')+'</strong><span>'+shift.name+'<em>'+shift.moves+' 步 · 招待 '+shift.guests+' 位 · '+taskText(shift)+'</em></span><small>'+state+'</small>';
      row.disabled=i>completedShifts;
      row.onclick=()=>beginShift(i+1);
      return row;
    }));
    const current=activeShift?stage-1:Math.min(completedShifts,shifts.length-1);
    const row=levelOptions.children[current];
    levelOptions.scrollTop=row.offsetTop-(levelOptions.clientHeight-row.offsetHeight)/2;
    syncRail();
  }
}
function beginShift(number){
  stage=number;sales=0;activeShift=true;showPage('game');start();
}
function closeShift(){
  activeShift=false;
  if(!goalReached()){
    popup('今日歇业','招待了 '+served+'/'+goal+' 位猫客，'+taskText(shifts[stage-1],true)+'。','重试本关',()=>beginShift(stage));
    return;
  }
  completedShifts=Math.max(completedShifts,stage);
  try {localStorage.setItem(progressKey,String(completedShifts));} catch {}
  const last=stage===shifts.length;
  popup(last?'十天营业圆满结束！':'营业目标达成！','招待了 '+served+' 位猫客，销售额 '+money(sales)+'。',last?'查看营业日历':'下一关',()=>last?showPage('levels'):beginShift(stage+1));
}
$('play').onclick=()=>activeShift?showPage('game'):beginShift(Math.min(completedShifts+1,shifts.length));
$('choose-level').onclick=()=>showPage('levels');
$('back').onclick=()=>showPage('home');
$('go-home').onclick=()=>{if(!busy&&!drag)showPage('home')};
function start(){
  const shift=shifts[stage-1];steps=shift.moves;shakes=shift.shakes;served=0;goal=shift.guests;
  menu=shift.menu;
  taskCounts=Object.fromEntries([...menu,"chain","frost"].map(key=>[key,0]));
  $('challenge').textContent=taskText(shift,true);
  $('shift').textContent='第 '+stage+' 关 · '+shift.name;
  const kinds=[0,1,2,3,4,5];
  for(let i=kinds.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
  customers=kinds.map(newGuest);
  deal();render();drawQueue();say('消除客人想吃的糕点，即可出炉送餐。');
}
function say(t){$('message').textContent=t}
function popup(title,detail,button,action){$('title').textContent=title;$('detail').textContent=detail;$('okay').textContent=button;$('okay').onclick=()=>{$('modal').close();action?.()};$('modal').showModal()}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const musicTrack = $('music-track');
const musicButtons = document.querySelectorAll('[data-music]');
let musicEnabled = true;
let musicActivated = false;
try { musicEnabled = localStorage.getItem('bakery-music') !== 'off'; } catch {}
musicTrack.volume = .34;
function syncMusic() {
  for (const button of musicButtons) {
    button.textContent = musicEnabled ? '音乐 开' : '音乐 关';
    button.setAttribute('aria-pressed', String(musicEnabled));
  }
  if (!musicEnabled || !musicActivated || document.hidden) musicTrack.pause();
  else if (musicTrack.paused) musicTrack.play().catch(()=>{});
}
for (const button of musicButtons) button.onclick = () => {
  musicActivated = true;
  musicEnabled = !musicEnabled;
  try { localStorage.setItem('bakery-music',musicEnabled?'on':'off'); } catch {}
  syncMusic();
};
document.addEventListener('click', e => {
  if (!e.target.closest('[data-music]')) { musicActivated = true; syncMusic(); }
});
document.addEventListener('visibilitychange', syncMusic);
syncMusic();
let audioContext;
let soundEnabled = true;
const soundButton = $('sound');
function unlockAudio() {
  if (!soundEnabled) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audioContext ??= new Audio();
  if (audioContext.state !== 'running') audioContext.resume().catch(()=>{});
}
soundButton.onclick = () => {
  soundEnabled = !soundEnabled;
  soundButton.textContent = soundEnabled ? '音效 开' : '音效 关';
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  unlockAudio();
};
function playImpactSound(chain, heavy) {
  if (!soundEnabled || audioContext?.state !== 'running') return;
  const ctx = audioContext;
  const start = ctx.currentTime;
  const pitch = 1.12 ** Math.min(chain-1, 6);
  function tone(type, from, to, volume, length, offset=0) {
    const t = start + offset;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+length);
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(volume,t+.003);
    amp.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(amp).connect(ctx.destination);
    osc.onended = () => { osc.disconnect(); amp.disconnect(); };
    osc.start(t); osc.stop(t+length+.005);
  }
  tone('sine',heavy?185:230,heavy?48:80,heavy?.32:.22,heavy?.20:.12);
  tone('triangle',1050*pitch,420*pitch,.13,.062);
  if (chain>1 || heavy) tone('sine',790*pitch,990*pitch,.085,.14,.045);
}
async function strike(hit, chain) {
  const heavy = [...hit].some(i=>cells[i].star);
  const strength = Math.min(4, 1 + (heavy ? 2 : 0) + Math.min(chain-1,2) + (hit.size>=4 ? .5 : 0));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = [...hit].map(i=>board.children[i]);
  for (const tile of tiles) tile.classList.add('impact');
  playImpactSound(chain,heavy);
  await delay(50 + strength*15);
  for (const tile of tiles) tile.classList.remove('impact');
  if (!reduced) {
    const kick = 3 + strength*1.6;
    const sign = chain%2 ? 1 : -1;
    board.parentElement.animate([[1,-.45],[-.72,.32],[.44,-.19],[-.2,.08],[0,0]].map(([x,y])=>({
      transform:'translate('+x*kick*sign+'px,'+y*kick+'px)'
    })), {duration:140+strength*18,easing:'ease-out'});
  }
}
function playClearEffect(hit, chain) {
  const canvas = $('effects');
  const board = $('board');
  const bounds = board.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const sparks = Array.from(hit, index => {
    const rect = board.children[index].getBoundingClientRect();
    const cell = cells[index];
    return {x: rect.left - bounds.left + rect.width / 2,
      y: rect.top - bounds.top + rect.height / 2, size: rect.width,
      color: food(cell.k).color, burst: cell.star, angle: Math.random() * Math.PI};
  });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduced ? 220 : 420;
  const start = performance.now();
  return new Promise(resolve => {
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, bounds.width, bounds.height);
      if (t >= 1) { resolve(); return; }
      for (const spark of sparks) {
        const {x, y, size, color, burst, angle} = spark;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = size * .07;
        ctx.beginPath();
        ctx.arc(x, y, size * (reduced ? .34 : .15 + .48 * t), 0, Math.PI * 2);
        ctx.stroke();
        if (burst) {
          ctx.fillRect(0, y - 3, bounds.width, 6);
          ctx.fillRect(x - 3, 0, 6, bounds.height);
        }
        if (reduced) continue;
        const count = Math.min(12, 6 + chain);
        for (let i = 0; i < count; i++) {
          const direction = angle + i * Math.PI * 2 / count;
          const distance = size * (.12 + (1 - (1-t)**2) * (.5 + i%3 * .16));
          const width = size * (.035 + .065 * (1-t));
          ctx.fillStyle = i % 3 ? color : '#fff5d3';
          ctx.beginPath(); ctx.ellipse(x + Math.cos(direction)*distance, y + Math.sin(direction)*distance + size*.35*t*t, width*.85, width*.52, direction+t*3, 0, Math.PI*2); ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    frame(start);
  });
}
function recordSales(hit, chain) {
  const earned = Array.from(hit).reduce((sum,index)=>sum+food(cells[index].k).price,0);
  sales += earned;
  $('sales').textContent = sales;

  const field = board.parentElement;
  const bounds = field.getBoundingClientRect();
  let x = 0, y = 0;
  for (const index of hit) {
    const tile = board.children[index].getBoundingClientRect();
    x += tile.left + tile.width / 2 - bounds.left;
    y += tile.top + tile.height / 2 - bounds.top;
  }
  const label = document.createElement('div');
  label.className = 'score-float';
  label.textContent = '+' + earned;
  if (chain > 1) {
    const combo = document.createElement('small');
    combo.textContent = '连锁 ×' + chain;
    label.append(combo);
  }
  field.append(label);
  const margin = label.offsetWidth / 2 + 4;
  label.style.left = Math.max(margin, Math.min(bounds.width - margin, x / hit.size)) + 'px';
  label.style.top = Math.max(20, y / hit.size - label.offsetHeight / 2) + 'px';
  label.addEventListener('animationend', () => label.remove(), {once:true});
  return earned;
}
async function refillBoard() {
  const drops = [];
  for (let col = 0; col < 8; col++) {
    let destination = 7;
    for (let row = 7; row >= 0; row--) {
      const pastry = cells[row * 8 + col];
      if (!pastry) continue;
      const index = destination * 8 + col;
      cells[index] = pastry;
      if (destination !== row) drops.push({index, rows: destination - row});
      destination--;
    }
    const missing = destination + 1;
    for (let row = 0; row < missing; row++) {
      const index = row * 8 + col;
      cells[index] = fresh();
      drops.push({index, rows: missing});
    }
  }
  render();
  const pitch = board.children[8].offsetTop - board.children[0].offsetTop;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations = drops.map(({index, rows}) => {
    const pastry = board.children[index].firstElementChild;
    const distance = rows * pitch;
    const squash = Math.min(.26, .16 + rows * .02);
    const duration = 190 + 115 * Math.sqrt(rows);
    const pose = (offset, y, xScale, yScale, easing) => ({
      offset, transform:'translateY('+y+'px) scale('+xScale+','+yScale+')', easing
    });
    const frames = reduced ? [{opacity:.35}, {opacity:1}] : [
      pose(0, -distance, 1, 1, 'ease-in'),
      pose(.53, 0, .91, 1.12, 'ease-out'),
      pose(.62, 0, 1+squash, 1-squash, 'ease-out'),
      pose(.78, -pitch*.10, .95, 1.08, 'ease-in'),
      pose(.90, 0, 1.045, .96, 'ease-out'),
      pose(1, 0, 1, 1, 'linear')
    ];
    return pastry.animate(frames, {duration:reduced ? 110 : duration, fill:'backwards'}).finished;
  });
  await Promise.all(animations);
}
async function move(a,b){if(busy)return;busy=true;selected=-1;await slidePair(a,b,1);swap(a,b);let runs=groups();if(!runs.length){await slidePair(a,b,0);swap(a,b);render();say('这次没凑成三连，步数保留。');busy=false;return}render();steps--;let chain=0;let deliveries=Promise.resolve();while(runs.length){chain++;const hit=new Set(runs.flat()),stars=new Set();for(const run of runs)if(run.length>=4){const pos=run.find(i=>!cells[i].star);if(pos!==undefined)stars.add(pos)}for(const p of hit)if(cells[p].star){for(let j=0;j<8;j++){hit.add((p>>3)*8+j);hit.add(p%8+j*8)}}await strike(hit,chain);updateChallenges(hit,chain);const baked=Array(6).fill(0);
  for(const index of hit)baked[cells[index].k]++;
  deliveries=deliveries.then(()=>serveWave(baked));
  const effect=playClearEffect(hit,chain);
  const earned=recordSales(hit,chain);say((chain>1?'连锁 ×'+chain+'！　':'')+'售出 '+hit.size+' 块糕点，+'+money(earned)+(stars.size?'，制成糖霜糕点！':''));for(const p of hit){if(stars.has(p))cells[p].star=true;else cells[p]=null}await Promise.all([refillBoard(),effect]);runs=groups()}await deliveries;busy=false;if(goalReached()||!steps)closeShift();else if(!possible().length){deal();render();say('没有可行交换，已免费更换烤盘。')}}
function choose(i){if(busy)return;if(selected>=0&&Math.abs((selected>>3)-(i>>3))+Math.abs(selected%8-i%8)===1)move(selected,i);else{selected=selected===i?-1:i;render()}}
const board = $('board');
let drag = null;

function positionPair(a, b, fraction, duration = 0) {
  const first = board.children[a];
  const next = board.children[b];
  const dx = (next.offsetLeft - first.offsetLeft) * fraction;
  const dy = (next.offsetTop - first.offsetTop) * fraction;
  for (const [tile, sign] of [[first, 1], [next, -1]]) {
    tile.style.transition = duration ? 'transform '+duration+'ms cubic-bezier(.2,.7,.3,1)' : 'none';
    const squash = Math.sin(Math.PI*fraction) * .16;
    tile.style.setProperty('--sx', dx ? 1-squash : 1+squash);
    tile.style.setProperty('--sy', dx ? 1+squash : 1-squash);
    tile.style.zIndex = sign === 1 ? '3' : '2';
    tile.style.transform = 'translate('+sign*dx+'px,'+sign*dy+'px)';
  }
}

async function slidePair(a, b, fraction) {
  const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 145;
  positionPair(a, b, fraction, ms);
  await delay(ms);
}

function trackDrag(e) {
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const distance = horizontal ? dx : dy;
  const a = drag.from;
  const b = a + Math.sign(distance) * (horizontal ? 1 : 8);
  const valid = distance !== 0 && b >= 0 && b < 64 && (!horizontal || (a >> 3) === (b >> 3));
  if (drag.to !== null && (!valid || b !== drag.to)) {
    positionPair(a, drag.to, 0);
    board.children[drag.to].removeAttribute('style');
    board.children[a].removeAttribute('style');
  }
  drag.moved ||= Math.abs(distance) > 5;
  drag.to = valid && drag.moved ? b : null;
  if (drag.to === null) return;
  const first = board.children[a], next = board.children[b];
  const pitch = Math.abs(horizontal ? next.offsetLeft-first.offsetLeft : next.offsetTop-first.offsetTop);
  drag.progress = Math.min(1, Math.abs(distance) / pitch);
  positionPair(a, b, drag.progress);
}

board.addEventListener('keydown',unlockAudio);
board.addEventListener('pointerup',unlockAudio);
board.onpointerdown = e => {
  unlockAudio();
  const tile = e.target.closest('button');
  if (!tile || busy || drag || e.button !== 0 || !e.isPrimary) return;
  drag = {id:e.pointerId, from:+tile.dataset.i, x:e.clientX, y:e.clientY, to:null, moved:false, progress:0};
  board.setPointerCapture(e.pointerId);
};
board.onpointermove = e => { if (drag?.id === e.pointerId) trackDrag(e); };
async function finishDrag(e, cancelled) {
  if (drag?.id !== e.pointerId) return;
  if (!cancelled) trackDrag(e);
  const {from,to,moved,progress} = drag;
  drag = null;
  if (board.hasPointerCapture(e.pointerId)) board.releasePointerCapture(e.pointerId);
  if (!cancelled && !moved) { choose(from); return; }
  if (to === null) return;
  if (!cancelled && progress >= .3) { await move(from,to); return; }
  busy = true;
  await slidePair(from,to,0);
  render();
  busy = false;
}
board.onpointerup = e => finishDrag(e,false);
board.onpointercancel = board.onlostpointercapture = e => finishDrag(e,true);
board.onclick = e => {
  const tile = e.target.closest('button');
  if (e.detail === 0 && tile && !drag) choose(+tile.dataset.i);
};
$('hint').onclick=()=>{if(!busy&&!drag){render();possible().forEach(i=>$('board').children[i].classList.add('glow'));say('交换发光的两格即可消除。')}};
$('shake').onclick=()=>{if(busy||drag)return;if(!shakes)return say('本轮换盘次数已用完。');shakes--;deal();render();say('新一盘糕点出炉，步数保留。')};
$('help').onclick=()=>{if(!busy&&!drag)popup('烘焙手册','点击或滑动交换相邻糕点。横竖三连即可出炉，自动送给点了这款糕点的猫客。气泡数字表示还差几份，送齐后下一位补上，四连会留下糖霜糕点，再消除它可清除整行和整列。每份糕点按单价计入销售额。一次交换后，从第二波消除起，每波计一次连锁追加波。人数和当关挑战全部达成才通关。','开始烘焙')};$('modal').oncancel=e=>e.preventDefault();showPage('home');
