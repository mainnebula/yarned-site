import './jspdf.umd.min.js';
import {heading,body,bold} from './type.js';
import {rows,footRows,usedColors,darkYarn} from '../graph.js?v=level2';
import {foot,footColor,workPanel} from '../../chart.js?v=level2';
import {stocking} from '../../render.js?v=level2';
import {wool} from '../../wool.js?v=level2';

const ink='#2A2310', plum='#73329D', muted='#645B4E', sand='#EBE1D4', cream='#FFFAF0';
const lilac='#F1EAFF', honey='#FFCA32', butter='#FFF2C7', pink='#FFE3EE', white='#FFFFFF';
const capitals='ABCD';
const point=(n)=>String(n).padStart(2,'0');
const written=runs=>{
  if(runs.length===35&&runs.every(({id},i)=>id===i%2)) return '(1A, 1B) × 17, 1A';
  const names=runs.map(({count,id})=>count+capitals[id]);
  if(runs.length<18)return names.join('  ');
  const compact=[];
  for(let i=0;i<names.length;){
    let n=1;
    while(names[i+2*n]===names[i]&&names[i+2*n+1]===names[i+1])n++;
    if(n>=3){compact.push('('+names[i]+', '+names[i+1]+') × '+n);i+=n*2;}
    else compact.push(names[i++]);
  }
  return compact.join('  ');
};
export async function patternPDF({word,motif,palette,grid,left=false,level='Intermediate'}) {
  const hand=left?'Left-handed':'Right-handed', requested=word||'Blank cuff';
  const beginner=level==='Beginner', crochet=workPanel(grid,level);
  const panel=rows(crochet,left), feet=footRows(), ids=usedColors(grid);
  const footGrid=foot.map(([l,r],i)=>Array.from({length:r+1-l},(_,k)=>footColor(l+k,i)));
  if(panel.length!==37||feet.length!==57||grid.some(row=>row.length!==35))throw Error('Unexpected chart size');
  const image=document.createElement('canvas');
  let lightPass;
  try {lightPass=await wool();}catch{/* Older browsers get the standard preview. */}
  if(lightPass) lightPass(image,grid,palette.colors);
  else {
    const sock=document.createElement('canvas');sock.width=1500;sock.height=1580;
    stocking(sock,grid,palette.colors);
    image.width=1200;image.height=1500;
    const ctx=image.getContext('2d');
    ctx.fillStyle=pink;ctx.fillRect(0,0,1200,1500);ctx.drawImage(sock,-136,0,1424,1500);
  }
  const d=new globalThis.jspdf.jsPDF({unit:'pt',format:'letter',compress:true,putOnlyUsedFonts:true,floatPrecision:3});
  for(const [name,data] of Object.entries({heading,body,bold})){
    d.addFileToVFS(name+'.ttf',data);d.addFont(name+'.ttf',name,'normal');
  }
  d.setProperties({title:[requested,motif,palette.name,level,'The Keepsake Stocking',hand].join(' · '),author:'Yarned',subject:'US crochet pattern · Test edition'});
  const font=(face,size)=>{d.setFont(face,'normal');d.setFontSize(size);};
  function text(str,x,y,size=12,face='body',color=ink,align='left',width=0){
    str=String(str);font(face,size);
    if(width&&d.getTextWidth(str)>width)d.setFontSize(size*width/d.getTextWidth(str));
    d.setTextColor(color);d.text(str,x,y,{align});
  }
  function para(str,x,y,w,size=12.4,leading=16.3,face='body',color=ink){
    font(face,size);
    const lines=d.splitTextToSize(str,w);
    for(const line of lines){text(line,x,y,size,face,color);y+=leading;}
    return y;
  }
  function box(x,y,w,h,c,r=0){
    d.setFillColor(c);if(r)d.roundedRect(x,y,w,h,r,r,'F');else d.rect(x,y,w,h,'F');
  }
  function line(x,y,x2,y2,c=sand,v=.8){d.setDrawColor(c);d.setLineWidth(v);d.line(x,y,x2,y2);}
  function dot(x,y,r,c,stroke){
    d.setFillColor(c);if(stroke){d.setDrawColor(stroke);d.setLineWidth(.8);}
    d.circle(x,y,r,stroke?'FD':'F');
  }
  function arrow(x,y,right,length=15,c=plum) {
    const side=right?1:-1,tip=x+side*length/2;
    line(x-side*length/2,y,tip,y,c,1.4);
    for(const n of [-1,1])line(tip-side*4,y+3.4*n,tip,y,c,1.4);
  }
  function star(x,y,r){
    d.setFillColor(honey);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      d.triangle(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a+.8)*r*.39,y+Math.sin(a+.8)*r*.39,x+Math.cos(a-.8)*r*.39,y+Math.sin(a-.8)*r*.39,'F');
    }
    dot(x,y,r*.3,honey);
  }
  function label(t,x,y,c=plum){text(t,x,y,10.2,'bold',c);}
  function step(n,title,x,y){
    dot(x+10,y-5,10,lilac);text(n,x+10,y-1,11.2,'bold',plum,'center');
    text(title,x+27,y,17,'heading');
  }
  function key(x,y,w=520) {
    const n=Math.min(w/ids.length,140);
    ids.forEach((id,i)=>{
      dot(x+i*n+6,y-4,6.5,palette.colors[id],ink);
      text(capitals[id]+'   '+palette.yarns[id],x+i*n+20,y,11.5,'bold');
    });
  }
  function page(n,chapter,title){
    if(n>1)d.addPage();
    star(50,41,11);text('Yarned',67,48,20,'heading');
    text(chapter,570,46,10.5,'bold',plum,'right');
    line(42,63,570,63,ink,1.2);
    if(title)text(title,42,104,34,'heading',ink,'left',528);
    line(42,745,570,745);
    text([requested,motif,palette.name,hand].join('   /   '),42,764,9.7,'bold',muted,'left',356);
    text('TEST EDITION',469,764,9,'bold',plum,'center');
    text(point(n)+'   /   08',570,764,10,'bold',ink,'right');
  }
  function mini(x,y,u,back=false){
    const fill=(l,r,j,id)=>box(x+(19+l)*u,y+j*u*.9,(r-l)*u+.07,u*.9+.52,palette.colors[id]);
    [...grid,...footGrid].forEach((row,j)=>{
      const leftCol=j<37?0:foot[j-37][0];
      const cells=back&&j<37?Array(35).fill(j<11||(j===35&&motif!=='Plain')?1:0):row;
      let a=0;
      for(let i=1;i<=cells.length;i++)if(cells[i]!==cells[a]){
        fill(a+leftCol,i+leftCol,j,cells[a]);a=i;
      }
    });
  }
  function graph(isFoot,y0,cell){
    const all=isFoot?footGrid:grid, widen=isFoot?54:35;
    const start=(612-widen*cell)/2;
    all.forEach((row,j)=>{
      const shift=isFoot?foot[j][0]+19:0;
      const info=isFoot?feet[j]:panel[36-j];
      const x=start+shift*cell,y=y0+j*cell;
      const name=(isFoot?'F':'')+info.number;
      text(name,info.fromRight?x+row.length*cell+6:x-6,y+cell*.77,isFoot?7.8:9.1,'bold',plum,info.fromRight?'left':'right');
      row.forEach((id,k)=>{
        const xx=x+k*cell;
        box(xx,y,cell+.12,cell+.12,palette.colors[id]);
        const dark=darkYarn(palette.colors[id]);
        text(capitals[id],xx+cell/2,y+.736*cell,cell*.61,'bold',dark?white:ink,'center');
      });
      for(let k=0;k<=row.length;k++){
        const b=(k+shift-(isFoot?19:0))%5===0;
        line(x+k*cell,y,x+k*cell,y+cell,b?'#8E7F78':'#AEA39D',b?.63:.18);
      }
      line(x,y,x+row.length*cell,y,'#8E7F78',(isFoot?j:37-j)%5===0?.67:.19);
      line(x,y+cell,x+row.length*cell,y+cell,'#8E7F78',.2);
    });
  }
  // 1. The same artwork, color indices and normalized word as the reader.
  page(1,level.toUpperCase()+'     /     US CROCHET');
  d.addImage(image.toDataURL('image/jpeg',.94),'JPEG',280,90,290,362.5);
  label('INSPIRED BY 1917',42,114);
  text('The Keepsake',40,166,45,'heading',ink,'left',226);
  text('Stocking',40,209,45,'heading',plum);
  text(requested,42,264,25,'heading',ink,'left',224);
  text(motif+'   /   '+palette.name,42,289,13.5,'bold',plum);
  para('A sock in the 1917 Khaki Knitting Book inspired the shape. Crochet this modern version in two flat pieces, then sew them together.',42,329,210,12.7,17.5);
  text(hand+'   /   '+level,42,446,11.2,'bold',muted);
  // The plain motif drops the stripe from both panels.
  // and the hanging strip is two rows of 20. Omit chains, seams and slips.
  const plain=motif==='Plain';
  const counts=[35*(plain?26:25),35*(plain?11:12)+40,0,0];
  for(const id of crochet.flat())counts[id]++;
  for(const id of footGrid.flat())counts[id]+=2;
  label('YARN KEY    /    STITCHES FOR BOTH SIDES AND LOOP',42,481);
  key(42,505);
  ids.forEach((id,i)=>text(counts[id].toLocaleString('en-US')+' stitches',62+i*Math.min(520/ids.length,140),523,10.25,'body',muted));
  line(42,544,570,544);
  for(const [i,t] of ['Materials & first stitches',beginner?'Plain panel & cuff':'Name & motif','Lower leg, heel & toe','Back, seam & hanging loop'].entries()){
    const x=42+(i%2)*269,y=578+Math.floor(i/2)*34;
    text(['02','03–04','05–07','08'][i],x,y,11.8,'bold',plum);
    text(t,x+49,y,12.2,'bold');
  }
  box(42,645,528,78,butter,11);
  text('A note before you start',57,670,15.8,'heading');
  para('This draft has not been test crocheted. The picture is a digital preview. Make a swatch to check the size, then compare the two panels before seaming.',57,691,493,11.9,15.5);
  // 2. One shared chain splits the two directions of work.
  page(2,'GETTING STARTED','Your first 35 stitches');
  step(1,'Gather your yarn and tools',42,146);
  para('Try medium-weight (4) yarn and a 5 mm hook. Use the same yarn weight for each color. You’ll also need scissors, two stitch markers, a tape measure and a yarn needle.',42,170,300);
  label('SIZE AT THE EXAMPLE GAUGE',42,262);
  para('Aim for 16 single crochets and 18 rows in 4 in (10 cm). Each panel will be about 8¾ in across the cuff and 20.9 in tall before seaming. A different gauge changes both measurements.',42,286,300,12.2,16.5);
  box(365,127,205,237,cream,14);
  mini(410,143,2.2);
  line(388,216,546,216,plum,1.8);
  text('Start',376,210,10.7,'bold',plum);
  text('1–37',399,173,11,'bold',plum);
  text('F1–57',386,241,11,'bold',plum);
  text('Work up, then down',467,350,11.3,'bold',ink,'center');
  line(42,385,570,385);
  step(2,'Make a swatch',42,419);
  para('Chain 23. Starting in the second chain, work 22 sc across. Chain 1 and turn for each new row. Make 24 rows total. Count the center 4 inches. More than 16 sc? Try a larger hook. Fewer? Try a smaller one.',42,442,527,12.4,16.6);
  para('To estimate yarn per color, multiply the length used for 10 sc by its page 1 count divided by 10. Add extra for color changes, seams, chains and tails.',42,500,524,11.25,14.3,'bold',plum);
  step(3,beginner?'Make the starting chain':'Start at the line between the two charts',42,550);
  para('With A ('+palette.yarns[0]+'), chain 36 loosely. For row 1, work 1 single crochet in the back bump of the second chain from the hook and each remaining chain (35). Save the free loops underneath for F1. Mark the '+(left?'first':'last')+' stitch as the toe side. The face toward you is the front.',42,573,525,12.4,16.6);
  box(42,645,528,79,lilac,10);
  label('HOW TO SINGLE CROCHET  /  SC',57,667);
  para('Insert the hook, yarn over and pull up a loop. Yarn over again and pull through both loops. After row 1, use both top loops of each stitch. The turning chain never counts.',57,688,496,12,15.8);
  function band(y,h){box(42,y,528,h,plum,4);}
  if(!beginner){
  // 3. Vector symbols remain visible in black and white.
  page(3,'FRONT PANEL     /     CHART',plain?'The plain panel and cuff':word?'The name and motif':'The motif and blank cuff');
  para('Row 1 is already done. Read up from the bottom '+(left?'left':'right')+'. Start each row at its number. One square is one sc. Use this chart or the written rows on page 4.',42,132,525,12.2,16);
  graph(false,170,12.75);
  key(53,672,506);
  para('For rows 2–37, chain 1 and turn before each row. Count 35 sc every time. Rows 27–37 form the upright cuff. Leave it unfolded so the design stays visible.',42,701,526,11.9,16);
  // 4. Rows adapt to letter width, hook hand, skipped colors and blank cuffs.
  page(4,'FRONT PANEL     /     WRITTEN ROWS','One row at a time');
  para('Work each list in order. For example, 3A means 3 sc in '+palette.yarns[0]+'. The arrow shows your path on the chart. Change color on the last pull-through of the previous stitch.',42,131,526,12.15,16);
  key(42,173);

  const cols=[51,85,123];
  band(190,20);
  ['ROW','GO','WORK IN THIS ORDER     /     35 STITCHES'].forEach((t,i)=>text(t,cols[i],204,9.4,'bold',white));
  panel.forEach((r,i)=>{
    const y=211+i*12.75;
    if(i%2===0)box(42,y,528,12.75,i>=27?lilac:cream);
    text(r.number,51,y+9.65,10.1,'bold');
    arrow(93,y+6.2,!r.fromRight,13);
    text(written(r.runs),123,y+9.65,10.25,'bold',ink,'left',437);
  });
  para('Carry short color changes under your stitches. Use separate small balls for distant areas and twist the strands at each join. After row 37, fasten off and weave in the tails on the inside.',42,703,527,11.65,15);
  }else{
    page(3,'BEGINNER     /     FRONT PANEL','Two colors, one stitch');
    para('No chart is needed for the crochet. You have already made row 1 on page 2. Finish the front first, then use page 8 to make a matching back.',42,137,524);
    key(43,187);
    step(1,'Rows 2–26   /   '+palette.yarns[0],42,234);
    para('Chain 1 and turn. Make a single crochet in the first stitch, then in every stitch across. Count 35. Put a marker in the first stitch of each row so you can find it on the way back. Move that marker as you work.',42,260,525);
    step(2,'Change to '+palette.yarns[1],42,344);
    para('Pause with two loops on the hook in the last stitch of row 26. Leave a 6-inch tail of B. Pull B through both loops. Cut A with another 6-inch tail. Weave the tails into the inside of the fabric with a yarn needle.',42,370,525);
    step(3,'Rows 27–37   /   The cuff',42,451);
    para('In B, chain 1 and turn. Work 35 single crochets. Repeat for 11 cuff rows in all. After row 37 cut the yarn, pull the end through the loop and weave it in. Leave the cuff upright.',42,478,526);
    box(42,544,528,173,cream,10);
    label('CHECK OFF EACH FINISHED ROW',57,568);
    for(let i=0;i<37;i++){
      const x=60+(i%13)*38,y=587+Math.floor(i/13)*35;
      d.setLineWidth(.65);d.setDrawColor(ink);d.rect(x,y,10,10);
      text(i+1,x+13,y+9,10.2,'bold',i<26?ink:plum);
    }
    text('Rows 1–26 use A. The last 11 rows use B. Keep the toe marker on row 1.',57,698,11.45,'bold',plum);
    page(4,'BEGINNER     /     FINISH THE CUFF',word?'Stitch the name on':'Your plain cuff');
    para(word?'Lay the front face up, cuff at the top. Use extra A and a yarn needle. The letters go on after crocheting, so you can skip them if you prefer a plain cuff.':'Keep all 11 cuff rows in B. There is no lettering to add. Lay your panel face up with the cuff at the top, then check each edge before you start the foot.',42,137,525);
    const cw=14.4,ox=54,oy=205;
    for(let j=0;j<11;j++){
      text(37-j,47,oy+j*cw+10.5,9,'bold',plum,'right');
      grid[j].forEach((id,k)=>{
        const x=ox+k*cw,y=oy+j*cw;
        box(x,y,cw,cw,palette.colors[1]);
        if(id===0){line(x+2,y+2,x+cw-2,y+cw-2,palette.colors[0],1.9);line(x+2,y+cw-2,x+cw-2,y+2,palette.colors[0],1.9);}
      });
    }
    for(let k=0;k<=35;k++){
      const x=ox+k*cw;
      line(x,oy,x,oy+11*cw,'#A68A87',k%5===0?.9:.27);
      if(k&&k%5===0)text(k,x-cw/2,oy-6,9,'bold',plum,'center');
    }
    for(let j=0;j<=11;j++)line(ox,oy+j*cw,ox+35*cw,oy+j*cw,'#A68A87',.36);
    para(word?'Each X covers one crochet stitch. Count from the left as shown, whichever hand you use. The top line is row 37. Keep the letters upright.':'Each square is one sc in B. Count 35 stitches across and 11 rows down. The top line is row 37. Both panels have this same plain cuff.',42,392,523,12,16);
    if(word){
      step(1,'Place the first letter',42,461);
      para('Find the first X in the top row that has letters. Count the empty stitches before it. Bring the needle up from behind at the lower left of that stitch. Leave a tail on the inside.',42,485,523);
      step(2,'Make a cross stitch',42,560);
      para('Take the needle down at the upper right. Come up at the lower right and go down at the upper left. Keep the yarn loose enough that the cuff stays flat. Repeat for every X.',42,585,523);
      step(3,'Finish the name',42,662);
      para('Weave the ends into the inside of the cuff. Use a fresh length for a distant letter. You can use the same technique to add a name later.',42,688,523,12.2);
    }else{
      step(1,'Check the width',42,463);
      para('The two long edges should be straight. An extra stitch at a turn can make the cuff flare. Count the last row again before fastening off.',42,487,525);
      step(2,'Mark the starting chain',42,564);
      para('With the cuff upright, the toe marker belongs at the bottom left of the panel. Place a second marker at the opposite end to mark the heel.',42,590,523);
      step(3,'Get ready for the foot',42,663);
      para('Turn the panel upside down. Page 5 shows where to join A and start F1. You can use the written directions on pages 6 and 7 for the remaining rows.',42,688,525,12.1);
    }
  }
  // 5. The chart keeps the stocking upright, even when the maker rotates it.
  page(5,'LOWER LEG & FOOT     /     CHART','From the ankle to the toe');
  para('Rotate the panel so the cuff hangs down. Keep the '+(left?'back':'front')+' facing you. At the marked toe corner, join A with a slip stitch in the unused loops under row 1. Chain 1. Work 1 sc in that same chain and each of the next 34 chains. That completes F1.',42,132,528,12.1,16);
  label('START AT F1   /   FOLLOW THE NUMBERS DOWN',42,202);
  graph(true,212,7.32);
  for(const id of [0,1]){
    const x=51+145*id;
    dot(x,647,6.5,palette.colors[id],ink);
    text(capitals[id]+'   '+palette.yarns[id],x+15,651,11.5,'bold');
  }
  para(beginner?'You can skip this chart. After F1, read page 6 and follow the written rows on page 7. Each number is a stitch count. A and B are your yarn colors.':'The picture stays upright. Odd F rows run from toe to heel. Even F rows come back toward the toe. Blank space outside the shape has no stitches. Page 6 explains the edges and page 7 gives the counts.',42,682,526,12.1,16);
  // 6. Explicit turning convention and foundation stitch steps.
  page(6,'LOWER LEG & FOOT     /     TECHNIQUES','How to shape the foot');
  para('Read the whole line on page 7 before turning. The color counts include all added stitches. Use the first color in the new row for its turning chain.',42,132,525,12.4,16);
  function sample(x,y,top,bottom,extra,skip){
    for(let m=0;m<bottom;m++)box(x+14*(m+extra),y+16,12,12,m<skip?pink:'#C6B2FF',2);
    for(let m=0;m<top;m++)box(x+14*(m+skip),y,12,12,m<extra?honey:plum,2);
    arrow(x+14*skip+15,y-9,true,28);
  }
  box(42,172,528,123,cream,11);
  step(1,'Start a row',57,200);
  para('For a plain start, chain 1 and turn. For “Ch 2”, chain 2 in total, then turn. Sc in the second chain from the hook and then in each stitch of the previous row. The new sc counts in the total.',57,222,344,11.9,15);
  sample(426,219,9,8,1,0);text('Ch 2 adds 1 sc',486,270,10.7,'bold',ink,'center');
  step(2,'Increase at the end',42,332);
  para('When the table says “2 in last”, work 1 sc in each stitch up to the last one. Insert the hook under both loops of that last stitch and make 2 sc in it. Both count toward the color total.',42,355,527,12.2,16);
  label('FOLLOW THE HEEL COLOR',42,423);
  para('F17 is the first row of the heel. Chain 2 in A and turn. Work 1 sc in the second chain and 17 sc across the old row in A. On the last pull-through, switch to B. Finish with 20 sc in B. You now have 38 stitches.',42,445,526,12.2,16);
  para('Use separate balls of B for the toe and heel so no long strand crosses the inside.',42,500,526,11.7,15,'bold',plum);
  box(42,522,528,115,cream,11);
  step(3,'Narrow the edges',57,549);
  para('For “Sl 1”, “Sl 2” or “Sl 3”, turn first. Slip stitch across that many stitches, chain 1, then sc in the next stitch. Skip the slips on the return. At the far end, leave the indicated stitches unworked.',57,572,345,11.85,15.2);
  sample(426,568,7,9,0,2);text('Sl 2 skips 2',486,618,10.7,'bold',ink,'center');
  label('TRY F18',42,670);
  para('Chain 1, turn and work 20 sc in B. Switch to A for the next 17 stitches. Make 2 sc in the last stitch in A. Count 20B and 19A for a total of 39 stitches.',42,692,526,12.2,16);
  // 7. Shape deltas and color sequences both come from footRows().
  page(7,'LOWER LEG & FOOT     /     WRITTEN ROWS','All 57 lower rows');
  para('A dash means a plain start or finish. Follow the start and end instructions within the total shown. Check off each row twice, once per panel. Fasten off after F57.',42,131,527,12.1,16);
  const columns=[51,101,157,232,442,548];
  band(174,20);
  ['DONE','ROW','START','COLOR ORDER','END','TOTAL'].forEach((v,i)=>text(v,columns[i],188,9.6,'bold',white,i===5?'right':'left'));
  const entries=[{...feet[0],label:'F1–12'},...feet.slice(12)];
  entries.forEach(({label,number,stitches,start,end,runs},i)=>{
    const y=195+i*10.76;
    if(i%2===0)box(42,y,528,10.76,i>=27?lilac:cream);
    for(const x of [53,70]){d.setDrawColor('#9C9183');d.setLineWidth(.55);d.rect(x,y+1.45,7.4,7.4);}
    const a=start>0?'Ch '+(start+1):start<0?'Sl '+(-start):'–';
    const b=end>1?end+' fsc':end===1?'2 in last':end<0?'Leave '+(-end):'–';
    for(const [k,t] of [label||'F'+number,a,written(runs),b,stitches].entries())
      text(t,columns[k+1],y+8.3,9.45,'bold',k===1||k===3?plum:ink,k===4?'right':'left');
  });
  text('F1 is on page 5. For F2–12, chain 1, turn and work 35 sc in A on each row.',42,710,11.6,'bold');
  text('Sl = slip stitch. Insert the hook and pull yarn through the stitch and the loop on your hook.',42,728,11.35,'body');
  // 8. Both pieces share their ankle and toe orientation. Leave the mouth open.
  page(8,'FINISHING','Make the back and join');
  step(1,'Crochet a plain back',42,147);
  para('Start another chain of 36 in A and repeat row 1. Mark the same toe edge. Keep 35 sc in every row. Chain 1 and turn between rows.',42,172,302,12.3,16.2);
  const bands=[['Row 2',plain?'35A':'35B'],['Rows 3–26','35A each row'],['Rows 27–37','35B each row']];
  bands.forEach(([a,b],i)=>{
    const y=243+i*23;
    if(i%2===0)box(42,y-15,289,22,cream,4);
    text(a,51,y,11.8,'bold');text(b,171,y,11.8,'bold',plum);
  });
  para('Fasten off. Return to the marked corner and work F1–57 exactly as for the front. Weave in loose ends on the inside of each piece.',42,324,300,12.2,16);
  box(365,130,205,232,cream,12);
  mini(386,142,1.87,true);mini(440,176,1.87);
  text('Back',392,170,10,'bold',plum);
  text('Front',496,351,10,'bold',plum);
  line(42,390,570,390);
  step(2,'Match the edges',42,424);
  para('Lay the back under the front with the toes pointing the same way and the outside faces visible. Clip the cuff corners, starting chains, toes and heels together. Leave the top open.',42,447,527,12.3,16.1);
  step(3,'Sew all the way around the foot',42,520);
  para('Thread a yarn needle with matching yarn. Starting at one cuff corner, pass it through both layers from back to front. Bring the yarn over the edge and repeat in the next pair of edges. Match each row end and each step of the toe. Whipstitch around the sole and up to the other cuff corner without pulling the seam tight.',42,543,525,12.2,16.1);
  box(42,622,528,105,lilac,11);
  step(4,'Add the hanging loop',57,649);
  // A short doubled strip with the two ends sewn into the inside edge.
  d.setLineWidth(5);d.setDrawColor(palette.colors[1]);
  d.lines([[0,-41,-40,-47,-30,-5],[3,10,11,13,15,21]],537,678);
  line(537,677.5,530,699,palette.colors[1],5);dot(537,678,2.5,palette.colors[1]);
  box(492,689,61,23,palette.colors[1],3);
  line(492,689,553,689,ink,.8);
  for(let j=0;j<6;j++)line(509+j*5,695,512+j*5,701,palette.colors[0],1.7);
  para('In B, chain 21. Sc in the second chain and in the next 19 chains (20 sc). Chain 1, turn and sc across (20). Cut the yarn with a long tail. Fold the strip in half. Sew both ends inside the cuff above the heel with several passes. Weave in all tails.',57,671,414,11.65,14.8);
  return d.output('blob');
}
