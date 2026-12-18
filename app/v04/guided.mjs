// Progressive browser UI. The hidden legacy DOM retains the existing validated state handlers.
(function guide(){
const $=id=>document.getElementById(id),legacy=$('rheo-legacy'),root=$('rheo-guide');
const all=(q,p=legacy)=>[...p.querySelectorAll(q)].filter(e=>!e.disabled&&!e.closest('[hidden]:not(#rheo-legacy)'));
const txt=x=>(x?.textContent||'').replace(/\s+/g,' ').trim(), attr=(e,n)=>e?.getAttribute(n);
function label(e){
 if(e?.labels?.[0]){const g=e.labels[0].querySelector('.gift-name');const question=e.labels[0].querySelector('strong');if(g&&question)return txt(g)+': '+txt(question);const n=e.labels[0].cloneNode(true);n.querySelectorAll('input,textarea,select,button,[aria-hidden=true]').forEach(x=>x.remove());return txt(n);}
 return txt(e?.querySelector('h2,h3,h4'))||attr(e,'aria-label')||txt(e)||e?.placeholder||e?.name||e?.id||'Open';
}
const panels=()=>all('.tab-panel')[0]?.id.replace('-panel','');
const tab=n=>legacy.querySelector('[data-tab="'+n+'"]')?.click();
let seq=0,state,notice='';
const records=new Map();
function open(draw,{replace=false,leave}={}){
 const parent=replace?state?.parent:state;
 state={key:++seq,parent,draw,leave,backingTab:panels()};records.set(state.key,state);history[replace?'replaceState':'pushState']({guide:state.key},'');render();
}
const screen=(title,text,actions)=>open(()=>({title,text,actions}));
const back=()=>history.back();
addEventListener('popstate',e=>{
 const next=records.get(e.state?.guide);if(!next)return;
 let p=state;while(p&&p.key>next.key){p.leave?.();p=p.parent;}
 state=next;if(next.backingTab&&panels()!==next.backingTab)tab(next.backingTab);notice='';render();
});
function render(){
 const sc=state.draw(), controls=[...(sc.actions||[]),...(state.parent?[['Back',back]]:[])];
 if(controls.length+Boolean(sc.field)>3)throw Error('Rheo screen exceeds three choices');
 const h=document.createElement('h1');h.tabIndex=-1;h.textContent=sc.title;
 const parts=[h];for(const t of [...(sc.text||[]),notice].filter(Boolean)){const p=document.createElement('p');p.textContent=t;if(t===notice)p.role='status';parts.push(p);}
 if(sc.field)parts.push(sc.field);
 const choices=document.createElement('div');choices.className='guide-choices';
 for(const [name,fn] of controls){const b=document.createElement('button');b.type='button';b.className='button '+(name==='Back'?'secondary':'primary');b.textContent=name;b.onclick=()=>{notice='';fn();};choices.append(b);}
 root.replaceChildren(...parts,choices);h.focus({preventScroll:true});window.scrollTo(0,0);
}
// The hidden backing modal must not intercept the active screen's Escape key.
addEventListener('keydown',e=>{if(e.key==='Escape'&&state?.parent){e.preventDefault();e.stopImmediatePropagation();back();}},true);
function status(id){notice=txt($(id));render();}
function toggle(el){el.click();render();}
function details(el){
 if(el.matches('[data-ready]'))return txt(el.closest('label')?.nextElementSibling);
 if(el.matches('[data-project]'))return txt(el.closest('article')?.querySelector('p'));
 if(el.matches('[data-session]'))return (el.getAttribute('aria-pressed')==='true'?'In your plan. ':'')+txt(el.querySelector('.session-time'));
 return [...el.querySelectorAll('p,small')].map(txt).join(' ');
}
function list(title,get,fn=run,intro=''){
 let i=0;
 open(()=>{const a=get();if(!a.length)return {title,text:[intro,'Nothing to show yet.']};i%=a.length;const el=a[i],name=label(el);
 return {title,text:[intro,(i+1)+' of '+a.length,name,details(el)],actions:[[el.matches('[data-ready]')?(el.checked?'Mark not done':'Mark done'):el.matches('[data-session]')?(el.getAttribute('aria-pressed')==='true'?'Remove from my plan':'Add to my plan'):name,()=>fn(el)],...(a.length>1?[['See next',()=>{i=(i+1)%a.length;render();}]]:[])]};});
}
const buttons=ids=>()=>ids.map($).filter(e=>e&&!e.hidden);
function tools(title,ids,intro){list(title,buttons(ids),run,intro);}
function input(e){
 const l=document.createElement('label');l.className='guide-field';l.append(label(e));const f=document.createElement(e.tagName.toLowerCase());
 for(const a of ['type','maxlength','minlength','min','max','step','placeholder','rows','inputmode'])if(e.hasAttribute(a))f.setAttribute(a,e.getAttribute(a));
 if(e.type==='checkbox')f.checked=e.checked;else f.value=e.value;
 for(const n of ['input','change'])f.addEventListener(n,()=>{if(e.type==='checkbox')e.checked=f.checked;else e.value=f.value;e.dispatchEvent(new Event(n,{bubbles:true}));});
 l.append(f);return l;
}
function options(e,done,hint='',isDone=()=>false){
 let i=Math.max(0,e.selectedIndex),multi=e.multiple;
 open(()=>{if(isDone())return {title:'Already saved',text:['Go back to start a new entry.']};const a=[...e.options].filter(x=>!x.disabled);if(!a.length)return {title:label(e),text:[hint,'No options available.'],actions:[['Continue',done]]};i%=a.length;const o=a[i];
 const next=['See next',()=>{i=(i+1)%a.length;render();}];
 const choose=()=>{
   if(multi)o.selected=!o.selected;else e.value=o.value;
   e.dispatchEvent(new Event('change',{bubbles:true})); if(multi)render();else done();
 };
 return {title:label(e),text:[hint,(i+1)+' of '+a.length,txt(o),multi?(o.selected?'Selected':'Not selected'):''],
   actions:multi?[['Edit this choice',()=>screen(txt(o),[o.selected?'Selected':'Not selected'],[[o.selected?'Remove it':'Add it',()=>{choose();back();}]])],['Finish this field',done]]: [['Choose this',choose],...(a.length>1?[next]:[])]};});
}
function multiOptions(e,done,hint='',isDone=()=>false){
 let i=0;
 open(()=>{if(isDone())return {title:'Already saved',text:['Go back to start a new entry.']};const a=[...e.options].filter(x=>!x.disabled);if(!a.length)return {title:label(e),text:['No choices available.'],actions:[['Continue',done]]};i%=a.length;const o=a[i];return {title:label(e),text:[hint,`${i+1} of ${a.length}`,txt(o),o.selected?'Selected':'Not selected'],actions:[['Edit this choice',()=>screen(txt(o),[o.selected?'Selected':'Not selected'],[[o.selected?'Remove it':'Add it',()=>{o.selected=!o.selected;back();}],['Finish this field',done]])],['See next',()=>{i=(i+1)%a.length;render();}]]};});
}
const err=()=>['form-error','gifts-status','pattern-message','curator-message','trust-status','toast'].map($).filter(x=>x&&!x.hidden).map(txt).find(Boolean);
function form(f,title,intro=[],exit=null,extra=[],reviewFirst=false){
 if(!f)return;
 const fields=[...f.elements].filter(e=>e.matches('input:not([type=hidden]),textarea,select')&&!e.disabled);
 const submit=f.querySelector('[type=submit]');
 let done=false, closed=false;
 const onLeave=exit?()=>{closed=true;exit();}:undefined;
 const safe=draw=>()=>done||closed?{title:done?'Already saved':'Draft closed',text:['Go back to start a new entry.']}:draw();
 const review=(start=false)=>open(safe(()=>({title:'Review and save',text:[...intro,...fields.map(x=>label(x)+': '+(x.type==='checkbox'?(x.checked?'Yes':'No'):x.tagName==='SELECT'?[...x.selectedOptions].map(txt).join(', ')||'—':x.value||'—'))],actions:[[reviewFirst?'Save private note':label(submit),save],...(start?[['Edit first',()=>field(0)]]:[])]})),{leave:start?onLeave:null});
 const field=(i)=>{
   if(done||closed)return;const e=fields[i];if(!e)return review();
   const next=()=>{if(!e.checkValidity()){notice=e.validationMessage;render();return;}field(i+1);};
   const hint='Step '+(i+1)+' of '+fields.length;
   if(e.tagName==='SELECT')return (e.multiple?multiOptions:options)(e,next,hint,()=>done||closed);
   open(safe(()=>({title:label(e),text:[hint,e.required?'Required.':'Optional.'],field:input(e),actions:[['Continue',next]]})));
 };
 function save(){
   if(done||closed)return;
   const broken=fields.findIndex(x=>!x.checkValidity());if(broken!==-1)return field(broken);
   const before=panels();
   f.requestSubmit(submit||undefined);
   if(!$('composer').hidden){if(!f.closest('#composer'))return composer();notice=txt($('form-error'))||'Check the details before saving.';render();return;}
   if(f.id==='gifts-form'&&$('gifts-dialog').open){status('gifts-status');return;}
   if(f.id==='gifts-form'||f.closest('#composer')||before!==panels())done=true;
   if(f.id==='gifts-form')return screen('Your notes are saved',['Stored in this browser. Nothing was sent.'],[['My plan',plan]]);
   if(f.id==='portal-form'&&panels()==='portals')return screen('Local note saved',[err()||'Nothing was sent.'],[['Find local ideas',ideas]]);
   if(f.id==='portal-form'&&panels()==='mycelium')return localDetail();
   if(before!==panels())return route(panels());
   notice=err()||'Saved in this browser.';render();
 }
 if(reviewFirst)return review(true);
 open(safe(()=>({title,text:intro,actions:[['Continue',()=>field(0)],...(extra.length?[['Other choices',()=>tools(title,extra)]]:[])]})),{leave:onLeave});
}
function composer(project=false){const f=$('composer').querySelector('form:not([hidden])');if(f.id==='portal-form'){const share=f.elements.shareable;share.disabled=project;if(project)share.checked=false;}
 form(f,txt($('modal-title')),project?['Saved on this device only. Nothing will be sent.']:[...f.querySelectorAll('p.small')].map(txt),()=>$('close-modal').click(),[],project);}
function gift(){form($('gifts-form'),'What can you offer?',['These notes stay in this browser and are not exported. Avoid private details.'],()=>{if($('gifts-dialog').open)$('gifts-close').click();},$('gifts-delete').hidden?[]:['gifts-delete']);}
function search(id,get,use=run){const e=$(id);open(()=>({title:'Search',field:input(e),actions:[['See results',()=>list('Search results',get,use)]]}));}
function run(el){
 if(!el?.isConnected)return;
 const before=panels();if(el.matches('a[href]')){location.assign(el.href);return;}
 el.click();
 if($('gifts-dialog').open){if(el.id!=='gifts-delete')return gift();return status('gifts-status');}
 if(!$('composer').hidden)return composer(el.matches('[data-project]'));
 if(el.id==='share-selected')return prepared();
 if(el.matches('[data-weave]'))return form($('pattern-schedule'),'Plan this activity',['This does not book a venue or notify anyone.']);
 if(el.matches('[data-related]')){const card=$('pattern-'+el.dataset.related);if(card)return patternDetail(card);}
 if(before!==panels()){
   if(panels()==='mycelium'&&el.matches('.directory-item'))return localDetail();
   return route(panels());
 }
 if(el.matches('[data-ready]'))return status('ready-status');
 if(el.id==='import-file'){const once=()=>{notice='Check the import result before continuing.';setTimeout(()=>status('file-result'),500);};el.addEventListener('change',once,{once:true});}
 if(el.id==='ready-clear')return status('ready-status');
 notice=txt($('toast'));render();
}
function route(n){
 tab(n);
 return ({trust,ready:projectsMenu,portals:ideas,exchange,matrix,patterns,fairness,mycelium:connections})[n]?.();
}
function projectsMenu(){screen('Plan with neighbours',['Start with something you can build together.'],[['Start a project',projects],['Check your plan',checklist]]);}
function projects(){tab('ready');list('Start a project',()=>all('[data-project]'),run,'Make a private project note. Nothing is sent.');}
function checklist(){tab('ready');screen('Check your plan',['Keep a paper backup. Follow official advice in an emergency.'],[['Check a step',()=>list('One step at a time',()=>all('[data-ready]'))],['Checklist tools',()=>tools('Checklist tools',['ready-download','ready-clear','ready-exchange'],txt($('ready-cache')) )]]);}
function trust(){tab('trust');screen('Get to know your neighbours',['Convivial resilience means enjoying life together now so we can count on each other when things get hard.'],[['Choose a small step',()=>form($('trust-step-form'),'My next small step',['An optional reminder. Nothing is shared.'],null,['trust-clear'])],['Try something together',patterns]]);}
function ideas(){tab('portals');screen('Find local ideas',['Samples are made up. Check people and places before relying on a note.'],[['See ideas',()=>list('Local ideas',()=>all('#all-portals button'))],['Add or organise ideas',ideaTools]]);}
function ideaTools(){screen('Add or organise ideas',['Notes stay on this device unless you share or export them.'],[['Add a local idea',()=>run($('add-portal'))],['More ways to organise',()=>screen('More ways to organise',[],[['List skills or resources',asset],['Link ideas or try an activity',()=>tools('Ideas and activities',['add-link','asset-patterns'])]])]]);}
function asset(){tab('portals');form($('asset-form'),'List skills or resources',['Check permission and access. Do not record anyone’s private details.']);}
function shareFor(id){const detail=$('detail');if(detail.dataset.guidePortal!==id){const record=[...legacy.querySelectorAll('#all-portals [data-id]')].find(e=>e.dataset.id===id);record?.click();}if(detail.dataset.guidePortal!==id||detail.dataset.guideShare!=='yes'){notice='That note is no longer available to share.';render();return;}run($('share-selected'));}
function localDetail(){const e=$('detail'),id=e.dataset.guidePortal;screen(txt(e.querySelector('h2,h3'))||'About this idea',[...e.querySelectorAll('p,li')].map(txt),e.dataset.guideShare==='yes'?[['Prepare to share by text',()=>shareFor(id)]]:[]);}
function connections(){tab('mycelium');const get=()=>all('#portal-cards button'),show=e=>{e.click();localDetail();};screen('Connections between ideas',['Recorded links do not tell you who to trust.'],[['See connected ideas',()=>list('Connected ideas',get,show)],['Search or choose a topic',()=>screen('Find an idea',[],[['Search local ideas',()=>search('search',get,show)],['Choose a topic',()=>list('Topics',()=>all('#filters button'),el=>{el.click();list('Ideas in this topic',get,show);})]])]]);}
function cards(){return all('#pattern-cards article');}
function patternDetail(e){const name=txt(e.querySelector('h2,h3,h4'))||'About this activity';screen(name,[...e.querySelectorAll('p,li')].map(txt),[['Activity actions',()=>list(name,()=>all('button,a[href]',e))]]);}
function patterns(){tab('patterns');screen('Try an activity',['Find something to do with someone nearby. Examples are not bookings.'],[['See an activity',()=>list('Activity ideas',cards,patternDetail)],['Activity tools',()=>screen('Activity tools',[],[['Search activity ideas',()=>search('pattern-search',cards,patternDetail)],['Plan or draft an activity',()=>screen('Plan or draft',[],[['Plan an activity',()=>form($('pattern-schedule'),'Plan an activity')],['Create a local draft',()=>form($('pattern-form'),'Create a local draft',['Only use material you have permission to share. Saving does not publish the draft.'])]])]])]]);}
function plan(){screen('My plan',['Keep reminders and choices on this device.'],[['Plan my day',matrix],['Checklists and other tools',()=>screen('Checklists and other tools',[],[['Check your plan',checklist],['Other tools',more]])]]);}
function matrix(){tab('matrix');screen('Plan my day',['Example activities are not bookings.'],[['Choose an activity',()=>list('Activities',()=>all('#matrix-grid [data-session]'))],['My activities and tools',()=>screen('My activities and tools',[txt($('path-warning'))],[['See my activities',()=>list('My activities',()=>all('#path-items [data-remove]'))],['Create or print',()=>tools('Create or print',['propose-session','print-path'])]])]]);}
function more(){screen('Other tools',['The ideas are optional.'],[['My notes and sharing',()=>screen('My notes and sharing',[],[['What I can offer',()=>run($('my-gifts'))],['Share or receive by text',exchange]])],['Ideas and settings',()=>screen('Ideas and settings',[],[['Ideas behind Rheo',theory],['Data and files',files]])]]);}
function theory(){screen('Ideas behind Rheo',['Convivial resilience means enjoying life together now so we can count on each other when things get hard.'],[['Try an activity',patterns],['More ideas',()=>screen('More ideas',[],[['Show connections',connections],['Fairness and further reading',()=>screen('Fairness and further reading',[],[['Try the Fairness Lab',fairness],['Read more ideas',()=>location.assign('../../#ideas')]])]])]]);}
function fairness(){tab('fairness');screen('Fairness Lab',['An optional exercise with fictional situations. It does not decide anything for a real community.'],[['Open the exercise',veil],['Exercise settings',()=>screen('Exercise settings',[],[['Choose a situation',()=>options($('veil-scenario'),veil)],['Clear this exercise',()=>screen('Clear this exercise?',['This resets your fictional choices in this browser.'],[['Clear',()=>{$('veil-clear').click();back();} ]])]])]]);}
function veil(){
 let i=0;const panel=$('veil-interactive');
 open(()=>{const a=all('[data-veil-action]',panel);if(a.length)i%=a.length;const b=a[i];
 return {title:txt(panel.querySelector('h3'))||'Fairness exercise',text:[...panel.querySelectorAll('p')].filter(p=>!p.closest('.veil-choice')).map(txt).slice(0,10).concat(b&&a.length>1?[`${i+1} of ${a.length}`,txt(b.querySelector('.veil-choice-description'))]:[]),actions:b?[[label(b),()=>{b.click();i=0;render();}],...(a.length>1?[['See next',()=>{i=(i+1)%a.length;render();}]]:[])]:[]};});
}
function exchange(){
 tab('exchange');
 screen('Share or receive by text',['The browser does not send over Bluetooth itself. Only copy fictional or consented information. Anyone with this text can read it.'],[['Prepare a message',()=>options($('share-select'),()=>{$('prepare').click();prepared();},'Choose one note you have permission to share.')],['Receive a message',()=>open(()=>({title:'Paste a message',field:input($('incoming')),text:['The sender and the information are not verified.'],actions:[['Inspect and import',()=>{$('receive').click();status('exchange-result');}]]}))]]);
}
function prepared(){open(()=>({title:'Review the message',text:['Nothing has been sent. Only copy this text into Bitchat if you choose.',$('outgoing').value,txt($('wire-meta'))],actions:[['Copy message',async()=>{try{if(!$('outgoing').value)throw Error();await navigator.clipboard.writeText($('outgoing').value);notice='Copied. Nothing was sent.';}catch{notice='Select and copy the text above. Nothing was sent.';}render();}]]}));}
function files(){tab('exchange');screen('Data and files',['Import or reset can replace local notes. Export first if you need them.'],[['Import or export',()=>tools('Import or export',['download','import-file'])],['Privacy or reset',()=>screen('Privacy or reset',[],[['Read privacy notes',()=>location.assign('../../privacy.html')],['Reset sample data',()=>run($('reset'))]])]]);}
open(()=>({title:'What would you like to do?',text:['Get to know your neighbours and make a plan together. No account needed. The sample places and activities are made up.'],actions:[['Start a project',projects],['Find local ideas',ideas],['My plan',plan]]}),{replace:true});
const p=new URLSearchParams(location.search);
if(p.get('welcome')==='gifts')gift();
else if(location.hash==='#asset-workshop')asset();
else if(location.hash==='#neighbourhood-projects')projects();
else if(p.has('tab'))route(p.get('tab'));
})();
