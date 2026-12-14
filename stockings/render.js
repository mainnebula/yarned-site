import {height,foot} from './chart.js?v=foot1';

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
  c.translate(735,800);c.rotate(-.145);c.scale(.82,.82);c.translate(-150,-690);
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
  // The foot follows the chart's rows. Stitches are laid a little past the
  // outline in both yarns, then trimmed to smooth curves, so the edge and the
  // toe and heel caps read as rounded fabric rather than stair steps.
  const top=height*18, base=top+foot.length*18, ox=600, oy=40-top;
  const layer=id=>{
    const s=surface(1420,base-top+100), k=s.getContext('2d');
    k.translate(ox,oy);
    [...foot,foot.at(-1)].forEach(([l,r],i)=>{
      for(let x=l-2;x<=r+2;x++) {
        const tile=yarn[id][Math.floor(random()*8)];
        k.save(); k.translate(10+x*20+random()*1.6,9+(height+i)*18+random()*1.5);
        k.rotate(.076*(random()-.5)); k.drawImage(tile,-20,-18); k.restore();
      }
    });
    return [s,k];
  };
  const [body,b]=layer(0), [caps,k]=layer(1);
  // Contrast caps: everything left of the toe arc, plus the heel patch.
  k.globalCompositeOperation='destination-in';
  const cut=surface(caps.width,caps.height), m=cut.getContext('2d');
  m.translate(ox,oy);
  m.fillRect(-ox,top-40,ox-12,base-top+100);
  m.globalCompositeOperation='destination-out';
  m.beginPath(); m.arc(18*20,top+31.5*18,28.5*20,0,7); m.fill();
  m.globalCompositeOperation='source-over';
  m.beginPath(); m.ellipse(36*20,base+9,15.5*20,15.5*20,0,0,7); m.fill();
  k.setTransform(1,0,0,1,0,0); k.drawImage(cut,0,0);
  b.setTransform(1,0,0,1,0,0);
  b.globalCompositeOperation='destination-out'; b.drawImage(cut,0,0);
  b.globalCompositeOperation='source-over'; b.drawImage(caps,0,0);
  // Trim to a smooth outline through the row ends.
  const soft=side=>{
    let xs=foot.map(row=>row[side]);
    for(let pass=0;pass<3;pass++) xs=xs.map((x,i)=>i&&i<xs.length-1?(xs[i-1]+2*x+xs[i+1])/4:x);
    return xs;
  };
  const left=soft(0), right=soft(1), last=foot.length-1;
  const edge=[[-3,top-40],
    ...left.map((l,i)=>[l*20-3-Math.min(6,-l*6),top+i*18+9]),
    [(left[last]+2.5)*20,base+8],[(right[last]-1.5)*20,base+8],
    ...right.map((r,i)=>[(r+1)*20+2,top+i*18+9]).reverse(),
    [702,top-40]];
  b.globalCompositeOperation='destination-in';
  b.translate(ox,oy); b.beginPath(); b.moveTo(...edge[0]);
  for(let i=1;i<edge.length-1;i++) {
    const [x,y]=edge[i], [nx,ny]=edge[i+1];
    b.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
  }
  b.lineTo(...edge.at(-1)); b.closePath(); b.fill();
  c.drawImage(body,-ox,-oy);
  // Soft volume on the foot: darker under the sole, behind the heel and at the toe tip.
  c.save(); c.globalCompositeOperation='source-atop';
  const sole=c.createLinearGradient(0,top,0,base+10);
  sole.addColorStop(0,'#2b011300');sole.addColorStop(.72,'#2b011300');sole.addColorStop(1,'#2b011346');
  c.fillStyle=sole;c.fillRect(-520,top,1300,base-top+30);
  const side=c.createLinearGradient(-490,0,750,0);
  side.addColorStop(0,'#31000e3c');side.addColorStop(.1,'#31000e00');
  side.addColorStop(.93,'#2b011300');side.addColorStop(1,'#2b01133d');
  c.fillStyle=side;c.fillRect(-520,top+60,1300,base-top);
  c.restore();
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
