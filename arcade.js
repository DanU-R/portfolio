/* Codecade — three dependency-free games. Game rules are independent of the DOM. */
(function(){
'use strict';
const W=320,H=200,SW=20,SH=12,DIR={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function snakeFood(body,rng=Math.random){const occupied=new Set(body.map(p=>p.x+','+p.y)),free=[];for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(!occupied.has(x+','+y))free.push({x,y});return free.length?free[Math.min(free.length-1,Math.floor(rng()*free.length))]:null;}
function snakeCreate(rng=Math.random){const body=[{x:8,y:6},{x:7,y:6},{x:6,y:6}];return{body,dir:'right',pending:'right',food:snakeFood(body,rng),score:0,over:false,won:false};}
function snakeDirection(s,dir){if(!DIR[dir]||s.over||s.pending!==s.dir)return;const a=DIR[s.dir],b=DIR[dir];if(a[0]+b[0]||a[1]+b[1])s.pending=dir;}
function snakeStep(s,rng=Math.random){if(s.over)return;s.dir=s.pending;const [dx,dy]=DIR[s.dir],head={x:(s.body[0].x+dx+SW)%SW,y:(s.body[0].y+dy+SH)%SH},eat=s.food&&head.x===s.food.x&&head.y===s.food.y;
 if(s.body.slice(0,eat?undefined:-1).some(p=>p.x===head.x&&p.y===head.y)){s.over=true;return;}
 s.body.unshift(head);if(eat){s.score+=10;s.food=snakeFood(s.body,rng);if(!s.food){s.over=true;s.won=true;}}else s.body.pop();}
function blasterCreate(){return{x:W/2,bugs:[],shots:[],score:0,lives:3,elapsed:0,spawn:0,fire:0,over:false};}
function blasterTick(s,dt,input,rng=Math.random){if(s.over)return;dt=clamp(dt,0,.06);s.elapsed+=dt;const direction=Number(input.has('right'))-Number(input.has('left'));s.x=clamp(s.x+direction*145*dt,13,W-13);s.fire=Math.max(0,s.fire-dt);s.spawn-=dt;
 if(input.has('fire')&&s.fire===0){s.shots.push({x:s.x,y:171});s.fire=.22;}
 if(s.spawn<=0){s.bugs.push({x:18+rng()*(W-36),y:-11,speed:Math.min(85,30+s.elapsed*.65)+rng()*12});s.spawn=Math.max(.44,1.10-s.elapsed*.009);}
 s.shots.forEach(b=>b.y-=220*dt);s.bugs.forEach(b=>b.y+=b.speed*dt);
 for(const bug of s.bugs){for(const shot of s.shots){if(!bug.dead&&!shot.dead&&Math.abs(bug.x-shot.x)<13&&Math.abs(bug.y-shot.y)<12){bug.dead=true;shot.dead=true;s.score+=10;}}}
 for(const bug of s.bugs)if(!bug.dead&&bug.y>=186){bug.dead=true;s.lives=Math.max(0,s.lives-1);}
 s.bugs=s.bugs.filter(b=>!b.dead);s.shots=s.shots.filter(b=>!b.dead&&b.y>-4);if(!s.lives)s.over=true;}
// Stackfall: seven-bag falling blocks, valid rotation/kicks and classic line scoring.
const COLS=10,ROWS=20,PIECES={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]},
 COLORS={I:'#00d9ed',O:'#f5cb56',T:'#b5a0ff',S:'#96e34c',Z:'#ff6b70',J:'#598cff',L:'#ff934d'};
function stackBag(rng=Math.random){let bag=Object.keys(PIECES);for(let i=bag.length-1;i>0;i--){let j=Math.min(i,Math.floor(rng()*(i+1)));[bag[i],bag[j]]=[bag[j],bag[i]];}return bag;}
function stackPiece(type){let shape=PIECES[type].map(r=>r.slice());return{type,shape,x:Math.floor((COLS-shape[0].length)/2),y:0};}
function stackValid(s,p){return p.shape.every((row,dy)=>row.every((v,dx)=>{if(!v)return true;let x=p.x+dx,y=p.y+dy;return x>=0&&x<COLS&&y>=0&&y<ROWS&&!s.board[y][x];}));}
function stackDraw(s,rng){if(!s.bag.length)s.bag=stackBag(rng);return s.bag.shift();}
function stackSpawn(s,rng=Math.random){s.piece=stackPiece(s.next);s.next=stackDraw(s,rng);if(!stackValid(s,s.piece))s.over=true;}
function stackCreate(rng=Math.random){let s={board:Array.from({length:ROWS},()=>Array(COLS).fill(null)),bag:[],piece:null,next:null,score:0,lines:0,level:1,over:false};s.next=stackDraw(s,rng);stackSpawn(s,rng);return s;}
function stackMove(s,dx){if(s.over||![-1,1].includes(dx))return false;let p={...s.piece,x:s.piece.x+dx};if(!stackValid(s,p))return false;s.piece=p;return true;}
function stackRotate(s){if(s.over)return false;if(s.piece.type==='O')return true;let a=s.piece.shape,shape=a[0].map((_,x)=>a.map(r=>r[x]).reverse());for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1]]){let p={...s.piece,shape,x:s.piece.x+dx,y:s.piece.y+dy};if(stackValid(s,p)){s.piece=p;return true;}}return false;}
function stackClear(s){let kept=s.board.filter(r=>r.some(v=>!v)),n=ROWS-kept.length;if(n){s.board=Array.from({length:n},()=>Array(COLS).fill(null)).concat(kept);s.score+=([0,100,300,500,800][Math.min(n,4)]||0)*s.level;s.lines+=n;s.level=1+Math.floor(s.lines/10);}return n;}
function stackLock(s,rng=Math.random){if(s.over||!stackValid(s,s.piece)){s.over=true;return;}let p=s.piece;p.shape.forEach((row,y)=>row.forEach((v,x)=>{if(v)s.board[p.y+y][p.x+x]=p.type;}));stackClear(s);stackSpawn(s,rng);}
function stackStep(s,soft=false,rng=Math.random){if(s.over)return false;let p={...s.piece,y:s.piece.y+1};if(stackValid(s,p)){s.piece=p;if(soft)s.score++;return true;}stackLock(s,rng);return false;}
function stackGhost(s){let p={...s.piece};while(stackValid(s,{...p,y:p.y+1}))p.y++;return p;}
function stackHardDrop(s,rng=Math.random){if(s.over)return 0;let p=stackGhost(s),distance=p.y-s.piece.y;s.piece=p;s.score+=distance*2;stackLock(s,rng);return distance;}
const gameLogic={snakeCreate,snakeDirection,snakeStep,snakeFood,blasterCreate,blasterTick,stackBag,stackPiece,stackCreate,stackValid,stackMove,stackRotate,stackClear,stackLock,stackStep,stackGhost,stackHardDrop,PIECES,COLS,ROWS};
if(typeof module!=='undefined'&&module.exports){module.exports=gameLogic;return;}
const cabinet=document.querySelector('[data-arcade]');if(!cabinet)return;
const $=sel=>cabinet.querySelector(sel),$$=sel=>Array.from(cabinet.querySelectorAll(sel)),
 canvas=$('[data-arcade-canvas]'),ctx=canvas.getContext('2d'),screen=$('[data-arcade-screen]'),overlay=$('[data-arcade-overlay]'),toggle=$('[data-arcade-toggle]'),reset=$('[data-arcade-reset]'),keys=$('[data-arcade-keys]'),announce=$('[data-arcade-announcement]');
