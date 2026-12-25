const assert=require('node:assert/strict');const g=require('../arcade.js');
let seed=71;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let i=0;i<600;i++){let bag=g.stackBag(rng);assert.equal(bag.length,7);assert.equal(new Set(bag).size,7);let s=g.stackCreate(rng);assert.ok(g.stackValid(s,s.piece));for(let j=0;j<7;j++){if(s.over)break;let old=s.piece.type;g.stackHardDrop(s,rng);assert.ok(s.board.flat().includes(old));}}
for(const t of Object.keys(g.PIECES)){let s=g.stackCreate();s.piece=g.stackPiece(t);let original=JSON.stringify(s.piece.shape);for(let n=0;n<4;n++)assert.equal(g.stackRotate(s),true);assert.equal(JSON.stringify(s.piece.shape),original);while(g.stackMove(s,-1)){}assert.equal(g.stackMove(s,-1),false);assert.ok(g.stackValid(s,s.piece));while(g.stackMove(s,1)){}assert.equal(g.stackMove(s,1),false);assert.ok(g.stackValid(s,s.piece));g.stackRotate(s);assert.ok(g.stackValid(s,s.piece));}
for(let n=1;n<=4;n++){let s=g.stackCreate();for(let y=20-n;y<20;y++)s.board[y].fill('T');s.board[19-n][0]='I';assert.equal(g.stackClear(s),n);assert.equal(s.lines,n);assert.equal(s.score,[0,100,300,500,800][n]);assert.equal(s.board.length,20);assert.equal(s.board[19][0],'I');}
let level=g.stackCreate();level.lines=9;level.board[19].fill('I');g.stackClear(level);assert.equal(level.level,2);level.board[19].fill('O');g.stackClear(level);assert.equal(level.score,300);
let drop=g.stackCreate();let startY=drop.piece.y;assert.equal(g.stackStep(drop,true),true);assert.equal(drop.piece.y,startY+1);assert.equal(drop.score,1);let dist=g.stackGhost(drop).y-drop.piece.y;assert.equal(g.stackHardDrop(drop),dist);assert.equal(drop.score,1+dist*2);assert.equal(drop.piece.y,0);
let topped=g.stackCreate();topped.board[0].splice(2,6,...Array(6).fill('J'));topped.piece=g.stackPiece('O');topped.piece.y=18;g.stackLock(topped);assert.equal(topped.over,true);let before=topped.score;assert.equal(g.stackHardDrop(topped),0);assert.equal(topped.score,before);assert.equal(g.stackCreate().score,0);
let s=g.snakeCreate(()=>126.5/237);assert.deepEqual(s.food,{x:9,y:6});g.snakeStep(s);assert.equal(s.score,10);assert.equal(s.body.length,4);g.snakeDirection(s,'left');assert.equal(s.pending,'right');g.snakeDirection(s,'up');g.snakeDirection(s,'left');assert.equal(s.pending,'up');g.snakeStep(s);assert.equal(s.dir,'up');
let snake=g.snakeCreate(()=>0);for(let i=0;i<200;i++)g.snakeStep(snake,()=>0);assert.equal(snake.over,false);assert.deepEqual(snake.body[0],{x:8,y:6});
for(const [dir,head,expected] of [
 ['right',{x:19,y:6},{x:0,y:6}],['left',{x:0,y:6},{x:19,y:6}],
 ['up',{x:8,y:0},{x:8,y:11}],['down',{x:8,y:11},{x:8,y:0}]
]){const s={body:[head],dir,pending:dir,food:expected,score:0,over:false};g.snakeStep(s,()=>0);assert.equal(s.over,false);assert.deepEqual(s.body[0],expected);assert.equal(s.score,10);assert.equal(s.body.length,2);assert.ok(!s.body.some(p=>p.x===s.food.x&&p.y===s.food.y));}
let wrappedCollision={body:[{x:19,y:6},{x:18,y:6},{x:0,y:6},{x:0,y:7}],dir:'right',pending:'right',food:{x:4,y:4},score:0,over:false};g.snakeStep(wrappedCollision);assert.equal(wrappedCollision.over,true);
let almostFull=Array.from({length:240},(_,i)=>({x:i%20,y:Math.floor(i/20)})).filter(p=>!(p.x===19&&p.y===11));assert.deepEqual(g.snakeFood(almostFull,()=>.99),{x:19,y:11});
let collision={body:[{x:2,y:2},{x:2,y:3},{x:1,y:3},{x:1,y:2},{x:1,y:1}],dir:'up',pending:'left',food:{x:5,y:5},score:0,over:false};g.snakeStep(collision);assert.equal(collision.over,true);
let tail={body:[{x:2,y:2},{x:2,y:3},{x:1,y:3},{x:1,y:2}],dir:'up',pending:'left',food:{x:5,y:5},score:0,over:false};g.snakeStep(tail);assert.equal(tail.over,false);
assert.equal(g.snakeFood(Array.from({length:240},(_,i)=>({x:i%20,y:Math.floor(i/20)}))),null);
let blast=g.blasterCreate();for(let i=0;i<200;i++)g.blasterTick(blast,.04,new Set(['fire']),()=>.5);assert.ok(blast.score>0);assert.equal(blast.lives,3);
let lost=g.blasterCreate();for(let i=0;i<500;i++)g.blasterTick(lost,.04,new Set(),()=>.5);assert.equal(lost.over,true);assert.equal(lost.lives,0);
console.log('PASS 600 seven-bag/stack sessions, rotations, wall constraints, 1–4 line clears, scores, level, gameover, snake food/reverse/four-edge wrap/self/tail/full-grid, blaster hit/lose');
