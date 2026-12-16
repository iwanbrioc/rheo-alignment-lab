// My Gifts: private, browser-local welcome; never part of the mesh model.
export const GIFTS_KEY='rheo-my-gifts-v1';
export const GIFT_FIELDS=['head','hands','heart'];
export function normalizeGifts(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid gifts.');
 const out={};
 for(const key of GIFT_FIELDS){const v=input[key]??'';if(typeof v!=='string'||v.length>500)throw Error('Each gift note must be 500 characters or fewer.');out[key]=v.trim();}
 return out;
}
export function readGifts(storage){
 try{
  const raw=storage.getItem(GIFTS_KEY);if(!raw)return {status:'new',notes:normalizeGifts({})};
  const data=JSON.parse(raw);if(data?.version!==1)throw Error('Unknown version.');
  if(data.status==='skipped')return {status:'skipped',notes:normalizeGifts({})};
  if(data.status==='saved')return {status:'saved',notes:normalizeGifts(data.notes)};
 }catch{}
 return {status:'new',notes:normalizeGifts({})};
}
export function saveGifts(storage,notes){
 const normalized=normalizeGifts(notes);
 if(!GIFT_FIELDS.some(k=>normalized[k])){skipGifts(storage);return {status:'skipped',notes:normalized};}
 storage.setItem(GIFTS_KEY,JSON.stringify({version:1,status:'saved',notes:normalized}));
 return {status:'saved',notes:normalized};
}
export function skipGifts(storage){
 storage.setItem(GIFTS_KEY,JSON.stringify({version:1,status:'skipped'}));
}
