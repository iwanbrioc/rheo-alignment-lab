import {GIFT_FIELDS,readGifts,saveGifts,skipGifts} from './gifts.mjs';
const $=id=>document.getElementById(id);
const dialog=$('gifts-dialog'),form=$('gifts-form'),status=$('gifts-status');
const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
let profile=readGifts(storage);
function openGifts(){
 if(dialog.open)return;
 profile=readGifts(storage);
 for(const key of GIFT_FIELDS)form.elements[key].value=profile.notes[key];
 $('gifts-delete').hidden=profile.status!=='saved';
 $('gifts-skip').textContent=profile.status==='saved'?'Close without changes':'Explore without registering';
 status.textContent='';
 dialog.showModal();
}
function dismiss(){
 // Never overwrite existing notes or retain unsaved text on dismissal.
 if(profile.status==='new'){try{skipGifts(storage);profile=readGifts(storage);}catch{}}
 dialog.close();form.reset();
}
$('my-gifts').addEventListener('click',openGifts);
$('gifts-close').addEventListener('click',dismiss);
$('gifts-skip').addEventListener('click',dismiss);
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
form.addEventListener('submit',e=>{
 e.preventDefault();
 try{profile=saveGifts(storage,Object.fromEntries(GIFT_FIELDS.map(k=>[k,form.elements[k].value])));dialog.close();form.reset();}
 catch(err){status.textContent='Your gifts were not saved. Browser storage may be unavailable. You can copy your notes or explore without registering.';}
});
$('gifts-delete').addEventListener('click',()=>{
 if(!window.confirm('Delete the gift notes saved in this browser? Other portals and pathways will not change.'))return;
 try{skipGifts(storage);profile=readGifts(storage);form.reset();$('gifts-delete').hidden=true;$('gifts-skip').textContent='Explore without registering';status.textContent='Your saved gift notes have been deleted.';}
 catch{status.textContent='Unable to delete the saved notes. Clear this site’s browser data if needed.';}
});
const params=new URLSearchParams(location.search);
if(params.get('welcome')==='gifts'||(profile.status==='new'&&!params.has('tab')&&!location.hash))openGifts();
