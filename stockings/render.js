import {height} from './chart.js';

function surface(w,h) {
  const dst=document.createElement('canvas');
  dst.width=w;dst.height=h;
  return dst;
}
function seeded(seed) {
  return () => (seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296;
}
// Small, reusable yarn loops. Draw at high resolution so the fibers are
// readable both in the browser and in a saved preview.
function yarnTile(color,random) {
  const tile=surface(40,38), c=tile.getContext('2d');
  c.translate(20,18);
  c.lineCap='round';
  function strand(x,y,angle,len,t) {
    c.save(); c.translate(x,y); c.rotate(angle);
    const w=t*.5;
    c.beginPath(); c.roundRect(-w,-len*.5,t,len,w);
    c.fillStyle=color; c.fill(); c.clip();
    const shade=c.createLinearGradient(-w,0,w,0);
    for(const [p,s] of [[0,'#24041199'],[.18,'#24041144'],[.47,'#ffffff24'],[.72,'#ffffff04'],[1,'#22011188']]) shade.addColorStop(p,s);
    c.fillStyle=shade; c.fill();
    for(let i=0;i<28;i++) {
      c.beginPath();
      const y0=len*(random()-.62);
      c.moveTo(-w,y0);
      c.bezierCurveTo(-w*.4,y0+2,w*.6,y0+6,w,y0+6+random()*2);
      c.strokeStyle=i%2?'#fff5e839':'#24001121';
      c.lineWidth=.25+random()*.8; c.stroke();
    }
    c.restore();
  }
  c.fillStyle=color;c.fillRect(-10,-9,20,18);
  c.fillStyle='rgba(30,0,8,.48)'; c.fillRect(-10,-9,20,18);
  strand(-4,-1,-.57+random()*.14,22,10);
  strand(4,-.5,.49+random()*.13,23,10.5);
  strand(0,6,-1.44+random()*.12,16,6);
  return tile;
}
let previous;
function tiles(colors) {
  if (previous?.palette !== colors) {
    const random=seeded(228);
    previous={palette:colors,tiles:colors.map(color=>Array.from({length:8},()=>yarnTile(color,random)))};
  }
  return previous.tiles;
}

export function stocking(canvas,grid,colors) {
  const random=seeded(241), yarn=tiles(colors);
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();
  c.scale(canvas.width/1500,canvas.height/1580);
  c.translate(890,795);c.rotate(-.145);c.translate(-350,-560);
  function stitch(x,y,id,angle=0) {
    const tile=yarn[id][Math.floor(random()*8)];
    c.save(); c.translate(x+random()*1.6,y+random()*1.5);
    c.rotate(angle+.076*(random()-.5));
    c.drawImage(tile,-20,-18); c.restore();
  }
  // Hanging loop, behind the cuff.
  for(let i=0;i<38;i++) {
    const a=Math.PI*.78+i/37*Math.PI*1.54;
    const x=632+Math.cos(a)*52-Math.sin(a)*40, y=-41+Math.sin(a)*113;
    for(let k=-1;k<=1;k++) stitch(x+Math.cos(a)*16*k,y+Math.sin(a)*16*k,0,a);
  }
  // Illustrative foot only. The downloadable panel ends at the last stripe.
  const foot=[
    [0,34],[0,34],[0,34],[0,34],[-1,34],[-3,34],[-6,34],[-10,34],
    [-13,34],[-16,34],[-18,34],[-20,34],[-21,34],[-22,34],[-23,34],
    [-23,34],[-23,34],[-23,33],[-23,33],[-23,32],[-23,31],[-23,29],
    [-22,27],[-22,24],[-21,21],[-20,17],[-19,13],[-18,9],[-16,5],
    [-14,1],[-11,-3]
  ];
  foot.forEach(([l,r],i)=>{
    for(let x=l;x<=r;x++) {
      const toe=x<=-15+(i-9)*.48, heel=x>=33-Math.sqrt(Math.max(0,12**2-(i-14)**2)) && i>2 && i<24;
      const stripe=x===Math.floor(-12+(i-9)*.48) && i>=9;
      stitch(10+x*20,9+(height+i)*18,toe||heel||stripe?1:0);
    }
  });
  // Cast subtle shade along the edges of the leg.
  grid.forEach((row,y)=>{
    if(y<11) return;
    row.forEach((id,x)=>stitch(10+x*20,9+y*18,id));
  });
  const shade=c.createLinearGradient(0,0,700,0);
  shade.addColorStop(0,'#31000e32');shade.addColorStop(.17,'#52011800');
  shade.addColorStop(.74,'#45000e00');shade.addColorStop(1,'#2b01133d');
  c.fillStyle=shade;c.fillRect(0,198,700,528);
  const fold=c.createLinearGradient(0,190,0,240);
  fold.addColorStop(0,'#200315a8'); fold.addColorStop(1,'#20031500');
  c.fillStyle=fold; c.fillRect(0,190,700,50);
  // The slightly wider cuff uses the same stitch count as the body.
  c.save(); c.translate(-24,0);c.scale(748/700,1);
  for(let y=0;y<11;y++) grid[y].forEach((id,x)=>stitch(10+x*20,9+y*18,id));
  c.fillStyle=shade;c.fillRect(0,0,700,198);c.restore();
  c.restore();
}
