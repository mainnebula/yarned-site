import {panel,motifs,palettes,rows,lettering} from './chart.js';
import {stocking,graph,usedColors} from './render.js';

const el = id => document.getElementById(id);
const nameField=el('name');
let design, motif='Tree', palette=palettes[0], left=false, frame;
const visited=new Set();
function eventOnce(event) {
  if(visited.has(event)) return;
  visited.add(event);
  // Aggregate actions only. Names and email addresses are never event data.
  try { window.umami?.track('stocking-'+event); } catch { /* Optional analytics */ }
}

function option(parent,title,select) {
  const btn=document.createElement('button');
  btn.type='button';
  btn.title=title;
  btn.setAttribute('aria-label',title);
  btn.setAttribute('aria-pressed',String(!parent.childElementCount));
  btn.addEventListener('click',()=>{
    for (const other of parent.children) other.setAttribute('aria-pressed',String(other===btn));
    select(); eventOnce('customize'); render();
  });
  parent.append(btn);
  return btn;
}
for(const [label,cells] of Object.entries(motifs)) {
  const btn=option(el('motifs'),label,()=>{motif=label;});
  const icon=document.createElement('canvas');
  icon.width=icon.height=19;
  const c=icon.getContext('2d');
  const main={Snowflake:'#356ea5',Paw:'#783c25',Cat:'#de953e',Heart:'#c41e45',Tree:'#dce9df'};
  cells.forEach((r,y)=>r.forEach((id,x)=>{
    if(!id) return;
    c.fillStyle=['',main[label],label==='Tree'?'#116345':'#352218','#f5b319'][id];
    c.fillRect(x,y,1,1);
  }));
  icon.setAttribute('aria-hidden','true');
  btn.append(icon,label);
}
for(const p of palettes) {
  const b=option(el('colors'),p.name,()=>{palette=p;});
  const stripe=document.createElement('span');
  stripe.className='swatch';
  stripe.style.background='linear-gradient(115deg,'+p.colors[0]+' 45%,'+p.colors[1]+' 45% 69%,'+p.colors[2]+' 69%)';
  b.append(stripe);
}
function render(){
  cancelAnimationFrame(frame);
  const word=lettering(nameField.value);
  el('nameNote').textContent=word!==nameField.value.toUpperCase().trim()?
    'Block letters use A–Z, spaces, hyphens and apostrophes. '+(word?'The chart reads '+word+'.':'The name band is blank.'):'';
  design=panel(word,motifs[motif]);
  el('colorName').textContent=palette.name;
  el('sock').setAttribute('aria-label',palette.name+' stocking with a '+motif.toLowerCase()+(word?' and the name '+word:''));
  if(!el('sock').hidden) stocking(el('sock'),design,palette.colors);
  if(!el('grid').hidden) graph(el('grid'),design,palette,left);
  frame=requestAnimationFrame(()=>{
    graph(el('workGrid'),design,palette,left);
    el('instructions').textContent='Start at the bottom '+(left?'left':'right')+' with the front facing you. Each square is one single crochet. Start each row at its number and turn at the end. Keep turning chains outside the 35 stitches.';
    el('key').replaceChildren(...usedColors(design).map(i=>{
      const item=document.createElement('span'),dot=document.createElement('i');
      dot.style.background=palette.colors[i];item.append(dot,'ABCD'[i]+' · '+palette.yarns[i]);return item;
    }));
    el('lines').replaceChildren(...rows(design,left).map(({number,fromRight,runs})=>{
      const line=document.createElement('li'),heading=document.createElement('strong');
      heading.textContent='Row '+number+(fromRight?' ←  ':' →  ');
      heading.setAttribute('aria-label','Row '+number+' from the '+(fromRight?'right':'left'));
      line.append(heading,runs.map(({count,id})=>count+' '+palette.yarns[id]).join(', '));return line;
    }));
  });
}
function mode(chart){
  el('grid').hidden=!chart;el('sock').hidden=chart;
  el('showGrid').setAttribute('aria-pressed',String(chart));
  el('showSock').setAttribute('aria-pressed',String(!chart));
  el('caption').textContent=chart?'Front panel · 35 stitches × 37 rows':'Digital preview';
  if(chart) eventOnce('chart-view');
  render();
}
el('showGrid').onclick=()=>mode(true);
el('showSock').onclick=()=>mode(false);
nameField.addEventListener('input',()=>{render();eventOnce('customize');});
nameField.addEventListener('focus',()=>nameField.select());
for (const input of document.querySelectorAll('input[name=hand]')) {
  input.addEventListener('change',()=>{left=input.value==='left'; render();});
}
document.querySelector('.rowlink').addEventListener('click',()=>{el('written').open=true;});
el('written').ontoggle=()=>{if(el('written').open) eventOnce('written-rows');};
el('download').onclick=()=>{
  const out=document.createElement('canvas');
  graph(out,design,palette,left,true,lettering(nameField.value));
  const link=document.createElement('a');
  link.href=out.toDataURL('image/png');
  link.download='yarned-'+motif.toLowerCase()+'-chart.png';
  document.body.append(link); link.click(); link.remove();
  eventOnce('download');
};
render();
el('download').disabled=false;

const form=el('signup'),status=form.querySelector('.status'),submit=form.querySelector('button');
function say(msg,kind=''){ status.textContent=msg;status.className='status '+kind; }
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(submit.disabled) return;
  const email=form.elements.email.value.trim();
  if(form.elements.company.value){say('Thank you.');return;}
  if(!form.elements.email.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)){
    say('Please enter a complete email address.','err');form.elements.email.focus();return;
  }
  submit.disabled=true;
  say('Joining…');
  const tester=el('tester').checked;
  const userGroup=tester?'Stocking testers':form.elements.userGroup.value;
  const body=new URLSearchParams({email,source:form.elements.source.value,userGroup});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try {
    const res=await fetch(form.action,{method:'POST',body,signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    const data=await res.json().catch(()=>null);
    if(res.ok && data?.success===true) {
      form.reset();
      say('You’re on the stocking list! Check your inbox in case you need to confirm.','ok');
      eventOnce('signup');
      if(tester) eventOnce('tester');
    } else if(res.status===429) say('Please wait a minute before trying again.','err');
    else say('We couldn’t confirm your signup. Try again or email support@yarned.app.','err');
  } catch {say('Couldn’t reach the waitlist. Check your connection and try again.','err');}
  finally { clearTimeout(timer); submit.disabled=false; }
});
