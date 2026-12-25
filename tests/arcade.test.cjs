const assert=require('node:assert/strict');const g=require('../arcade.js');
let seed=71;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
for(let i=0;i<600;i++){let s=g.circuitCreate(rng,i%3);assert.equal(g.circuitReach(s).won,false);for(let j=0;j<25;j++)if(s.solution[j]){for(let t=0;t<4&&s.masks[j]!==s.solution[j]&&!s.over;t++)g.circuitTurn(s,j);}assert.equal(s.won,true);assert.ok(s.score>=100&&s.moves>0);let before=s.moves;g.circuitTurn(s,10);assert.equal(s.moves,before);}
let s=g.snakeCreate(()=>126.5/237);assert.deepEqual(s.food,{x:9,y:6});g.snakeStep(s);assert.equal(s.score,10);assert.equal(s.body.length,4);g.snakeDirection(s,'left');assert.equal(s.pending,'right');g.snakeDirection(s,'up');g.snakeDirection(s,'left');assert.equal(s.pending,'up');g.snakeStep(s);assert.equal(s.dir,'up');
let snake=g.snakeCreate(()=>0);for(let i=0;i<25;i++)g.snakeStep(snake,()=>0);assert.equal(snake.over,true);assert.ok(!snake.won);
let collision={body:[{x:2,y:2},{x:2,y:3},{x:1,y:3},{x:1,y:2},{x:1,y:1}],dir:'up',pending:'left',food:{x:5,y:5},score:0,over:false};g.snakeStep(collision);assert.equal(collision.over,true);
let tail={body:[{x:2,y:2},{x:2,y:3},{x:1,y:3},{x:1,y:2}],dir:'up',pending:'left',food:{x:5,y:5},score:0,over:false};g.snakeStep(tail);assert.equal(tail.over,false);
assert.equal(g.snakeFood(Array.from({length:240},(_,i)=>({x:i%20,y:Math.floor(i/20)}))),null);
let blast=g.blasterCreate();for(let i=0;i<200;i++)g.blasterTick(blast,.04,new Set(['fire']),()=>.5);assert.ok(blast.score>0);assert.equal(blast.lives,3);
let lost=g.blasterCreate();for(let i=0;i<500;i++)g.blasterTick(lost,.04,new Set(),()=>.5);assert.equal(lost.over,true);assert.equal(lost.lives,0);
console.log('PASS 600 generated circuit puzzles, snake food/reverse/wall/self/tail/full-grid, blaster hit/lose');
