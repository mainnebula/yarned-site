import {panel,motifs,palettes,lettering} from './chart.js?v=foot1';
import {stocking} from './render.js?v=foot1';
import {delivery} from './delivery.js';

const el = id => document.getElementById(id);
const nameField=el('name');
let motif='Tree', palette=palettes[0];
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
  if (status?.classList.contains('ok')) say('');
  const word=lettering(nameField.value);
  el('nameNote').textContent=word!==nameField.value.toUpperCase().trim()?
    'Block letters use A–Z, spaces, hyphens and apostrophes. '+(word?'The chart reads '+word+'.':'The name band is blank.'):'';
  const design=panel(word,motifs[motif]);
  el('colorName').textContent=palette.name;
  el('sock').setAttribute('aria-label',palette.name+' stocking with a '+motif.toLowerCase()+(word?' and the name '+word:''));
  stocking(el('sock'),design,palette.colors);
}

const form=el('join'),status=form.querySelector('.status'),submit=form.querySelector('button');
const updates=el('updates'),tester=el('tester'),emailField=el('email');
function say(msg,kind=''){ status.textContent=msg;status.className='status '+kind; }
nameField.addEventListener('input',()=>{render();eventOnce('customize');});
nameField.addEventListener('focus',()=>nameField.select());
updates.onchange=()=>{
  el('offer').hidden=!updates.checked;
  if(!updates.checked) tester.checked=false;
};
updates.onchange();
emailField.oninput=()=>say('');
render();
submit.disabled=false;

form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(submit.disabled||form.elements.company.value) return;
  const email=emailField.value.trim();
  if(!emailField.validity.valid||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)){
    say('Please enter a complete email address.','err');emailField.focus();return;
  }
  const payload={email,word:lettering(nameField.value),motif,color:palettes.indexOf(palette),
    updates:updates.checked,tester:updates.checked&&tester.checked,company:''};
  if(nameField.value.trim()&&!payload.word){
    say('Use A–Z for your name, or clear it for a blank band.','err');nameField.focus();return;
  }
  const inputs=document.querySelectorAll('.controls input, .controls button');
  inputs.forEach(i=>i.disabled=true);
  submit.textContent='Sending…';
  say('Preparing your private link…');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),30000);
  try {
    const res=await fetch(delivery+'/request',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    const data=await res.json().catch(()=>null);
    if(res.ok && data?.ok===true) {
      let msg=data.recent?'We sent this chart recently. Check your inbox or spam folder.':'Check your inbox for your chart link. It may take a few minutes.';
      if(payload.updates&&!data.signup) msg+=' We couldn’t save your waitlist preference.';
      say(msg,'ok'); eventOnce('chart-request');
      if(data.signup) eventOnce('signup');
      if(data.signup&&payload.tester) eventOnce('tester');
    } else if(res.status===429) say('Please wait a minute before requesting another chart.','err');
    else if(res.status===400) say('Check your email and design, then try again.','err');
    else say('We couldn’t send your chart. Please try again or contact support@yarned.app.','err');
  } catch {say('We couldn’t confirm delivery. Check your inbox before trying again.','err');}
  finally {clearTimeout(timer);inputs.forEach(i=>i.disabled=false);submit.textContent='Email my free chart';}
});
