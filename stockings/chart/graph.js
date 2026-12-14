import {width,height,foot,footColor} from '../chart.js?v=level2';

// Work the panel up from the starting chain, turning after every row. Keep
// the chart face stationary and reverse the color order on alternate passes.
function runs(cells) {
  const out=[];
  for(const id of cells) {
    const last=out.at(-1);
    if(last?.id===id) last.count++;
    else out.push({id,count:1});
  }
  return out;
}
export function rows(grid,left=false) {
  return grid.slice().reverse().map((line,i)=>{
    const fromRight=(i%2===0)!==left;
    return {number:i+1,fromRight,runs:runs(fromRight?line.slice().reverse():line)};
  });
}
// The foot is worked down from the other side of the starting chain. Odd rows
// always start at the toe, whichever hand holds the hook. An edge grows by
// chains at the start of a row, or by an increase or foundation stitches at its end.
export function footRows() {
  return foot.map(([l,r],i)=>{
    const [pl,pr]=i?foot[i-1]:[0,width-1];
    const fromRight=i%2===1;
    const cells=Array.from({length:r-l+1},(_,k)=>footColor(l+k,i));
    const start=fromRight?r-pr:pl-l, end=fromRight?pl-l:r-pr;
    const shaping=[];
    if(start>0) shaping.push('chain '+(start+1)+' in total, turn and work from the second chain');
    if(start<0) shaping.push('turn, slip stitch across the first '+some(-start)+', chain 1 and start in the next stitch');
    if(end>0) shaping.push(end>1?'add '+end+' foundation single crochets at the end':'2 sc in the last stitch');
    if(end<0) shaping.push('leave the last '+some(-end)+' unworked');
    return {number:i+1,fromRight,start,end,left:l,right:r,stitches:r-l+1,shaping,runs:runs(fromRight?cells.reverse():cells)};
  });
}
const some=n=>n>1?n+' stitches':'stitch';

export function darkYarn(hex){
  const n=parseInt(hex.slice(1),16);
  return ((n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114)<143;
}
const letters='ABCD';
const ink='#2a2310';
export function usedColors(g) {
  return [...new Set([...g.flat(),0,1])].sort();
}
export function graph(canvas,grid,palette,left=false,download=false,name='',beginner=false) {
  const c=canvas.getContext('2d');
  const size=40, edge=110, top=download?182:46;
  const first=Math.min(...foot.map(r=>r[0])), last=Math.max(width-1,...foot.map(r=>r[1]));
  const tall=height+foot.length;
  canvas.width=(last-first+1)*size+edge*2;
  canvas.height=top+tall*size+(download?400:46);
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);
  function text(str,x,y,pt=25,align='center',color=ink) {
    c.font='bold '+pt+'px Arial, sans-serif';c.fillStyle=color;
    c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
  }
  if(download) {
    text('Yarned   /   '+(name?name+'   /   ':'')+'The Keepsake Stocking'+(beginner?'   /   Beginner':''),edge,70,48,'left');
    text('35 stitches wide at the top   •   US single crochet   •   '+(left?'Left':'Right')+'-handed   •   Worked flat',edge,126,32,'left');
  }
  // Every row of the stocking as [first column, cells], top to bottom.
  const lines=[...grid.map(row=>[0,row]),
    ...foot.map(([l,r],i)=>[l,Array.from({length:r-l+1},(_,k)=>footColor(l+k,i))])];
  const px=x=>edge+(x-first)*size, py=y=>top+y*size;
  const has=(x,y)=>y>=0&&y<tall&&x>=lines[y][0]&&x<lines[y][0]+lines[y][1].length;
  lines.forEach(([l,cells],y)=>cells.forEach((id,k)=>{
    c.fillStyle=palette.colors[id];c.fillRect(px(l+k),py(y),size,size);
    if(download) text(letters[id],px(l+k)+size/2,py(y)+size/2+1,21,'center',darkYarn(palette.colors[id])?'#fff':ink);
  }));
  // Grid lines, heavier every 5 stitches and every 5 rows counted from the starting chain.
  lines.forEach(([l,cells],y)=>cells.forEach((_,k)=>{
    const x=l+k, fifthRow=(height-y)%5===0, fifthCol=((x%5)+5)%5===0;
    c.fillStyle=fifthRow?'#220c2390':'#220c2350';
    c.fillRect(px(x),py(y)-1,size,fifthRow?3:1.5);
    c.fillStyle=fifthCol?'#220c2390':'#220c2350';
    c.fillRect(px(x)-1,py(y),fifthCol?3:1.5,size);
  }));
  // Outline of the piece, and the starting chain between panel and foot.
  c.fillStyle=ink;
  lines.forEach(([l,cells],y)=>cells.forEach((_,k)=>{
    const x=l+k;
    if(!has(x,y-1)) c.fillRect(px(x)-2,py(y)-2,size+4,4);
    if(!has(x,y+1)) c.fillRect(px(x)-2,py(y+1)-2,size+4,4);
    if(!has(x-1,y)) c.fillRect(px(x)-2,py(y)-2,4,size+4);
    if(!has(x+1,y)) c.fillRect(px(x+1)-2,py(y)-2,4,size+4);
  }));
  c.fillStyle='#7a3aa8';c.fillRect(px(0),py(height)-3,width*size,6);
  // Row numbers sit at the side each row starts from.
  rows(grid,left).forEach(row=>{
    const y=height-row.number;
    text(row.number,row.fromRight?px(width)+48:px(0)-48,py(y)+size/2,30);
  });
  footRows().forEach(row=>{
    const y=height+row.number-1;
    text('F'+row.number,row.fromRight?px(row.right+1)+12:px(row.left)-12,py(y)+size/2,28,row.fromRight?'left':'right','#7a3aa8');
  });
  if(download) {
    const x=px(0)-105;
    text(beginner?'Rows 1–37   Plain panel  ↑':'Rows 1 to '+height+': name and motif  ↑',x,py(height)-70,30,'right');
    text('Starting chain',x,py(height),30,'right','#7a3aa8');
    text('F1–F'+foot.length+'   Lower leg and foot  ↓',x,py(height)+70,30,'right','#7a3aa8');
  }
  if(!download) return;
  const base=top+tall*size;
  usedColors(grid).forEach((id,k)=>{
    const x=edge+355*k;
    c.fillStyle=palette.colors[id]; c.fillRect(x,base+40,46,46);c.strokeStyle=ink;c.strokeRect(x,base+40,46,46);
    text(letters[id]+'   '+palette.yarns[id],x+62,base+65,31,'left');
  });
  text('One square = 1 sc. Start each row at the side where its number is printed. Turn after each row.',edge,base+142,33,'left');
  text('Rows 1 to '+height+' work up from the starting chain. Turning chains are outside the chart. Swatch to check size.',edge,base+192,33,'left');
  text('Rows F1 to F'+foot.length+' work down from the other side of the starting chain for the lower leg and foot.',edge,base+242,33,'left');
  text(beginner&&name?'Embroider the name after crocheting. See page 4 of the beginner PDF. Draft, not yet test crocheted.':'Draft pattern, not yet test crocheted. See your PDF for the back, seams and hanging loop.',edge,base+292,33,'left');
  text('getyarned.com/stockings/',edge,base+348,31,'left','#7a3aa8');
}
