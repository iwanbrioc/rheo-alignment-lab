// Reusable invitations, not prescriptions or clinical claims.
export const SEED_PATTERNS = [
 {id:'threshold',title:'The Threshold',context:'Crossing between places, roles or activities.',tension:'The previous context follows us into the next.',invitation:'Notice a sound, the quality of light or the contact of your feet with the ground. Choose a way to arrive.',duration:'30 seconds–2 minutes',space:'A doorway or other transition',reciprocity:'Make room to meet others without carrying the previous encounter into this one.',access:'Remain seated or use any available sense. No need to close your eyes.',curator:'Rheo illustrative example',related:['listening','earth'],status:'example'},
 {id:'listening',title:'A Listening Space',context:'A conversation where everyone wants to be heard.',tension:'Preparing a reply can crowd out listening.',invitation:'By mutual agreement, take turns speaking or resting in silence. Listen without needing to solve the other person’s situation.',duration:'5–15 minutes',space:'A mutually comfortable place',reciprocity:'Make space for another voice without requiring disclosure or agreement.',access:'Speaking is optional; writing, gesture or silence are equally welcome. Stop at any time.',curator:'Rheo illustrative example',related:['threshold','earth'],status:'example'},
 {id:'earth',title:'A Moment with the Living World',context:'A moment of contact with a plant, tree, soil or the weather.',tension:'The living world can become mere background.',invitation:'Notice one texture, movement or sound without disturbing it. Consider one small act of care that the place actually needs.',duration:'2–10 minutes',space:'A garden, window or accessible outdoor place',reciprocity:'Attend to the needs of the more-than-human world without assuming that intervention is helpful.',access:'Use a window or memory if outdoor access is not possible. Avoid touching unfamiliar plants.',curator:'Rheo illustrative example',related:['threshold','listening'],status:'example'}
];
const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,55}$/.test(id);
const fields={title:100,context:400,tension:400,invitation:1000,duration:100,space:70,reciprocity:400,access:400,curator:100};
export function validatePatterns(input){
 if(!Array.isArray(input)||input.length>100)throw Error('Invalid or oversized pattern library.');
 const seen=new Set();
 const patterns=input.map(p=>{
  if(!p||!idOK(p.id)||seen.has(p.id)||!Array.isArray(p.related)||p.related.length>20||new Set(p.related).size!==p.related.length||p.related.some(id=>!idOK(id)||id===p.id))throw Error('Invalid pattern identifier or connections.');
  seen.add(p.id);const out={id:p.id};
  for(const [key,max] of Object.entries(fields)){
   if(typeof p[key]!=='string'||!p[key].trim()||p[key].length>max)throw Error('Complete the pattern field: '+key);
   out[key]=p[key].trim();
  }
  // Imported content cannot assert review or approval.
  const seed=SEED_PATTERNS.find(s=>s.id===p.id);
  out.status=seed&&Object.keys(fields).every(k=>out[k]===seed[k])&&JSON.stringify(p.related)===JSON.stringify(seed.related)?'example':'draft';
  out.related=[...p.related];return out;
 });
 if(patterns.some(p=>p.related.some(id=>!seen.has(id))))throw Error('Related pattern is missing.');
 return patterns;
}
export function patternSessionDetails(pattern,portalId,start,end,space){
 if(!pattern)throw Error('Choose a pattern.');
 return {portalId,title:pattern.title,start,end,space,description:'Sensory pattern: '+pattern.title,patternId:pattern.id};
}
