// This compact, static light pass and 2x2 coverage map come from the same
// ray-traced fabric. Slots 1..1295 map directly into the normalized panel.
// 1296/1297 are the main and contrast strands in the heel, toe and hanger.
// No name, email or design leaves the browser when changing the preview.
const W=1120,H=1400;
let cached;
async function light(){
  const img=new Image();
  img.src=new URL('./wool.jpg',import.meta.url);
  await img.decode();
  const c=document.createElement('canvas');
  c.width=W;c.height=H;
  const ctx=c.getContext('2d');
  ctx.drawImage(img,0,0);
  return ctx.getImageData(0,0,W,H).data;
}
async function indices(){
  const response=await fetch(new URL('./wool.map.gz?v=level2',import.meta.url));
  if(!response.ok)throw Error('No stitch map');
  const data=await response.arrayBuffer();
  const bytes=data.byteLength===W*H*4?data:await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(bytes.byteLength!==W*H*4)throw Error('Invalid stitch map');
  return new Uint32Array(bytes);
}
export function wool(){
  return cached??=Promise.all([light(),indices()]).then(([base,map])=>{
    const frame=new ImageData(W,H);
    const out=frame.data;
    return (canvas,grid,colors)=>{
      const factors=[1,1,1];
      for(const color of colors)for(let k=1;k<7;k+=2)
        factors.push(parseInt(color.slice(k,k+2),16)/196);
      const slot=Uint8Array.from([-1,...grid.flat(),0,1],v=>3*(v+1));
      for(let i=0,j=0;i<map.length;i++,j+=4){
        const code=map[i],a=slot[code&2047],b=slot[(code>>11)&2047],t=((code>>22)+1)*.25,u=1-t;
        out[j]=base[j]*(t*factors[a]+u*factors[b]);
        out[j+1]=base[j+1]*(t*factors[a+1]+u*factors[b+1]);
        out[j+2]=base[j+2]*(t*factors[a+2]+u*factors[b+2]);
        out[j+3]=255;
      }
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      canvas.getContext('2d').putImageData(frame,0,0);
    };
  });
}
