// A right-side view. Each array cell is one US single crochet.
// The preview, counted rows and downloadable graph share this one panel.
export const width = 35, height = 37;

// Each pair is the first and last occupied stitch, zero-based. The toe
// travels diagonally away from the ankle, with a separately rounded heel.
// Preserve the 35 by 37 letter panel used in previously issued chart links.
export const foot = [
  [0,34],[0,34],[0,34],[0,34],[0,34],[0,34],
  [0,34],[0,34],[0,34],[0,34],[0,34],[0,34],
  [-1,34],[-1,34],[-2,34],[-2,34],[-3,34],[-4,34],
  [-4,34],[-5,34],[-5,34],[-6,34],[-7,34],[-7,34],
  [-8,34],[-9,34],[-9,34],[-10,34],[-11,34],[-12,33],
  [-13,33],[-14,32],[-15,31],[-16,30],[-16,29],[-17,27],
  [-18,25],[-18,22],[-19,19],[-19,18],[-19,17],[-19,16],
  [-19,15],[-19,14],[-19,13],[-19,12],[-19,11],[-18,10],
  [-18,9],[-18,8],[-17,7],[-17,6],[-16,5],[-15,4],
  [-14,2],[-12,0],[-10,-3]
];
export function footColor(x,i) {
  const row = i+1;
  const toe = x + .5 <= -16.6 + (row-34)*.70;
  const heel = row>=17 && x>=Math.round(15+Math.max(0,row-24)**2/42);
  return toe||heel?1:0;
}

export const palettes = [
  {name: 'Cranberry', yarns: ['Cranberry', 'Ivory', 'Pine', 'Gold'], colors: ['#ba203d','#fff4db','#126048','#f7b932']},
  {name: 'Evergreen', yarns: ['Pine', 'Ivory', 'Cranberry', 'Gold'], colors: ['#126048','#fff4db','#ba203d','#f7b932']},
  {name: 'Midnight', yarns: ['Midnight', 'Ice', 'Juniper', 'Honey'], colors: ['#213662','#f4f6ff','#23817e','#ffbe57']},
  {name: 'Sugarplum', yarns: ['Mulberry', 'Blush', 'Grape', 'Honey'], colors: ['#8f3867','#ffebeb','#4d235f','#ffc652']},
  {name: 'Gingerbread', yarns: ['Cinnamon', 'Oatmeal', 'Pine', 'Apricot'], colors: ['#974322','#fff0d6','#185144','#ffc47d']},
  {name:'Hollyberry', yarns:['Sage','Berry','Pine','Gold'], colors:['#b5bf98','#bd1032','#154d37','#f8b72f']},
  {name:'White & Red', yarns:['White','Red'], colors:['#fffdf9','#c4102e']},
  {name:'Red & White', yarns:['Red','White'], colors:['#c4102e','#fffdf9']}
];

