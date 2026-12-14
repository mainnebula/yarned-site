import {workPanel} from '../chart.js?v=level2';
import {delivery} from '../delivery.js';
import {graph,rows,footRows,usedColors} from './graph.js?v=level2';
const el=id=>document.getElementById(id);

function show({word,motif,palette,grid,level='Intermediate'}){
  if(!Array.isArray(grid)||grid.length!==37||grid.some(row=>row?.length!==35)) throw Error();
  const beginner=level==='Beginner',crochet=workPanel(grid,level);
  el('levelLabel').textContent=level+' · 94 rows · US single crochet';
  const hand=()=>document.querySelector('[name=hand]:checked').value==='left';
  function render(){
    const left=hand();
    el('rowtitle').textContent=beginner?(word?word+' · Keepsake':'Keepsake Stocking'):word?word+' · '+motif:motif+' stocking';
    graph(el('workGrid'),crochet,palette,left,true,word,beginner);
    el('instructions').textContent=beginner?'Start with the PDF. Work 26 rows in A and 11 rows in B. '+(word?'Add '+word+' afterward using page 4. The chart here shows the plain crochet underneath.':'Leave the cuff plain. No chart reading is needed.'):'Start at the bottom '+(left?'left':'right')+' of the name and motif panel, at row 1, with the front facing you. Each square is one US single crochet. Start each row at its number and turn at the end. Keep turning chains outside the 35 stitches.';
    el('footStart').textContent='Turn the finished panel upside down and join the main color at the corner under the left edge of the chart, with the '+(left?'back':'front')+' of the panel facing you. Work row F1 into the other side of the starting chain.';
    el('key').replaceChildren(...usedColors(grid).map(i=>{
      const item=document.createElement('span'),dot=document.createElement('i');
      dot.style.background=palette.colors[i];item.append(dot,'ABCD'[i]+' · '+palette.yarns[i]);return item;
    }));
    const written=({fromRight,runs},label,note='')=>{
      const line=document.createElement('li'),heading=document.createElement('strong');
      heading.textContent=label+(fromRight?' ←  ':' →  ');
      heading.setAttribute('aria-label',label+' from the '+(fromRight?'right':'left'));
      const one=({count,id})=>count+' '+palette.yarns[id];
      // Checkered rows read better as one repeat than as 35 single stitches.
      const pairs=Math.floor(runs.length/2);
      const checker=pairs>2&&runs.every(({count,id},i)=>count===1&&id===runs[i%2].id);
      line.append(heading,checker?'('+one(runs[0])+', '+one(runs[1])+') × '+pairs+(runs.length%2?', '+one(runs.at(-1)):''):runs.map(one).join(', '));
      if(note){const small=document.createElement('small');small.textContent=note;line.append(small);}
      return line;
    };
    el('lines').replaceChildren(...rows(crochet,left).map(row=>written(row,'Row '+row.number)));
    el('footLines').replaceChildren(...footRows().map(row=>written(row,'Row F'+row.number,
      row.stitches+' stitches'+(row.shaping.length?'. To shape: '+row.shaping.join(', and ')+'.':''))));
  }
  for(const input of document.querySelectorAll('[name=hand]')) input.onchange=render;
  const pdf=el('pattern'),state=el('pdfStatus');
  pdf.onclick=async()=>{
    const left=hand(),radios=document.querySelectorAll('[name=hand]');
    radios.forEach(input=>input.disabled=true);
    pdf.disabled=true;
    state.textContent='Preparing your eight-page guide…';
    try {
      const {patternPDF}=await import('./pdf/tutorial.js?v=level2');
      const file=await patternPDF({word,motif,palette,grid,left,level});
      const a=document.createElement('a');
      const url=URL.createObjectURL(file);
      a.href=url;
      a.download=['yarned',word,beginner?level:motif,palette.name,left?'left':'right'].filter(Boolean)
        .join('-').toLowerCase().replace(/[^a-z0-9-]+/g,'-')+'.pdf';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      state.textContent='';
    } catch {
      state.textContent='Couldn’t create the PDF. Reload to try again or print the rows below.';
    } finally {
      pdf.disabled=false;radios.forEach(input=>input.disabled=false);
    }
  };
  el('download').onclick=()=>{
    const a=document.createElement('a');
    a.href=el('workGrid').toDataURL('image/png');
    a.download='yarned-'+motif.toLowerCase()+'-stocking-chart.png';
    document.body.append(a);a.click();a.remove();
  };
  const openAll=()=>{el('written').open=el('footWritten').open=true;};
  el('print').onclick=()=>{openAll();window.print();};
  window.addEventListener('beforeprint',openAll);
  render();
  el('gate').hidden=true;el('rows').hidden=false;
}

async function load(){
  const token=location.hash.slice(1);
  const invalid='Open the complete link from your Yarned email. If it has expired, request a new chart.';
  if(!/^[0-9A-Za-z_-]{48,192}$/.test(token)){el('state').textContent=invalid;return;}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000);
  try{
    const response=await fetch(delivery+'/open',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token}),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
    if(response.status===403){el('state').textContent=invalid;return;}
    const data=await response.json();
    if(!response.ok||!data.ok)throw Error();
    show(data);
  }catch{el('state').textContent='We couldn’t open the chart. Check your connection and reload this page in a minute.';}
  finally{clearTimeout(timer);}
}
load();
