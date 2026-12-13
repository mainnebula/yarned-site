const width=35, height=37;
// Work from the lower edge, turning after every row. Keep the chart face
// stationary and reverse the order of color changes on alternate passes.
export function rows(grid,left=false) {
  return grid.slice().reverse().map((line,i)=>{
    const fromRight=(i%2===0)!==left;
    const runs=[];
    for(const id of (fromRight?line.slice().reverse():line)) {
      const last=runs.at(-1);
      if(last?.id===id) last.count++;
      else runs.push({id,count:1});
    }
    return {number:i+1,fromRight,runs};
  });
}

const letters='ABCD';
const ink='#2a2310';
export function usedColors(g) {
  return [...new Set(g.flat())].sort();
}
export function graph(canvas,grid,palette,left=false,download=false,name='') {
  const c=canvas.getContext('2d');
  const size=40, edge=100, top=download?182:46;
  canvas.width=width*size+edge*2;
  canvas.height=top+height*size+(download?350:46);
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);
  function text(str,x,y,pt=25,align='center',color=ink) {
    c.font='bold '+pt+'px Arial, sans-serif';c.fillStyle=color;
    c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
  }
  if(download) {
    text('Yarned   /   '+(name?name+'   /   ':'')+'Stocking front panel',edge,70,48,'left');
    text('35 stitches × 37 rows   •   US single crochet   •   '+(left?'Left':'Right')+'-handed   •   Worked flat',edge,126,32,'left');
  }
  const order=rows(grid,left);
  for(let y=0;y<height;y++) {
    const row=order[height-y-1], cy=top+size*(y+.5);
    text(row.number,row.fromRight?canvas.width-65:65,cy,30);
    grid[y].forEach((id,x)=>{
      const cx=edge+x*size;
      c.fillStyle=palette.colors[id];c.fillRect(cx,top+y*size,size,size);
      if(download) text(letters[id],cx+size/2,cy+1,21,'center',[0,2].includes(id)?'#fff':ink);
    });
  }
  for(let i=0;i<=height;i++) {
    c.fillStyle=(height-i)%5===0?'#220c2390':'#220c2350';
    c.fillRect(edge,top+size*i-1,width*size,(height-i)%5===0?3:1.5);
  }
  for(let i=0;i<=width;i++) {
    c.fillStyle=i%5===0?'#220c2390':'#220c2350';
    c.fillRect(edge+size*i-1,top,i%5===0?3:1.5,height*size);
  }
  if(!download) return;
  const base=top+height*size;
  usedColors(grid).forEach((id,k)=>{
    const x=edge+355*k;
    c.fillStyle=palette.colors[id]; c.fillRect(x,base+40,46,46);c.strokeStyle=ink;c.strokeRect(x,base+40,46,46);
    text(letters[id]+'   '+palette.yarns[id],x+62,base+65,31,'left');
  });
  text('One square = 1 sc. Start at the bottom on the numbered side of each row.',edge,base+142,33,'left');
  text('Turn after each row. Turning chains are outside the chart. Swatch to check size.',edge,base+192,33,'left');
  text('Colorwork panel only. Stocking shaping and assembly are separate.',edge,base+242,33,'left');
  text('getyarned.com/stockings/',edge,base+298,31,'left','#7a3aa8');
}