// Each integer encodes one row of a hand-drawn block letter.
const wide = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31], '-':[0,0,0,14,0,0,0],
  ' ':[0,0,0,0,0,0,0], "'":[4,4,8,0,0,0,0]
};
const narrow = {
  A:[2,5,7,5,5], B:[6,5,6,5,6], C:[3,4,4,4,3], D:[6,5,5,5,6], E:[7,4,6,4,7],
  F:[7,4,6,4,4], G:[3,4,5,5,3], H:[5,5,7,5,5], I:[7,2,2,2,7], J:[7,1,1,5,2],
  K:[5,5,6,5,5], L:[4,4,4,4,7], M:[5,7,7,5,5], N:[6,5,5,5,5], O:[2,5,5,5,2],
  P:[6,5,6,4,4], Q:[2,5,5,7,3], R:[6,5,6,5,5], S:[3,4,2,1,6], T:[7,2,2,2,2],
  U:[5,5,5,5,7], V:[5,5,5,5,2], W:[5,5,7,7,5], X:[5,5,2,5,5], Y:[5,5,2,2,2],
  Z:[7,1,2,4,7], '-':[0,0,7,0,0], ' ':[0,0,0,0,0], "'":[2,2,0,0,0]
};
export function lettering(input) {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
    .replace(/’/g,"'").replace(/[^A-Z '-]/g,'').trim().slice(0,8);
}
export const blank = () => Array.from({length:19}, () => Array(19).fill(0));
function tree() {
  const g=blank();
  for(const [y,r] of [[0,0],[1,1],[2,0]]) g[y].fill(3,9-r,10+r);
  for(const [y,r] of [[3,0],[4,1],[5,2],[6,3],[7,4],[8,2],[9,3],[10,4],[11,5],[12,6],[13,4],[14,5],[15,6],[16,7]]) {
    g[y].fill(2,9-r,10+r);
    if([7,12,16].includes(y)) for(let x=9-r;x<=9+r;x++) if(Math.abs(9-x)%4!==0 || y===16) g[y][x]=1;
  }
  for(const [x,y] of [[9,5],[7,9],[11,10],[9,14],[5,15],[13,14]]) g[y][x]=3;
  g[17].fill(3,8,11); g[18].fill(3,8,11);
  return g;
}
function snowflake() {
  const g=blank();
  const put=(x,y,c=1)=>{for(let i of [1,-1]) for(let j of [1,-1]){
    g[9+i*y][9+j*x]=c;g[9+j*x][9+i*y]=c;
  }};
  for(let i=0;i<10;i++) put(i,0);
  for(let i=1;i<=6;i++) put(i,i);
  for(let i=1;i<=3;i++) {put(7-i,i);put(5-i,5);}
  put(0,0,3);put(0,1,3);put(1,1,0);put(1,2);put(7,7,3);
  return g;
}
function stamp(lines) {
  const g=blank();
  lines.forEach((row,y)=>[...row].forEach((c,x)=>{
    g[y+Math.floor((19-lines.length)/2)][x+Math.floor((19-row.length)/2)]=Number(c);
  }));
  return g;
}
export const motifs={
  Plain:blank(),
  Tree:tree(), Snowflake:snowflake(),
  Heart:stamp([
    '00111100000111100','01111110001111110','11111111011111111','11131111111111111',
    '11311111111111111','11311111111111111','11111111111111111','01111111111111110',
    '00111111111111100','00011111111111000','00001111111110000','00000111111100000',
    '00000011111000000','00000001110000000','00000000100000000'
  ]),
  Cat:stamp([
    '01000000000000010','01100000000000110','01310000000001310','01331111111113310',
    '01111111111111110','01111111111111110','11111111111111111','11112211111221111',
    '11112211111221111','11111111311111111','11111111211111111','01111112121111110',
    '00111111111111100','00001111111110000','00002222322220000','00000000300000000'
  ]),
  Paw:stamp([
    '00001110001110000','00001110001110000','00001110001110000','01101110001110110',
    '11110000000001111','11110001110001111','01100011111000110','00000111111100000',
    '00001111111110000','00011111111111000','00111111111111100','00111111111111100',
    '00111111111111100','00011110001111000'
  ])
};

export function panel(input,motif) {
  const g=Array.from({length:height},(_,i)=>Array(width).fill(i<11||i===35?1:0));
  if(motif===motifs.Plain)g[35].fill(0);
  const word=lettering(input), large=word.length<=5, w=large?5:3;
  const start=Math.floor((width+1-word.length*(w+1))/2);
  [...word].forEach((c,k)=>(large?wide:narrow)[c].forEach((mask,y)=>{
    for(let x=0;x<w;x++) if(mask & (1<<(w-1-x))) g[y+(large?2:3)][start+k*(w+1)+x]=0;
  }));
  if(motif===motifs.Plain)return g;
  for(let x=0;x<width;x++) if(x%2===1) {g[12][x]=1;g[34][x]=1;}
  for(const x of [4,30]) for(const y of [16,23,30]){
    const r=y===23?2:1;
    for(let i=-r;i<=r;i++) g[y][x+i]=g[y+i][x]=1;
    if(r===2){ for(let i of [-1,1]) for(let j of [-1,1]) g[y+j][x+i]=1; g[y][x]=0; }
  }
  for(const x of [2,6,28,32]) for(const y of [19,27]) g[y][x]=1;
  motif.forEach((row,y)=>row.forEach((id,x)=>{g[14+y][8+x]=id;}));
  return g;
}

// Two-color charts retain a crisp silhouette, using white for facial
// details and tree ornaments. Map the original panel only once.
export function designPanel(word,motif,palette){
  const g=panel(word,motifs[motif]);
  if(palette.colors.length===2){
    for(let y=14;y<33;y++)for(let x=8;x<27;x++){
      const id=g[y][x];
      if(id===2)g[y][x]=motif==='Tree'?1:0;
      if(id===3)g[y][x]=motif==='Snowflake'||(motif==='Tree'&&(y<17||y>30))?1:0;
    }
  }
  return g;
}
// Crochet first, embroider later. The preview grid retains the lettering.
export function workPanel(grid,level){
  return level==='Beginner'?panel('',motifs.Plain):grid;
}
