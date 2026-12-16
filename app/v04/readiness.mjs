// Local self-reported preparation; not a score, guarantee or shared record.
const TASKS=[["supplies","Household essentials","Plan food, drinking water, medication, cash, torch, radio and power banks according to household needs and official guidance."],["gifts","Know our gifts","Invite willing neighbours to discover head, hands and heart; no public personal details or obligation to contribute."],["meeting","Agree a meeting place","Choose a safe, accessible, permissioned meeting point and paper fallback. Avoid hazardous routes and never imply that a location is verified."],["checkins","Agree check-ins","With consent, agree how people will check in on one another, including residents without smartphones. Do not create a public list of vulnerable people."],["resources","Discover shared resources","Identify possible local offers such as tools, food, practical skills or charging, with availability and access confirmed by the steward."],["offline","Rehearse an offline opening","While it is safe to do so, load Rheo, then disable internet access, reopen it and inspect local records. Restore connectivity after the test."],["exchange","Rehearse a neighbour exchange","With willing peers, test manual Bitchat transfer or direct file transfer using fictional records. A sent token is not proof of receipt."],["paper","Keep a paper backup","Write down key contacts, meeting arrangements and official information sources on paper. Protect private details."],["review","Review together","Agree when to review arrangements, address gaps and renew consent. Keep professional services and emergency routes available."]];
const KEY='rheo-ready-v1';
const $=id=>document.getElementById(id);
const boxes=[...document.querySelectorAll('[data-ready]')];
const allowed=new Set(TASKS.map(t=>t[0]));
function load(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return new Set(Array.isArray(a)?a.filter(k=>allowed.has(k)):[]);}catch{return new Set();}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(boxes.filter(b=>b.checked).map(b=>b.dataset.ready)));$('ready-status').textContent='Saved in this browser.';}catch{$('ready-status').textContent='Unable to save on this device. Download or write down your checklist.';}}
const checked=load();boxes.forEach(b=>{b.checked=checked.has(b.dataset.ready);b.addEventListener('change',save);});
$('ready-clear').addEventListener('click',()=>{boxes.forEach(b=>{b.checked=false;});save();});
$('ready-download').addEventListener('click',()=>{
 const text=['Rheo — neighbourhood readiness checklist','Personal notes on preparation; not a safety certificate. Follow official advice and keep paper contacts.','',...TASKS.flatMap(([id,title,desc])=>[(boxes.find(b=>b.dataset.ready===id)?.checked?'[x] ':'[ ] ')+title,desc,'']),'Native automatic Bluetooth mesh is not available. Never wait for a mesh reply in an emergency.'].join('\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='rheo-neighbourhood-checklist.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
const CACHE='rheo-mesh-v04-20261216-commons';
const REQUIRED=['./','./index.html','./style.css','./veil.css','./app.mjs','./model.mjs','./patterns.mjs','./gifts.mjs','./gifts-ui.mjs','./readiness.mjs', './commons.mjs', './commons-ui.mjs', '../mesh-engine.mjs','./bitchat-carrier.mjs','./veil-core.mjs','./veil-lab.mjs','./manifest.webmanifest'];
async function checkCache(){
 const el=$('ready-cache');
 try{
  if(!('serviceWorker' in navigator)||!('caches' in window)){el.textContent='Offline cache capability unavailable in this browser.';return;}
  if(!navigator.serviceWorker.controller){el.textContent='This page is not yet controlled by an offline service worker. Open online and reload before testing.';return;}
  if(!(await caches.keys()).includes(CACHE)){el.textContent='The current release cache is not present. Reopen online before testing.';return;}
  const c=await caches.open(CACHE);
  const found=await Promise.all(REQUIRED.map(path=>c.match(new URL(path,location.href).href)));
  el.textContent=found.every(Boolean)?'The current release cache contains the expected app files. Now test an actual offline reopen.':'Some app files are missing from the cache. Reopen online and test again.';
 }catch{el.textContent='Could not inspect the offline cache. Test an offline reopen manually.';}
}
$('ready-refresh').addEventListener('click',checkCache);
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',checkCache);
checkCache();
