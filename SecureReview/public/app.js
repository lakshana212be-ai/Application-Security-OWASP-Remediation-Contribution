'use strict';
const $=id=>document.getElementById(id);
let controls=[], current=null;
const message=text=>{$('message').textContent=text;};
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
function invalidate(){
  current=null;$('export').disabled=true;$('percent').textContent='—';$('bar').value=0;
  $('verified').textContent='0';$('gaps').textContent='0';$('pending').textContent=String(controls.length);
  $('queue').replaceChildren(node('p','Calculate a review to see the remediation queue.','empty'));
}
function render(){
  $('controls').replaceChildren();
  for(const c of controls){
    const article=node('article',undefined,'control');
    article.append(node('div',c.area+' · '+c.priority+' priority','meta'),node('h3',c.title),node('p',c.detail));
    const status=node('label','Status'), select=node('select'); select.id='status-'+c.id;
    for(const [value,label] of [['pending','Pending review'],['verified','Verified with evidence'],['gap','Needs remediation']]){
      const option=node('option',label);option.value=value;select.append(option);
    }
    status.append(select);
    const note=node('label','Evidence / notes (do not include secrets)'), textarea=node('textarea');textarea.id='note-'+c.id;textarea.maxLength=500;textarea.placeholder='Reference a file, test, or review finding…';note.append(textarea);
    article.append(status,note);$('controls').append(article);
  }
}
function show(result){
  current=result;$('percent').textContent=result.coverage+'%';$('bar').value=result.coverage;
  for(const id of ['verified','gaps','pending'])$(''+id).textContent=result[id];
  $('queue').replaceChildren();
  const gaps=result.checks.filter(c=>c.status==='gap').sort((a,b)=>(a.priority==='High'?0:1)-(b.priority==='High'?0:1));
  for(const item of gaps){const box=node('article',undefined,'queue-item');box.append(node('h3',item.title+' · '+item.priority),node('p',item.recommendation));$('queue').append(box);}
  if(!gaps.length)$('queue').append(node('p','No gaps recorded. Pending controls still require review.','empty'));
  $('export').disabled=false; message('Assessment calculated.');
}
async function load(){
  try{const res=await fetch('/api/assessment');if(!res.ok)throw Error();const data=await res.json();controls=data.controls;render();invalidate();$('review').disabled=false;$('reset').disabled=false;}
  catch{$('controls').replaceChildren(node('p','Could not load controls. Refresh after checking the API.'));}
}
$('review').addEventListener('click',async()=>{
  const btn=$('review');btn.disabled=true;invalidate();message('Calculating…');
  const body={project:$('project').value,checks:controls.map(c=>({id:c.id,status:$('status-'+c.id).value,evidence:$('note-'+c.id).value}))};
  try{
    const res=await fetch('/api/assessment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await res.json();if(!res.ok)throw Error(data.error || 'Assessment failed.');
    const latest={project:$('project').value,checks:controls.map(c=>({id:c.id,status:$('status-'+c.id).value,evidence:$('note-'+c.id).value}))};
    if(JSON.stringify(latest)!==JSON.stringify(body)){message('Inputs changed. Calculate again.');return;}
    show(data);
  }catch(e){message(e.message || 'Assessment failed.');}
  finally{btn.disabled=false;}
});
$('controls').addEventListener('input',()=>{invalidate();message('Changes not calculated.');});
$('project').addEventListener('input',()=>{invalidate();message('Changes not calculated.');});
$('reset').addEventListener('click',()=>{render();invalidate();message('Review reset.');});
$('export').addEventListener('click',()=>{
  if(!current)return;
  const report=JSON.stringify({...current,generatedAt:new Date().toISOString()},null,2);
  const url=URL.createObjectURL(new Blob([report],{type:'application/json'}));const a=document.createElement('a');
  a.href=url;a.download='appsec-assessment.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
load();