if(!ctx)return;
const meta={
 blaster:{title:'BUG BLASTER',no:'01',color:'#00f0ff',extra:'NYAWA',description:'Tembak bug sebelum mencapai batas bawah.',rules:'← / → atau A / D untuk bergerak. Spasi / FIRE untuk menembak.'},
 stack:{title:'STACKFALL',no:'02',color:'#e7bc69',extra:'LEVEL / BARIS',description:'Blok jatuh bergaya Tetris. Susun untuk menghapus baris.',rules:'← → / A D geser · ↑ / W putar · ↓ / S turun · Spasi DROP langsung.'},
 snake:{title:'BYTE SNAKE',no:'03',color:'#a8ff4f',extra:'PANJANG',description:'Makan node oranye. Tembus batas arena, hindari tubuh sendiri.',rules:'Panah / WASD, tombol arah atau swipe. Makan node oranye; keluar dari tepi, masuk dari sisi seberang.'}
};
const safeNumber=n=>Number.isFinite(n)&&Number.isInteger(n)&&n>=0&&n<=99999999?n:0;
let best={blaster:0,stack:0,snake:0};try{let saved=JSON.parse(localStorage.getItem('danur-arcade-v1')||'{}');for(const g in best)best[g]=safeNumber(saved&&saved[g]);}catch{}
let game='blaster',state,mode='idle',timer=0,last=0,acc=0,input=new Set(),swipe=null;
const fmt=n=>String(n).padStart(3,'0');
function storeBest(){if(state.score>best[game]){best[game]=safeNumber(state.score);try{localStorage.setItem('danur-arcade-v1',JSON.stringify(best));}catch{}}}
function stop(){if(timer)clearInterval(timer);timer=0;input.clear();swipe=null;acc=0;}
function makeState(){return game==='snake'?snakeCreate():game==='blaster'?blasterCreate():stackCreate();}
const scoreEl=$('[data-arcade-score]'),extraEl=$('[data-arcade-extra]'),bestEl=$('[data-arcade-best]');
function setText(el,value){value=String(value);if(el.textContent!==value)el.textContent=value;}
function updateHUD(){storeBest();setText(scoreEl,fmt(state.score));setText(extraEl,game==='blaster'?state.lives:game==='snake'?state.body.length:state.level+' / '+state.lines);setText(bestEl,fmt(best[game]));}
const grid=document.createElement('canvas');grid.width=W;grid.height=H;const gridCtx=grid.getContext('2d');gridCtx.fillStyle='#071114';gridCtx.fillRect(0,0,W,H);gridCtx.strokeStyle='#244346';gridCtx.lineWidth=.4;gridCtx.beginPath();for(let x=0;x<W;x+=16){gridCtx.moveTo(x,0);gridCtx.lineTo(x,H);}for(let y=0;y<H;y+=16){gridCtx.moveTo(0,y);gridCtx.lineTo(W,y);}gridCtx.stroke();
function drawGrid(){ctx.drawImage(grid,0,0);}
function pixel(x,y,pixels,color,size=2){ctx.fillStyle=color;pixels.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1')ctx.fillRect(Math.round(x+i*size),Math.round(y+j*size),size,size);}));}
function drawBlaster(){drawGrid();ctx.fillStyle='#f76b2c';ctx.globalAlpha=.75;ctx.fillRect(0,186,W,2);ctx.globalAlpha=1;
 const bug=['001000100','000101000','001111100','011010110','111111111','101111101','101000101','001101100'];const ship=['000010000','000111000','001111100','011111110','111111111','110101011'];
 if(mode==='idle'){for(let i=0;i<4;i++)pixel(38+i*70,32+(i%2)*17,bug,i%2?'#e7bc69':'#ff7640',2.3);}
 state.bugs.forEach(b=>pixel(b.x-10,b.y-8,bug,'#ff7845',2.2));
 ctx.fillStyle='#fff1c8';state.shots.forEach(b=>ctx.fillRect(b.x-1,b.y-6,3,8));pixel(state.x-10,170,ship,'#00f0ff',2.4);
 ctx.fillStyle='#69949b';ctx.font='8px monospace';ctx.fillText('DEFENSE LINE',8,197);}
function drawSnake(){const cw=W/SW,ch=H/SH;ctx.fillStyle='#071114';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#244346';ctx.lineWidth=.4;ctx.beginPath();for(let x=1;x<SW;x++){ctx.moveTo(x*cw,0);ctx.lineTo(x*cw,H);}for(let y=1;y<SH;y++){ctx.moveTo(0,y*ch);ctx.lineTo(W,y*ch);}ctx.stroke();
 ctx.strokeStyle='#a8ff4f';ctx.lineWidth=1;ctx.strokeRect(.6,.6,W-1.2,H-1.2);
 if(state.food){const x=state.food.x*cw+cw/2,y=state.food.y*ch+ch/2;
  ctx.save();ctx.fillStyle='#ff7d43';ctx.shadowColor='#ff7d43';ctx.shadowBlur=6;ctx.fillRect(x-7,y-7,14,14);ctx.restore();
  ctx.strokeStyle='#fff1b0';ctx.lineWidth=1.5;ctx.strokeRect(x-6.5,y-6.5,13,13);ctx.fillStyle='#fff1b0';ctx.fillRect(x-2,y-2,4,4);
 }
 state.body.forEach((b,i)=>{ctx.fillStyle=i===0?'#d7ffb9':'#81d936';ctx.fillRect(b.x*cw+1,b.y*ch+1,cw-2,ch-2);if(!i){ctx.fillStyle='#153d1b';ctx.fillRect(b.x*cw+4,b.y*ch+4,3,3);ctx.fillRect(b.x*cw+10,b.y*ch+4,3,3);}});}
function drawStack(){
 const cell=11,ox=26,oy=10;ctx.fillStyle='#081114';ctx.fillRect(0,0,200,240);
 ctx.fillStyle='#101e24';ctx.fillRect(ox,oy,COLS*cell,ROWS*cell);ctx.strokeStyle='#35464b';ctx.lineWidth=.45;ctx.beginPath();for(let x=0;x<=COLS;x++){ctx.moveTo(ox+x*cell,oy);ctx.lineTo(ox+x*cell,oy+ROWS*cell);}for(let y=0;y<=ROWS;y++){ctx.moveTo(ox,oy+y*cell);ctx.lineTo(ox+COLS*cell,oy+y*cell);}ctx.stroke();
 ctx.strokeStyle='#e7bc69';ctx.lineWidth=1;ctx.strokeRect(ox-.5,oy-.5,COLS*cell+1,ROWS*cell+1);
 function cellAt(x,y,type,ghost=false,size=cell,bx=ox,by=oy){if(ghost){ctx.strokeStyle='#e7bc69';ctx.globalAlpha=.48;ctx.strokeRect(bx+x*size+1,by+y*size+1,size-2,size-2);ctx.globalAlpha=1;}else{ctx.fillStyle=COLORS[type];ctx.fillRect(bx+x*size+1,by+y*size+1,size-2,size-2);ctx.fillStyle='#ffffff3d';ctx.fillRect(bx+x*size+1,by+y*size+1,size-2,2);}}
 state.board.forEach((row,y)=>row.forEach((v,x)=>{if(v)cellAt(x,y,v);}));
 if(!state.over&&state.piece){let ghost=stackGhost(state);for(const [p,g] of [[ghost,true],[state.piece,false]])p.shape.forEach((row,y)=>row.forEach((v,x)=>{if(v)cellAt(p.x+x,p.y+y,p.type,g);}));}
 ctx.font='9px monospace';ctx.fillStyle='#e7bc69';ctx.fillText('NEXT',145,21);ctx.strokeStyle='#536268';ctx.strokeRect(143,30,49,42);PIECES[state.next].forEach((row,y)=>row.forEach((v,x)=>{if(v)cellAt(x,y,state.next,false,8,150,40);}));
 ctx.fillStyle='#96adb1';ctx.fillText('LINES',145,99);ctx.fillStyle='#f7e5ba';ctx.font='bold 15px monospace';ctx.fillText(String(state.lines),145,117);
 ctx.fillStyle='#96adb1';ctx.font='9px monospace';ctx.fillText('LEVEL',145,142);ctx.fillStyle='#f7e5ba';ctx.font='bold 15px monospace';ctx.fillText(String(state.level),145,160);
 ctx.fillStyle='#96adb1';ctx.font='8px monospace';ctx.fillText('10 × 20',145,222);
}
function render(){if(game==='blaster')drawBlaster();else if(game==='snake')drawSnake();else drawStack();updateHUD();}
function status(next){mode=next;cabinet.dataset.state=mode;overlay.hidden=mode==='running';toggle.textContent=mode==='running'?'JEDA':mode==='paused'?'LANJUT':'MULAI';$('[data-arcade-overlay-start]').textContent=mode==='paused'?'LANJUT ▶':mode==='over'?'MAIN LAGI ▶':'MULAI ▶';$('[data-arcade-kicker]').textContent='GAME / '+meta[game].no;
 $('[data-arcade-message]').textContent=mode==='over'?(state.won?'SIGNAL CONNECTED!':'GAME OVER'):mode==='paused'?'DIJEDA':meta[game].title;
 $('[data-arcade-prompt]').textContent=mode==='over'?'Skor '+state.score+(game==='stack'?' · '+state.lines+' baris':''):mode==='paused'?'Lanjutkan saat siap.':meta[game].description;
 announce.textContent=mode==='over'?$('[data-arcade-message]').textContent+'. Skor '+state.score:mode==='running'?'Permainan dimulai':mode==='paused'?'Permainan dijeda':'Pilih Mulai untuk bermain '+meta[game].title;
 keys.querySelectorAll('button').forEach(b=>b.disabled=mode!=='running');render();}
function choose(g){if(!Object.hasOwn(meta,g))return;stop();game=g;state=makeState();cabinet.dataset.game=game;cabinet.style.setProperty('--game-color',meta[game].color);$$('[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===game)));
 canvas.width=game==='stack'?200:W;canvas.height=game==='stack'?240:H;canvas.setAttribute('aria-label','Papan '+meta[game].title);
 keys.hidden=false;$$('[data-direction]').forEach(b=>{let d=b.dataset.direction;b.hidden=game==='blaster'?(d==='up'||d==='down'):game==='snake'?d==='fire':false;if(d==='fire'){b.textContent=game==='stack'?'DROP':'FIRE';b.setAttribute('aria-label',game==='stack'?'Jatuhkan langsung':'Tembak');}if(d==='up'){b.textContent=game==='stack'?'↻':'↑';b.setAttribute('aria-label',game==='stack'?'Putar blok':'Atas');}if(d==='down')b.setAttribute('aria-label',game==='stack'?'Turunkan blok':'Bawah');});
 $('[data-arcade-rules]').textContent=meta[game].rules;$('[data-arcade-extra-label]').textContent=meta[game].extra;
 status('idle');}
function finish(){const inside=cabinet.contains(document.activeElement);stop();status('over');if(inside)$('[data-arcade-overlay-start]').focus({preventScroll:true});}
function tick(){let now=performance.now(),dt=clamp((now-last)/1000,0,.18);last=now;if(mode!=='running')return;
 if(game==='blaster'){while(dt>0&&!state.over){let step=Math.min(.04,dt);blasterTick(state,step,input);dt-=step;}render();}else if(game==='snake'){acc+=dt;let step=Math.max(.075,.175-state.score*.0006);if(acc>=step){acc-=step;snakeStep(state);render();}}else if(game==='stack'){acc+=dt;let step=Math.max(.09,.72*Math.pow(.84,state.level-1));if(acc>=step){acc-=step;stackStep(state);render();}}
 if(state.over)finish();}
function begin(newGame=false){stop();if(newGame||mode==='over'||mode==='idle')state=makeState();status('running');last=performance.now();timer=setInterval(tick,40);canvas.focus({preventScroll:true});}
function pause(){if(mode!=='running')return;stop();status('paused');}
function toggleGame(){if(mode==='running')pause();else begin();}
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>{if(game!==b.dataset.game)choose(b.dataset.game);}));
toggle.addEventListener('click',toggleGame);$('[data-arcade-overlay-start]').addEventListener('click',toggleGame);reset.addEventListener('click',()=>begin(true));
function direction(d,hold=false){if(mode!=='running')return;if(game==='snake'){if(DIR[d])snakeDirection(state,d);}
 else if(game==='stack'){if(hold)return;if(d==='left')stackMove(state,-1);else if(d==='right')stackMove(state,1);else if(d==='up')stackRotate(state);else if(d==='down')stackStep(state,true);else if(d==='fire'){stackHardDrop(state);acc=0;}render();if(state.over)finish();}
 else if(game==='blaster'){if(['left','right','fire'].includes(d)){if(hold)input.add(d);else{if(d==='fire'&&state.fire===0){state.shots.push({x:state.x,y:171});state.fire=.22;}else if(d!=='fire')state.x=clamp(state.x+(d==='left'?-13:13),13,W-13);render();}}}}
