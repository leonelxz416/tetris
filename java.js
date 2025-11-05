const COLS = 10, ROWS = 20;
const COLORS = [null, '#00f0f0', '#0000f0', '#f0a000', '#f0f000', '#00f000', '#a000f0', '#f00000'];
const SHAPES = [
  [],
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
  [[2,0,0],[2,2,2],[0,0,0]],
  [[0,0,3],[3,3,3],[0,0,0]],
  [[4,4],[4,4]],
  [[0,5,5],[5,5,0],[0,0,0]],
  [[0,6,0],[6,6,6],[0,0,0]],
  [[7,7,0],[0,7,7],[0,0,0]]
];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
ctx.scale(24, 24);

const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');
nextCtx.scale(24, 24);

const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const linesEl = document.getElementById('lines');
const restartBtn = document.getElementById('restart');

let board = createMatrix(COLS, ROWS);
let player = { pos: {x:0, y:0}, matrix: null, next: null, score: 0, level: 0, lines: 0 };
let dropCounter = 0, dropInterval = 1000, lastTime = 0, paused = false, gameOver = false;

function createMatrix(w,h){const m=[];for(let y=0;y<h;y++)m.push(new Array(w).fill(0));return m;}
function collide(board,p){const m=p.matrix,o=p.pos;for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++)if(m[y][x]!==0&&(board[y+o.y]&&board[y+o.y][x+o.x])!==0)return true;return false;}
function merge(board,p){p.matrix.forEach((r,y)=>r.forEach((v,x)=>{if(v!==0)board[y+p.pos.y][x+p.pos.x]=v;}));}
function rotate(matrix,dir){for(let y=0;y<matrix.length;y++)for(let x=0;x<y;x++)[matrix[x][y],matrix[y][x]]=[matrix[y][x],matrix[x][y]];dir>0?matrix.forEach(r=>r.reverse()):matrix.reverse();}
function playerRotate(d){const pos=player.pos.x;let offset=1;rotate(player.matrix,d);while(collide(board,player)){player.pos.x+=offset;offset=-(offset+(offset>0?1:-1));if(offset>player.matrix[0].length){rotate(player.matrix,-d);player.pos.x=pos;return;}}}

function sweep(){let rowCount=0;outer:for(let y=board.length-1;y>=0;--y){for(let x=0;x<board[y].length;x++){if(board[y][x]===0)continue outer;}const row=board.splice(y,1)[0].fill(0);board.unshift(row);y++;rowCount++;}if(rowCount>0){player.lines+=rowCount;player.score+=[0,40,100,300,1200][rowCount]*(player.level+1);const newLevel=Math.floor(player.lines/10);if(newLevel>player.level){player.level=newLevel;dropInterval=Math.max(100,1000-player.level*100);}}}

function drawMatrix(matrix,offset,context){matrix.forEach((r,y)=>r.forEach((v,x)=>{if(v!==0){context.fillStyle=COLORS[v];context.fillRect(x+offset.x,y+offset.y,1,1);context.strokeStyle='rgba(0,0,0,0.25)';context.strokeRect(x+offset.x+0.03,y+offset.y+0.03,0.94,0.94);}}));}
function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#06111b';ctx.fillRect(0,0,COLS,ROWS);drawMatrix(board,{x:0,y:0},ctx);drawMatrix(player.matrix,player.pos,ctx);} 
function drawNext(){nextCtx.clearRect(0,0,nextCanvas.width,nextCanvas.height);nextCtx.fillStyle='#06111b';nextCtx.fillRect(0,0,5,5);drawMatrix(player.next,{x:1,y:1},nextCtx);}

function createPiece(t){return SHAPES[t].map(r=>r.slice());}
function randomPiece(){return createPiece(Math.floor(Math.random()*(SHAPES.length-1))+1);}

function playerDrop(){player.pos.y++;if(collide(board,player)){player.pos.y--;merge(board,player);resetPlayer();sweep();updateScore();if(collide(board,player)){gameOver=true;paused=true;}}dropCounter=0;}
function playerMove(d){player.pos.x+=d;if(collide(board,player))player.pos.x-=d;}
function resetPlayer(){player.matrix=player.next||randomPiece();player.next=randomPiece();player.pos.y=0;player.pos.x=Math.floor((COLS-player.matrix[0].length)/2);}
function updateScore(){scoreEl.textContent=player.score;levelEl.textContent=player.level;linesEl.textContent=player.lines;}

document.addEventListener('keydown',e=>{
  if(gameOver)return;
  if(e.key==='ArrowLeft')playerMove(-1);
  else if(e.key==='ArrowRight')playerMove(1);
  else if(e.key==='ArrowDown')playerDrop();
  else if(e.key==='ArrowUp'||e.code==='Space')playerRotate(1);
  else if(e.key.toLowerCase()==='p')togglePause();
});

restartBtn.addEventListener('click',()=>startGame());

// 🎮 Controles táctiles
document.getElementById('left').addEventListener('touchstart',()=>playerMove(-1));
document.getElementById('right').addEventListener('touchstart',()=>playerMove(1));
document.getElementById('down').addEventListener('touchstart',()=>playerDrop());
document.getElementById('rotate').addEventListener('touchstart',()=>playerRotate(1));

function togglePause(){paused=!paused;if(!paused&&!gameOver){lastTime=performance.now();update();}}
function update(t=0){if(paused)return;const dt=t-lastTime;lastTime=t;dropCounter+=dt;if(dropCounter>dropInterval)playerDrop();draw();drawNext();if(!gameOver){requestAnimationFrame(update);}else{ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(1,8,8,4);ctx.fillStyle='#fff';ctx.font='0.7px Arial';ctx.fillText('GAME OVER',2,10);}}

function startGame(){board=createMatrix(COLS,ROWS);player.score=0;player.level=0;player.lines=0;player.next=randomPiece();player.matrix=null;gameOver=false;paused=false;dropInterval=1000;resetPlayer();updateScore();lastTime=performance.now();update(lastTime);}
startGame();
