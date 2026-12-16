// Only a fixed action identifier is stored; never names, locations or scores.
export const TRUST_KEY='rheo-trust-next-step-v1';
export const TRUST_STEPS=Object.freeze(['hello','table','walk','listen','bridge','repair','rehearse']);
export function readStep(storage){const v=storage.getItem(TRUST_KEY);return TRUST_STEPS.includes(v)?v:'';}
export function writeStep(storage,value){if(value===''){storage.removeItem(TRUST_KEY);return;}if(!TRUST_STEPS.includes(value))throw Error('Choose an available invitation.');storage.setItem(TRUST_KEY,value);}
if(typeof document!=='undefined'){
 const form=document.getElementById('trust-step-form'),status=document.getElementById('trust-status'),clear=document.getElementById('trust-clear');
 if(form&&status&&clear){
  try{form.elements.step.value=readStep(localStorage);}catch{status.textContent='Private storage is unavailable on this device.';}
  const save=value=>{try{writeStep(localStorage,value);form.elements.step.value=value;status.textContent=value?'Your choice is saved on this device.':'Your choice has been cleared.';}catch{status.textContent='Could not save your choice on this device.';}};
  form.addEventListener('submit',e=>{e.preventDefault();save(form.elements.step.value);});
  clear.addEventListener('click',()=>save(''));
 }
}
