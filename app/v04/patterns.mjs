// Reusable invitations, not prescriptions or clinical claims.
const neighbourhoodPatterns = [
['open-threshold','The Open Threshold','Neighbours rarely meet','Offer a low-pressure greeting or invitation in a comfortable shared place. Let the other person choose whether to respond.','A public or mutually agreed place','No doorstep pressure; no obligation to enter a home.'],
['common-table','The Common Table','People eat separately','Invite willing neighbours to share food or tea. Notice who is missing and ask what would make joining easier.','An accessible shared table','Respect dietary needs, allergies, costs and consent.'],
['listening-bench','The Listening Bench','Neighbours have few opportunities to be heard','With permission, take turns listening without giving unsolicited advice. Silence and leaving are welcome.','A bench or accessible quiet place','No private disclosure, counselling claim or obligation.'],
['walking-together','Walking Together','Public spaces feel unfamiliar','Choose a safe accessible route together and notice something you each appreciate. Adapt the route to everyone’s needs.','A familiar public route','Offer seated or indoor alternatives; do not publish routes or home addresses.'],
['library-things','The Library of Things','Useful resources remain unused','Ask what people would freely lend, on what terms, and what maintenance is needed. Agree expectations before borrowing.','A permissioned shared space','No public household inventory or pressure to lend.'],
['gift-hour','The Gift of an Hour','Skills and time are unevenly visible','Offer a bounded amount of time for a mutually agreed activity. Make declining and stopping easy.','A mutually agreed setting','No reciprocity debt, unsafe tasks or hidden labour expectations.'],
['living-street','The Living Street','Shared outdoor spaces lack occasions for encounter','With permission, invite a small creative or playful activity in an accessible public space. Leave it well.','A permitted communal space','Keep routes open and respect neighbours, noise, access and local rules.'],
['circle-care','The Circle of Care','People may need support during disruption','Agree voluntary check-ins and a paper fallback with willing neighbours. Review permission and limits regularly.','A private agreed conversation','No public vulnerability list, medical triage or emergency guarantee.'],
['common-hearth','The Common Hearth','A neighbourhood lacks an agreed meeting point','Explore a safe accessible gathering place with permission from its steward. Agree an alternative if unavailable.','A permissioned meeting place','Check actual access and official advice; never enter hazardous areas.'],
['bridge','The Bridge','Existing circles may exclude newcomers','Invite a shared activity across different groups through willing connectors. Ask whose access needs are overlooked.','A neutral accessible space','No forced mixing, identity disclosure or ideological requirement.'],
['art-repair','The Art of Repair','Misunderstandings or broken objects strain relationships','Offer a consensual practical repair activity, or a facilitated conversation if all parties freely choose it.','A safe mutually agreed space','No pressure to reconcile; abuse and immediate danger require appropriate support.']
].map(([id,title,tension,invitation,space,access])=>({id:'trust-'+id,title,context:'Neighbourhood trust: everyday conviviality and mutual care.',tension,invitation,duration:'5–30 minutes, by agreement',space,reciprocity:'Dialogue / support; participation / wellbeing. Offer freely; no debt or ranking.',access,curator:'Rheo · Neighbourhood trust illustrative example',related:['listening','abcd-learning'],status:'example'}));
export const SEED_PATTERNS = [
 ...neighbourhoodPatterns,
 {id:'threshold',title:'The Threshold',context:'Crossing between places, roles or activities.',tension:'The previous context follows us into the next.',invitation:'Notice a sound, the quality of light or the contact of your feet with the ground. Choose a way to arrive.',duration:'30 seconds–2 minutes',space:'A doorway or other transition',reciprocity:'Make room to meet others without carrying the previous encounter into this one.',access:'Remain seated or use any available sense. No need to close your eyes.',curator:'Rheo illustrative example',related:['listening','earth'],status:'example'},
 {id:'listening',title:'A Listening Space',context:'A conversation where everyone wants to be heard.',tension:'Preparing a reply can crowd out listening.',invitation:'By mutual agreement, take turns speaking or resting in silence. Listen without needing to solve the other person’s situation.',duration:'5–15 minutes',space:'A mutually comfortable place',reciprocity:'Make space for another voice without requiring disclosure or agreement.',access:'Speaking is optional; writing, gesture or silence are equally welcome. Stop at any time.',curator:'Rheo illustrative example',related:['threshold','earth'],status:'example'},
 {id:'earth',title:'A Moment with the Living World',context:'A moment of contact with a plant, tree, soil or the weather.',tension:'The living world can become mere background.',invitation:'Notice one texture, movement or sound without disturbing it. Consider one small act of care that the place actually needs.',duration:'2–10 minutes',space:'A garden, window or accessible outdoor place',reciprocity:'Attend to the needs of the more-than-human world without assuming that intervention is helpful.',access:'Use a window or memory if outdoor access is not possible. Avoid touching unfamiliar plants.',curator:'Rheo illustrative example',related:['threshold','listening'],status:'example'},
 ...[
  {
    "id": "abcd-gifts",
    "title": "Hidden Gifts",
    "context": "An individual or group has abilities that go unnoticed.",
    "tension": "Formal roles and qualifications can obscure everyday gifts.",
    "invitation": "Choose privately what you know, can do or care about. If you wish, name one thing you would enjoy sharing and one thing you would like to learn.",
    "duration": "5–15 minutes",
    "space": "A comfortable place",
    "reciprocity": "Curiosity / capacity; participation / wellbeing",
    "access": "No disclosure or contribution required; do not record other people's gifts without consent.",
    "related": [
      "listening",
      "abcd-learning"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-learning",
    "title": "Learning Conversation",
    "context": "Neighbours or colleagues meet without knowing one another well.",
    "tension": "Assumptions and service labels can replace curiosity.",
    "invitation": "By agreement, ask what someone enjoys, knows or would like to learn. Listen; offer a chance to pass. Ask before recording or making introductions.",
    "duration": "10–20 minutes",
    "space": "A mutually comfortable place",
    "reciprocity": "Dialogue / support; curiosity / capacity",
    "access": "Writing or silence are alternatives; do not collect sensitive stories or promise help.",
    "related": [
      "listening",
      "abcd-gifts"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-connector",
    "title": "Community Connector",
    "context": "Two willing people or groups might have complementary interests.",
    "tension": "Resources exist but relationships between them may be missing.",
    "invitation": "Explore a possible introduction with each party separately. Only connect them if both agree; let them decide what happens next.",
    "duration": "5–20 minutes",
    "space": "A meeting place or online",
    "reciprocity": "Dialogue / support; creativity / affordance",
    "access": "No unsolicited introduction, public contact list or claim of consent; no pressure to continue.",
    "related": [
      "abcd-learning",
      "abcd-connect"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-discovery",
    "title": "Neighbourhood Discovery",
    "context": "A locality is familiar but its possibilities may be overlooked.",
    "tension": "Maps of deficits can hide everyday places and resources.",
    "invitation": "Walk, look from a window, or use a public map to notice a place, group or resource. Check whether access is actually possible and what might prevent it.",
    "duration": "15–30 minutes",
    "space": "An accessible local place",
    "reciprocity": "Re-enchantment / resources; curiosity / capacity",
    "access": "No trespass, exact private addresses or photographing people without consent; remote alternatives welcome.",
    "related": [
      "earth",
      "abcd-start"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-start",
    "title": "Start with What Is Here",
    "context": "A group wants to initiate a local project.",
    "tension": "Seeking external resources first can overlook existing capacities; existing assets may still be insufficient.",
    "invitation": "Together list available spaces, materials, skills and relationships, then name what is missing. Choose a small action only if resources, permissions and support are adequate.",
    "duration": "15–30 minutes",
    "space": "A meeting space",
    "reciprocity": "Resources; creativity / affordance; support",
    "access": "Do not treat unmet needs as failures of ingenuity; identify funding, professional help and infrastructure gaps.",
    "related": [
      "abcd-discovery",
      "abcd-sparks"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-sparks",
    "title": "Small Sparks",
    "context": "A locally chosen idea needs a first step.",
    "tension": "Large plans can delay learning or create commitments people did not choose.",
    "invitation": "Choose a small, reversible activity with willing participants. Agree who holds responsibility, what is needed and when to review or stop.",
    "duration": "15–30 minutes planning",
    "space": "A community space",
    "reciprocity": "Creativity / affordance; participation / wellbeing",
    "access": "No financial or labour obligation; secure permissions and appropriate safeguards before acting.",
    "related": [
      "abcd-start",
      "abcd-citizen"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-citizen",
    "title": "Citizen Space",
    "context": "Residents and institutions are discussing a community initiative.",
    "tension": "Institutional support can become control, or services may withdraw under the banner of empowerment.",
    "invitation": "Invite residents to define the agenda and name what institutions can provide. Record decisions, dissent and accountable commitments separately.",
    "duration": "20–45 minutes",
    "space": "An accessible meeting space",
    "reciprocity": "Dialogue / support; transformation / values",
    "access": "Accessible input and independent challenge; public duties and professional services remain accountable.",
    "related": [
      "abcd-sparks",
      "abcd-stories"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-stories",
    "title": "Shared Stories",
    "context": "A community's history or identity is being explored.",
    "tension": "Dominant accounts may obscure diverse experiences.",
    "invitation": "Invite a voluntary story about a place, object or memory. Listen to different accounts without forcing agreement; ask before sharing any story further.",
    "duration": "10–30 minutes",
    "space": "A comfortable shared space",
    "reciprocity": "Transformation / values; dialogue / support",
    "access": "No compelled disclosure; private or anonymous contributions; consent for recording and publication.",
    "related": [
      "listening",
      "abcd-citizen"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-reciprocal",
    "title": "Reciprocal Learning",
    "context": "People with different experience want to learn together.",
    "tension": "Fixed teacher and learner roles can obscure everyone's capacity.",
    "invitation": "Choose a simple activity. Take turns offering a skill, asking a question or observing; allow the roles to change by agreement.",
    "duration": "15–30 minutes",
    "space": "A workshop or shared space",
    "reciprocity": "Curiosity / capacity; participation / wellbeing",
    "access": "No expertise claims or compulsory teaching; use qualified instruction for hazardous activities.",
    "related": [
      "abcd-gifts",
      "abcd-connect"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  },
  {
    "id": "abcd-connect",
    "title": "Connect the Disconnected",
    "context": "Useful resources and willing participants are not yet in relationship.",
    "tension": "An inventory alone does not make an accessible opportunity.",
    "invitation": "Identify two existing portals and ask whether a connection is wanted, feasible and safe. Record only an agreed connection, including its limits.",
    "duration": "10–20 minutes",
    "space": "A local meeting or online",
    "reciprocity": "Creativity / affordance; dialogue / support",
    "access": "Never infer consent from proximity or similarity; no exposure of private information or automatic sharing.",
    "related": [
      "abcd-connector",
      "abcd-reciprocal"
    ],
    "curator": "Rheo · ABCD-inspired illustrative example",
    "status": "example"
  }
]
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

// Upgrade older local libraries without replacing their drafts or overflowing the existing bound.
export function withSeedPatterns(input){
 const existing=validatePatterns(input??SEED_PATTERNS);
 const ids=new Set(existing.map(p=>p.id));
 const missing=SEED_PATTERNS.filter(p=>!ids.has(p.id));
 if(existing.length+missing.length>100)return existing;
 return validatePatterns([...existing,...missing]);
}
