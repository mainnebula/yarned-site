import {delivery} from '../delivery.js';
import {graph,rows,usedColors} from './graph.js';
const el=id=>document.getElementById(id);

function show({word,motif,palette,grid}){
  const hand=()=>document.querySelector('[name=hand]:checked').value==='left';
  function render(){
    const left=hand();
    el('rowtitle').textContent=word?word+' · '+motif:motif+' stocking';
    graph(el('workGrid'),grid,palette,left,true,word);
    el('instructions').textContent='Start at the bottom '+(left?'left':'right')+' with the front facing you. Each square is one US single crochet. Start each row at its number and turn at the end. Keep turning chains outside the 35 stitches.';
    el('key').replaceChildren(...usedColors(grid).map(i=>{
      const item=document.createElement('span'),dot=document.createElement('i');
      dot.style.background=palette.colors[i];item.append(dot,'ABCD'[i]+' · '+palette.yarns[i]);return item;
    }));
    el('lines').replaceChildren(...rows(grid,left).map(({number,fromRight,runs})=>{
      const line=document.createElement('li'),heading=document.createElement('strong');
      heading.textContent='Row '+number+(fromRight?' ←  ':' →  ');
      heading.setAttribute('aria-label','Row '+number+' from the '+(fromRight?'right':'left'));
      line.append(heading,runs.map(({count,id})=>count+' '+palette.yarns[id]).join(', '));return line;
    }));
  }
  for(const input of document.querySelectorAll('[name=hand]')) input.onchange=render;
  el('download').onclick=()=>{
    const a=document.createElement('a');
    a.href=el('workGrid').toDataURL('image/png');
    a.download='yarned-'+motif.toLowerCase()+'-chart.png';
    document.body.append(a);a.click();a.remove();
  };
  el('print').onclick=()=>{el('written').open=true;window.print();};
  window.addEventListener('beforeprint',()=>{el('written').open=true;});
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
