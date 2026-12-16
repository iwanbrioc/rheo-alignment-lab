import {openCommons} from './commons-store.mjs';
import {commonsPacket,visibleCommons} from './commons.mjs';

const get=id=>document.getElementById('commons-'+id);
const compose=get('compose'), exchange=get('exchange'), status=get('status'), wire=get('wire');
const posts=get('posts');
let store,busy=false;
const tell=message=>{status.textContent=message;};
function render(records){
  posts.replaceChildren();
  for(const record of visibleCommons(records)){
    const li=document.createElement('li'), title=document.createElement('strong');
    title.textContent=record.body.title; li.append(title);
    const detail=document.createElement('p');
    detail.textContent=record.body.type+' · '+record.body.area+' · '+record.body.note;
    li.append(detail);
    if(record.author===store.author){
      const button=document.createElement('button');
      button.type='button'; button.textContent='Withdraw '+record.body.title;
      button.onclick=()=>run(async()=>{
        render(await store.add({type:'withdraw',target:record.id}));
        tell('Withdrawal saved. Share an updated export to pass it on.');
      });
      li.append(button);
    }
    posts.append(li);
  }
  if(!posts.children.length){
    const li=document.createElement('li'); li.textContent='No current posts on this device.'; posts.append(li);
  }
}
async function run(action){
  if(!store||busy) return;
  busy=true;
  try{await action();}catch(error){tell(error.message);}
  finally{busy=false;}
}
compose.addEventListener('submit',event=>{
  event.preventDefault();
  void run(async()=>{
    const fields=new FormData(compose);
    const values=Object.fromEntries(['type','title','area','note'].map(key=>[key,String(fields.get(key)).trim()]));
    render(await store.add({...values,expires:Date.now()+7*86400000}));
    compose.reset(); tell('Post saved on this device. It expires in seven days.');
  });
});
get('export').onclick=()=>run(async()=>{
  wire.value=commonsPacket(await store.read()); wire.focus(); wire.select();
  tell('Export ready to copy. Nothing was sent.');
});
get('import').onclick=()=>run(async()=>{
  render(await store.import(wire.value.trim())); wire.value='';
  tell('Verified exchange merged. Claims are still unverified.');
});
openCommons().then(async result=>{
  store=result; render(await store.read());
  compose.querySelector('fieldset').disabled=false; exchange.disabled=false;
  tell('Board available on this device.');
}).catch(error=>tell(error.message));
