/* Codecade — three dependency-free games. Game rules are independent of the DOM. */
(function(){
'use strict';
const W=320,H=200,SW=20,SH=12,DIR={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},BIT={up:1,right:2,down:4,left:8};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function snakeFood(body,rng=Math.random){const occupied=new Set(body.map(p=>p.x+','+p.y)),free=[];for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(!occupied.has(x+','+y))free.push({x,y});return free.length?free[Math.min(free.length-1,Math.floor(rng()*free.length))]:null;}
function snakeCreate(rng=Math.random){const body=[{x:8,y:6},{x:7,y:6},{x:6,y:6}];return{body,dir:'right',pending:'right',food:snakeFood(body,rng),score:0,over:false,won:false};}
function snakeDirection(s,dir){if(!DIR[dir]||s.over||s.pending!==s.dir)return;const a=DIR[s.dir],b=DIR[dir];if(a[0]+b[0]||a[1]+b[1])s.pending=dir;}
function snakeStep(s,rng=Math.random){if(s.over)return;s.dir=s.pending;const [dx,dy]=DIR[s.dir],head={x:s.body[0].x+dx,y:s.body[0].y+dy},eat=s.food&&head.x===s.food.x&&head.y===s.food.y;
 if(head.x<0||head.x>=SW||head.y<0||head.y>=SH||s.body.slice(0,eat?undefined:-1).some(p=>p.x===head.x&&p.y===head.y)){s.over=true;return;}
 s.body.unshift(head);if(eat){s.score+=10;s.food=snakeFood(s.body,rng);if(!s.food){s.over=true;s.won=true;}}else s.body.pop();}
function blasterCreate(){return{x:W/2,bugs:[],shots:[],score:0,lives:3,elapsed:0,spawn:0,fire:0,over:false};}
function blasterTick(s,dt,input,rng=Math.random){if(s.over)return;dt=clamp(dt,0,.06);s.elapsed+=dt;const direction=Number(input.has('right'))-Number(input.has('left'));s.x=clamp(s.x+direction*145*dt,13,W-13);s.fire=Math.max(0,s.fire-dt);s.spawn-=dt;
 if(input.has('fire')&&s.fire===0){s.shots.push({x:s.x,y:171});s.fire=.22;}
 if(s.spawn<=0){s.bugs.push({x:18+rng()*(W-36),y:-11,speed:Math.min(85,30+s.elapsed*.65)+rng()*12});s.spawn=Math.max(.44,1.10-s.elapsed*.009);}
 s.shots.forEach(b=>b.y-=220*dt);s.bugs.forEach(b=>b.y+=b.speed*dt);
 for(const bug of s.bugs){for(const shot of s.shots){if(!bug.dead&&!shot.dead&&Math.abs(bug.x-shot.x)<13&&Math.abs(bug.y-shot.y)<12){bug.dead=true;shot.dead=true;s.score+=10;}}}
 for(const bug of s.bugs)if(!bug.dead&&bug.y>=186){bug.dead=true;s.lives=Math.max(0,s.lives-1);}
 s.bugs=s.bugs.filter(b=>!b.dead);s.shots=s.shots.filter(b=>!b.dead&&b.y>-4);if(!s.lives)s.over=true;}
const PATHS=[
 [[0,2],[1,2],[1,1],[2,1],[3,1],[3,2],[4,2]],
 [[0,2],[0,3],[1,3],[2,3],[2,2],[2,1],[3,1],[4,1],[4,2]],
 [[0,2],[1,2],[1,3],[2,3],[3,3],[3,2],[3,1],[4,1],[4,2]]
];
const rotateMask=m=>((m<<1)&15)|(m>>3);
function circuitCreate(rng=Math.random,variant=Math.floor(rng()*PATHS.length)){let path=PATHS[variant%PATHS.length],sol=Array(25).fill(0),masks=Array.from({length:25},()=>rng()<.5?5:3);
 for(let i=0;i<path.length;i++){let [x,y]=path[i],mask=0;for(const q of [path[i-1]||[-1,2],path[i+1]||[5,2]])for(const d of Object.keys(DIR))if(x+DIR[d][0]===q[0]&&y+DIR[d][1]===q[1])mask|=BIT[d];sol[y*5+x]=mask;masks[y*5+x]=mask;}
 masks=masks.map(m=>{let turns=1+Math.floor(rng()*3);while(turns--)m=rotateMask(m);return m;});
 let s={masks,solution:sol,moves:0,score:0,won:false,over:false};if(circuitReach(s).won)s.masks[10]=rotateMask(s.masks[10]);return s;}
function circuitReach(s){let visited=new Set(),m=s.masks;if(!(m[10]&8))return{visited,won:false};let queue=[10];visited.add(10);while(queue.length){let i=queue.shift(),x=i%5,y=Math.floor(i/5);for(const [d,[dx,dy]] of Object.entries(DIR)){let nx=x+dx,ny=y+dy,op=rotateMask(rotateMask(BIT[d]));if(!(m[i]&BIT[d])||nx<0||nx>=5||ny<0||ny>=5)continue;let j=ny*5+nx;if((m[j]&op)&&!visited.has(j)){visited.add(j);queue.push(j);}}}return{visited,won:visited.has(14)&&Boolean(m[14]&2)};}
function circuitTurn(s,i){if(s.over||!Number.isInteger(i)||i<0||i>=25)return;s.masks[i]=rotateMask(s.masks[i]);s.moves++;if(circuitReach(s).won){s.won=true;s.over=true;s.score=Math.max(100,1000-s.moves*10);}}
const gameLogic={snakeCreate,snakeDirection,snakeStep,snakeFood,blasterCreate,blasterTick,circuitCreate,circuitReach,circuitTurn,rotateMask,PATHS};
if(typeof module!=='undefined'&&module.exports){module.exports=gameLogic;return;}
const cabinet=document.querySelector('[data-arcade]');if(!cabinet)return;
const $=sel=>cabinet.querySelector(sel),$$=sel=>Array.from(cabinet.querySelectorAll(sel)),
 canvas=$('[data-arcade-canvas]'),ctx=canvas.getContext('2d'),circuit=$('[data-arcade-circuit]'),screen=$('[data-arcade-screen]'),overlay=$('[data-arcade-overlay]'),toggle=$('[data-arcade-toggle]'),reset=$('[data-arcade-reset]'),keys=$('[data-arcade-keys]'),announce=$('[data-arcade-announcement]');
if(!ctx)return;
const meta={
 blaster:{title:'BUG BLASTER',no:'01',color:'#00f0ff',extra:'NYAWA',description:'Tembak bug sebelum mencapai batas bawah.',rules:'← / → atau A / D untuk bergerak. Spasi / FIRE untuk menembak.'},
 circuit:{title:'CIRCUIT RUSH',no:'02',color:'#e7bc69',extra:'LANGKAH',description:'Hubungkan sumber di kiri ke chip di kanan.',rules:'Klik atau tekan Enter pada tile untuk memutar 90°. Panah memindahkan fokus.'},
 snake:{title:'BYTE SNAKE',no:'03',color:'#a8ff4f',extra:'PANJANG',description:'Makan data node, hindari dinding dan tubuh sendiri.',rules:'Panah / WASD atau tombol arah. Geser langsung di papan pada layar sentuh.'}
};
const safeNumber=n=>Number.isFinite(n)&&Number.isInteger(n)&&n>=0&&n<=99999999?n:0;
let best={blaster:0,circuit:0,snake:0};try{let saved=JSON.parse(localStorage.getItem('danur-arcade-v1')||'{}');for(const g in best)best[g]=safeNumber(saved&&saved[g]);}catch{}
let game='blaster',state,mode='idle',timer=0,last=0,acc=0,input=new Set(),swipe=null,tiles=[],puzzleIndex=Math.floor(Math.random()*PATHS.length);
const fmt=n=>String(n).padStart(3,'0');
function storeBest(){if(state.score>best[game]){best[game]=safeNumber(state.score);try{localStorage.setItem('danur-arcade-v1',JSON.stringify(best));}catch{}}}
function stop(){if(timer)clearInterval(timer);timer=0;input.clear();swipe=null;acc=0;}
function makeState(nextPuzzle=false){return game==='snake'?snakeCreate():game==='blaster'?blasterCreate():circuitCreate(Math.random,nextPuzzle?(puzzleIndex=(puzzleIndex+1)%PATHS.length):puzzleIndex);}
const scoreEl=$('[data-arcade-score]'),extraEl=$('[data-arcade-extra]'),bestEl=$('[data-arcade-best]');
function setText(el,value){value=String(value);if(el.textContent!==value)el.textContent=value;}
function updateHUD(){storeBest();setText(scoreEl,fmt(state.score));setText(extraEl,game==='blaster'?state.lives:game==='snake'?state.body.length:state.moves);setText(bestEl,fmt(best[game]));}
const grid=document.createElement('canvas');grid.width=W;grid.height=H;const gridCtx=grid.getContext('2d');gridCtx.fillStyle='#071114';gridCtx.fillRect(0,0,W,H);gridCtx.strokeStyle='#244346';gridCtx.lineWidth=.4;gridCtx.beginPath();for(let x=0;x<W;x+=16){gridCtx.moveTo(x,0);gridCtx.lineTo(x,H);}for(let y=0;y<H;y+=16){gridCtx.moveTo(0,y);gridCtx.lineTo(W,y);}gridCtx.stroke();
function drawGrid(){ctx.drawImage(grid,0,0);}
function pixel(x,y,pixels,color,size=2){ctx.fillStyle=color;pixels.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1')ctx.fillRect(Math.round(x+i*size),Math.round(y+j*size),size,size);}));}
function drawBlaster(){drawGrid();ctx.fillStyle='#f76b2c';ctx.globalAlpha=.75;ctx.fillRect(0,186,W,2);ctx.globalAlpha=1;
 const bug=['001000100','000101000','001111100','011010110','111111111','101111101','101000101','001101100'];const ship=['000010000','000111000','001111100','011111110','111111111','110101011'];
 if(mode==='idle'){for(let i=0;i<4;i++)pixel(38+i*70,32+(i%2)*17,bug,i%2?'#e7bc69':'#ff7640',2.3);}
 state.bugs.forEach(b=>pixel(b.x-10,b.y-8,bug,'#ff7845',2.2));
 ctx.fillStyle='#fff1c8';state.shots.forEach(b=>ctx.fillRect(b.x-1,b.y-6,3,8));pixel(state.x-10,170,ship,'#00f0ff',2.4);
 ctx.fillStyle='#69949b';ctx.font='8px monospace';ctx.fillText('DEFENSE LINE',8,197);}
function drawSnake(){drawGrid();const cw=W/SW,ch=H/SH;ctx.strokeStyle='#a8ff4f';ctx.lineWidth=1;ctx.strokeRect(.6,.6,W-1.2,H-1.2);
 if(state.food){let x=state.food.x*cw+cw/2,y=state.food.y*ch+ch/2;ctx.fillStyle='#ff7d43';ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x,y+5);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill();}
 state.body.forEach((b,i)=>{ctx.fillStyle=i===0?'#d7ffb9':'#81d936';ctx.fillRect(b.x*cw+1,b.y*ch+1,cw-2,ch-2);if(!i){ctx.fillStyle='#153d1b';ctx.fillRect(b.x*cw+4,b.y*ch+4,3,3);ctx.fillRect(b.x*cw+10,b.y*ch+4,3,3);}});}
function tileLabel(i,m){const open=Object.keys(BIT).filter(k=>m&BIT[k]).map(k=>({up:'atas',right:'kanan',down:'bawah',left:'kiri'})[k]);return 'Baris '+(Math.floor(i/5)+1)+', kolom '+(i%5+1)+': '+open.join(' dan ');}
function drawCircuit(){let reach=circuitReach(state);tiles.forEach((tile,i)=>{let m=state.masks[i];tile.dataset.mask=m;tile.setAttribute('aria-label',tileLabel(i,m));tile.classList.toggle('energized',reach.visited.has(i));tile.classList.toggle('circuit-source',i===10);tile.classList.toggle('circuit-sink',i===14);tile.disabled=mode!=='running';for(const arm of tile.children)arm.hidden=!(m&BIT[arm.dataset.arm]);});}
function buildCircuit(){circuit.replaceChildren();tiles=Array.from({length:25},(_,i)=>{let t=document.createElement('button');t.type='button';t.className='circuit-tile';t.dataset.tile=i;for(const d of Object.keys(BIT)){let arm=document.createElement('span');arm.className='circuit-arm arm-'+d;arm.dataset.arm=d;arm.setAttribute('aria-hidden','true');t.append(arm);}t.addEventListener('click',()=>{if(mode!=='running')return;circuitTurn(state,i);render();if(state.won)finish();});t.addEventListener('keydown',e=>{let d={'ArrowUp':-5,'ArrowDown':5,'ArrowLeft':-1,'ArrowRight':1}[e.key];if(d===undefined)return;e.preventDefault();let x=i%5;if((d===-1&&x===0)||(d===1&&x===4))return;let next=i+d;if(next>=0&&next<25)tiles[next].focus();});circuit.append(t);return t;});}
function render(){if(game==='blaster')drawBlaster();else if(game==='snake')drawSnake();else drawCircuit();updateHUD();}
function status(next){mode=next;cabinet.dataset.state=mode;overlay.hidden=mode==='running';toggle.textContent=mode==='running'?'JEDA':mode==='paused'?'LANJUT':'MULAI';$('[data-arcade-overlay-start]').textContent=mode==='paused'?'LANJUT ▶':mode==='over'?'MAIN LAGI ▶':'MULAI ▶';$('[data-arcade-kicker]').textContent='GAME / '+meta[game].no;
 $('[data-arcade-message]').textContent=mode==='over'?(state.won?'SIGNAL CONNECTED!':'GAME OVER'):mode==='paused'?'DIJEDA':meta[game].title;
 $('[data-arcade-prompt]').textContent=mode==='over'?'Skor '+state.score+(game==='circuit'?' · '+state.moves+' langkah':''):mode==='paused'?'Lanjutkan saat siap.':meta[game].description;
 announce.textContent=mode==='over'?$('[data-arcade-message]').textContent+'. Skor '+state.score:mode==='running'?'Permainan dimulai':mode==='paused'?'Permainan dijeda':'Pilih Mulai untuk bermain '+meta[game].title;
 keys.querySelectorAll('button').forEach(b=>b.disabled=mode!=='running');render();}
function choose(g){if(!Object.hasOwn(meta,g))return;stop();game=g;state=makeState();cabinet.dataset.game=game;cabinet.style.setProperty('--game-color',meta[game].color);$$('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===game)));
 canvas.hidden=game==='circuit';circuit.hidden=game!=='circuit';canvas.setAttribute('aria-label','Papan '+meta[game].title);
 keys.hidden=game==='circuit';$$('[data-direction]').forEach(b=>{let d=b.dataset.direction;b.hidden=game==='blaster'?(d==='up'||d==='down'):d==='fire';});
 $('[data-arcade-rules]').textContent=meta[game].rules;$('[data-arcade-extra-label]').textContent=meta[game].extra;
 if(game==='circuit')buildCircuit();status('idle');}
function finish(){const inside=cabinet.contains(document.activeElement);stop();status('over');if(inside)$('[data-arcade-overlay-start]').focus({preventScroll:true});}
function tick(){let now=performance.now(),dt=clamp((now-last)/1000,0,.18);last=now;if(mode!=='running')return;
 if(game==='blaster'){while(dt>0&&!state.over){let step=Math.min(.04,dt);blasterTick(state,step,input);dt-=step;}render();}else if(game==='snake'){acc+=dt;let step=Math.max(.075,.175-state.score*.0006);if(acc>=step){acc-=step;snakeStep(state);render();}}
 if(state.over)finish();}
function begin(newGame=false){stop();if(newGame||mode==='over'||mode==='idle'){state=makeState(game==='circuit'&&(newGame||mode==='over'));if(game==='circuit')buildCircuit();}status('running');if(game==='circuit'){tiles[10].focus({preventScroll:true});}else{last=performance.now();timer=setInterval(tick,40);canvas.focus({preventScroll:true});}}
function pause(){if(mode!=='running')return;stop();status('paused');}
function toggleGame(){if(mode==='running')pause();else begin();}
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>{if(game!==b.dataset.game)choose(b.dataset.game);}));
toggle.addEventListener('click',toggleGame);$('[data-arcade-overlay-start]').addEventListener('click',toggleGame);reset.addEventListener('click',()=>begin(true));
function direction(d,hold=false){if(mode!=='running')return;if(game==='snake'){if(DIR[d])snakeDirection(state,d);}
 else if(game==='blaster'){if(['left','right','fire'].includes(d)){if(hold)input.add(d);else{if(d==='fire'&&state.fire===0){state.shots.push({x:state.x,y:171});state.fire=.22;}else if(d!=='fire')state.x=clamp(state.x+(d==='left'?-13:13),13,W-13);render();}}}}
const keyMap={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'fire'};
canvas.addEventListener('keydown',e=>{if(mode!=='running'||!Object.hasOwn(keyMap,e.key)||e.ctrlKey||e.metaKey||e.altKey)return;let d=keyMap[e.key];if(game==='blaster'&&!['left','right','fire'].includes(d)||game==='snake'&&d==='fire')return;e.preventDefault();if(!e.repeat&&game==='blaster')direction(d,false);direction(d,true);});
window.addEventListener('keyup',e=>{if(Object.hasOwn(keyMap,e.key))input.delete(keyMap[e.key]);});
canvas.addEventListener('blur',()=>input.clear());
$$('[data-direction]').forEach(b=>{let d=b.dataset.direction;b.addEventListener('pointerdown',e=>{if(b.disabled)return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}if(game==='blaster')direction(d,false);direction(d,true);});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,()=>input.delete(d)));b.addEventListener('click',e=>{if(e.detail===0)direction(d,false);});});
canvas.addEventListener('pointerdown',e=>{if(game==='snake'&&mode==='running'&&e.pointerType!=='mouse'){swipe={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}}});
canvas.addEventListener('pointerup',e=>{if(!swipe||swipe.id!==e.pointerId)return;let dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.max(Math.abs(dx),Math.abs(dy))>18)direction(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');});
canvas.addEventListener('pointercancel',()=>swipe=null);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause();},{threshold:.02}).observe(cabinet);
cabinet.classList.add('arcade-ready');$('.arcade-ui').hidden=false;choose('blaster');
})();