const keyMap={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'fire'};
canvas.addEventListener('keydown',e=>{if(mode!=='running'||!Object.hasOwn(keyMap,e.key)||e.ctrlKey||e.metaKey||e.altKey)return;let d=keyMap[e.key];if(game==='blaster'&&!['left','right','fire'].includes(d)||game==='snake'&&d==='fire')return;e.preventDefault();if(game==='stack'){if(!e.repeat||['left','right','down'].includes(d))direction(d,false);}else{if(!e.repeat&&game==='blaster')direction(d,false);direction(d,true);}});
window.addEventListener('keyup',e=>{if(Object.hasOwn(keyMap,e.key))input.delete(keyMap[e.key]);});
canvas.addEventListener('blur',()=>input.clear());
$$('[data-direction]').forEach(b=>{let d=b.dataset.direction;b.addEventListener('pointerdown',e=>{if(b.disabled)return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}if(game==='blaster'||game==='stack')direction(d,false);direction(d,true);});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,()=>input.delete(d)));b.addEventListener('click',e=>{if(e.detail===0)direction(d,false);});});
canvas.addEventListener('pointerdown',e=>{if(game==='snake'&&mode==='running'&&e.pointerType!=='mouse'){swipe={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch{}}});
canvas.addEventListener('pointerup',e=>{if(!swipe||swipe.id!==e.pointerId)return;let dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.max(Math.abs(dx),Math.abs(dy))>18)direction(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');});
canvas.addEventListener('pointercancel',()=>swipe=null);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause();},{threshold:.02}).observe(cabinet);
cabinet.classList.add('arcade-ready');$('.arcade-ui').hidden=false;choose('blaster');
})();
