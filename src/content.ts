// Level content: areas, findables, decorations, avatar choices and the optional cases.
export type AreaId='quad'|'lab'|'room'|'hill'|'library'|'party'|'commons'|'apartment'|'street'|'depot';
export const AREAS:Record<AreaId,{number:string;name:string;line:string}>={
 quad:{number:'01',name:'THE OLD QUAD',line:'A little room for curiosity.'},
 lab:{number:'02',name:'THE MAKE LAB',line:'What happens if…?'},
 room:{number:'03',name:'ROOM 2B · HALVARD HALL',line:'Make it yours.'},
 hill:{number:'04',name:'LIBRARY HILL',line:'Lamps on. Stars out.'},
 library:{number:'05',name:'HOLLIS LIBRARY',line:'Quiet, mostly.'},
 party:{number:'06',name:'CENTENNIAL NIGHT',line:'A hundred years, one evening.'},
 commons:{number:'07',name:'STUDENT COMMONS',line:'Help, snacks and big decisions.'},
 apartment:{number:'08',name:'MAPLE ST. · APT 3B',line:'Rent is due on the first.'},
 street:{number:'09',name:'MAPLE STREET',line:'Spring, after the rain.'},
 depot:{number:'10',name:'NIGHT BUS DEPOT',line:'Same bus, every night.'},
};
export type Level=1|2|3|4;
export const LEVEL_OF:Record<AreaId,Level>={quad:1,lab:1,room:1,hill:2,library:2,party:3,commons:1,apartment:1,street:4,depot:4};

export interface Findable {id:string;name:string;rare:boolean;area:AreaId;where:string;blurb:string}
export const FINDABLES:Findable[]=[
 {id:'quad-rubber-duck',name:'Rubber duck',rare:false,area:'quad',where:'By the bench east of the statue.',blurb:'One excellent rubber duck. It squeaks with total confidence.'},
 {id:'brass-bus-token',name:'Brass bus token',rare:false,area:'quad',where:'Near the Night Bus stop.',blurb:'Good for one ride on a bus that stopped taking tokens years ago.'},
 {id:'ginkgo-leaf',name:'Golden ginkgo leaf',rare:false,area:'quad',where:'Under the golden tree in the southwest corner.',blurb:'Fan-shaped and butter-yellow. Ginkgo trees have been dropping leaves like this since before the dinosaurs.'},
 {id:'chess-pawn',name:'Runaway chess pawn',rare:false,area:'quad',where:'Under a café table on the west side.',blurb:'The chess club is losing. This may be part of the reason.'},
 {id:'hollis-pin',name:'1962 Hollis Society pin',rare:true,area:'quad',where:'Tucked behind the statue plinth.',blurb:'A tiny enamel bird with one curled tail feather. Somebody noticed that tail a long time ago.'},
 {id:'galaxy-marble',name:'Galaxy marble',rare:true,area:'lab',where:'On a Make Lab windowsill.',blurb:'Glass with a swirl of tiny sparkles inside. It had rolled into a sunny corner.'},
 {id:'paper-crane',name:'Paper crane',rare:false,area:'hill',where:'On the fountain rim.',blurb:'Folded from an old due-date slip. Someone has very patient fingers.'},
 {id:'fortune-slip',name:'Fortune slip',rare:false,area:'hill',where:'By the Night Owl noodle truck.',blurb:'It says “Notice first.” Dev swears he didn’t write it.'},
 {id:'lens-cap',name:'Brass lens cap',rare:false,area:'hill',where:'Near the telescope terrace.',blurb:'From an old telescope. It also fits over a cup of noodles, which is not what it is for.'},
 {id:'clover-bookmark',name:'Four-leaf clover bookmark',rare:false,area:'library',where:'On a reading table.',blurb:'Pressed between two squares of wax paper. Lucky, or at least careful.'},
 {id:'library-card-1962',name:'1962 library card',rare:true,area:'library',where:'Tucked in a book on the returns cart.',blurb:'Made out to “The Make Lab (all of it).” The ink has gone brown with age.'},
 {id:'star-chart',name:'Pocket star chart',rare:true,area:'hill',where:'On the telescope’s storage box.',blurb:'A folding paper star wheel. Turn it to the date and it shows the sky, give or take a cloud.'},
 {id:'centennial-button',name:'Centennial button',rare:false,area:'party',where:'By the stage.',blurb:'Red enamel, a big “100” and a pin that only pokes you a little.'},
 {id:'confetti-star',name:'Foil confetti star',rare:false,area:'party',where:'On the statue’s base.',blurb:'Somebody overdid the confetti. This one landed on Prof. Hollis and stayed.'},
 {id:'kazoo',name:'Kazoo',rare:false,area:'party',where:'On a Beanery table.',blurb:'Plays exactly one note, enthusiastically.'},
 {id:'party-hat',name:'Paper party hat',rare:false,area:'party',where:'On the bench east of the statue.',blurb:'Striped, slightly squashed, still festive.'},
 {id:'ticket-1926',name:'1926 opening-day ticket',rare:true,area:'party',where:'Tucked behind the notice board.',blurb:'“College Town · Opening Day · Admit One.” It has waited a hundred years to be found.'},
 {id:'drake-feather',name:'Curled drake feather',rare:true,area:'party',where:'Near the very serious mallard.',blurb:'One small curled tail feather. You did not pull it; it was simply there, the way good clues are.'},
 // Level 4 (v0.17), Maple Street on a spring morning.
 {id:'transfer-slip',name:'Night Bus transfer slip',rare:false,area:'street',where:'By the bench at the bus stop.',blurb:'Punched for a ride that ended long ago. On the back, in pencil: “Thurs = late?” Somebody else noticed too.'},
 {id:'seed-packet',name:'Sunflower seed packet',rare:false,area:'street',where:'On a raised bed in the community garden.',blurb:'“Plant after the last frost.” The gardeners leave spares in a tin for anyone who wants to grow something.'},
 {id:'shop-bookmark',name:'Second Chapter bookmark',rare:false,area:'street',where:'On the bookstore’s sidewalk cart.',blurb:'“Every book deserves a second chapter.” Printed on the back of an old receipt, to save paper.'},
 {id:'bike-bell',name:'Bike bell',rare:false,area:'street',where:'Beside the bike rack outside Spoke & Wheel.',blurb:'Chrome, a little dented, with a clear, cheerful ring. The bike shop keeps a jar of spares.'},
 {id:'streetcar-token',name:'1926 streetcar token',rare:true,area:'depot',where:'On the shelf above the depot’s parts wall.',blurb:'Brass, stamped “COLLEGE TOWN TRACTION CO. · 1926.” Before the Night Bus, a streetcar ran down Maple Street.'},
 {id:'pressed-blossom',name:'Pressed cherry blossom',rare:true,area:'street',where:'In a library book left on the bookstore bench.',blurb:'Flat and pale pink, inside a Hollis Library book that was due back in 1998. Somebody kept the spring.'},
];
// The certificate in Room 2B counts the centennial year's finds (Levels 1 to 3), so the Level 4 epilogue
// added in v0.17 never takes back a certificate someone has already earned.
export const CORE_FINDS=FINDABLES.filter(f=>LEVEL_OF[f.area]<=3);
export const FINDABLE_IDS=FINDABLES.map(f=>f.id);
export const findable=(id:string)=>FINDABLES.find(f=>f.id===id);

// reward: earned by opening the Hollis capsule. unlock: earned by finishing that Campus Life activity.
export interface Decor {id:string;name:string;layer:'floor'|'object';reward?:boolean;unlock?:ActId}
export const DECOR:Decor[]=[
 {id:'rug',name:'Striped rug',layer:'floor'},
 {id:'fern',name:'Potted fern',layer:'object'},
 {id:'lamp',name:'Arc floor lamp',layer:'object'},
 {id:'books',name:'Stack of books',layer:'object'},
 {id:'beanbag',name:'Beanbag',layer:'object'},
 {id:'side-table',name:'Side table and mug',layer:'object'},
 {id:'lantern',name:'Centennial lantern',layer:'object',reward:true},
 {id:'career-board',name:'Pathways corkboard',layer:'object',unlock:'counselor'},
 {id:'piggy-bank',name:'Piggy bank on a stool',layer:'object',unlock:'apartment'},
 {id:'aid-binder',name:'Shelf of labeled binders',layer:'object',unlock:'aid'},
 {id:'herb-pot',name:'Kitchen herb pots',layer:'object',unlock:'kitchen'},
 {id:'yoga-mat',name:'Rolled-out yoga mat',layer:'floor',unlock:'wellness'},
 {id:'globe',name:'Old library globe',layer:'object',unlock:'timemachine'},
 {id:'chess-set',name:'Chess table',layer:'object',unlock:'oddities'},
 {id:'pennant',name:'Pop-up pennant stand',layer:'object',unlock:'popups'},
 {id:'wildflowers',name:'Pollinator planter',layer:'object',unlock:'ecology'},
];
export const DECOR_IDS=DECOR.map(d=>d.id);
export const ROOM_CELLS=9;
// Room 2B wall paints (Your Corner). Index 0 is the original sage.
export const PAINTS:[string,string][]=[['Sage','#a9bfa8'],['Butter','#e9d39a'],['Lake','#9bb6cf'],['Terracotta','#d49a7a'],['Plum','#b79ab7'],['Chalk','#e8e2d4']];

// Campus Life (v0.7): activities around College Town. Each saves plays, a best score (0–100),
// whether it has been completed, and a few named milestones (flags). The set grows over
// time (v0.14-draft added safety + sexual-health); UI copy uses ACT_IDS.length, not a
// hardcoded count.
export const ACT_IDS=['counselor','apartment','aid','kitchen','wellness','timemachine','oddities','corner','popups','ecology','safety','sexual-health','applications','money','campus-skills','drinking-law','college-history','test-prep'] as const;
export type ActId=typeof ACT_IDS[number];
// The certificate counts the ten activities of the centennial year. Activities added later never take back a certificate
// that somebody has already earned.
export const CORE_ACTS:readonly ActId[]=ACT_IDS.slice(0,10);
export interface ActDef {name:string;place:string;area:AreaId;badge:string;who:string;flags:readonly string[]}
export const ACTS:Record<ActId,ActDef>={
 counselor:{name:'Counselor’s Files',place:'the counseling desk in the Student Commons',area:'commons',badge:'Pathfinder',who:'Ms. Adeyemi, the counselor',flags:['f-maya','f-luis','f-jordan','f-ana','f-kwame','f-bea']},
 apartment:{name:'Real-World Apartment',place:'Apartment 3B on Maple Street, across from the quad',area:'apartment',badge:'Rent Paid',who:'your landlord, Mr. Pruitt',flags:['u-studio','u-shared','u-house','recovered']},
 aid:{name:'Bursar’s Aid Lab',place:'the bursar’s window in the Student Commons',area:'commons',badge:'Fine Print',who:'the bursar’s office',flags:['sorted','compared','loan']},
 kitchen:{name:'Common Kitchen',place:'the Common Kitchen in the Student Commons',area:'commons',badge:'Safe & Tasty',who:'Dev, who cooks for a living',flags:['r-stirfry','r-omelet','r-beans']},
 wellness:{name:'Wellness Center',place:'the Wellness Center in the Student Commons',area:'commons',badge:'Steady Week',who:'the wellness peer educators',flags:['support','planned']},
 timemachine:{name:'Campus Time Machine',place:'the archive corner of the Hollis Library',area:'library',badge:'Time Traveler',who:'Ines, the archivist',flags:['e1926','e1946','e1962','e1972','e1990','e2026']},
 oddities:{name:'Oddities Trail',place:'the Beanery tables on the west side of the quad',area:'quad',badge:'Odd Detective',who:'Theo and the chess club',flags:['board','note','receipts','log','theo','hyp','solved']},
 corner:{name:'Your Corner',place:'the room planner in Room 2B',area:'room',badge:'Homebody',who:'you',flags:['nook','light','path','display','paint']},
 popups:{name:'Courtyard Pop-Ups',place:'the events office in the Student Commons',area:'commons',badge:'Crowd Pleaser',who:'Dev, Theo and Rosa',flags:['market','showcase','openhouse','stand']},
 ecology:{name:'Campus Ecology',place:'the field kit by the lawn on the quad',area:'quad',badge:'Field Notes',who:'Rosa, the birdwatcher',flags:['survey','experiment','strip','lights','leaves']},
 // v0.14-draft (section G1, 2026-12-18): wording DRAFT awaiting Jason's audio review — see REVIEW_SHEET.md.
 safety:{name:'Safety Scenarios',place:'the wellness peer-educator table in the Student Commons',area:'commons',badge:'Safe Keeper',who:'the wellness peer educators',flags:['drink-smart','bystander','escalated','reported']},
 'sexual-health':{name:'Sexual Health Basics',place:'the health-resource shelf in the Student Commons',area:'commons',badge:'Health Smart',who:'the campus health educator',flags:['consent','health-info','quiz-passed']},
 // v0.14-draft section G2 (2026-12-18): practical-life curriculum. Wording DRAFT — REVIEW_SHEET.md section 11.
 applications:{name:'Applications & Involvement',place:'the admissions table in the Student Commons',area:'commons',badge:'Strong Candidate',who:'the admissions student ambassador',flags:['apps-smart','rec-smart','volunteer','recommender-ok']},
 money:{name:'Money & GPA Lab',place:'the financial-literacy workshop corner of the Hollis Library',area:'library',badge:'Money Smart',who:'Sam, the peer money mentor',flags:['fafsa-smart','gpa-smart','aid-read','borrow-smart','gpa-planner']},
 'campus-skills':{name:'Campus Skills',place:'the advising board in the Student Commons',area:'commons',badge:'Campus Smart',who:'the advising office',flags:['map-reader','syllabus-savvy','office-hours','roommate-ready']},
 'drinking-law':{name:'Drinking Law & Safety',place:'the wellness peer-educator table in the Student Commons',area:'commons',badge:'Safety First',who:'the wellness peer educators',flags:['legal-age','never-drive','emergency-ready','safety-passed']},
 'college-history':{name:'College History',place:'the archive corner of the Hollis Library',area:'library',badge:'History Keeper',who:'Ines, the archivist',flags:['kent-state','sourced','history-passed']},
 'test-prep':{name:'Test Prep',place:'the study-skills shelf in the Hollis Library',area:'library',badge:'Prepared Mind',who:'the library study-skills guide',flags:['plan-spaced','quiz-passed','formats-known']},
};
export const actDef=(id:ActId)=>ACTS[id];

export const AVATAR={
 skin:['#f3d2b8','#e2b48f','#c98e66','#a86b47','#7d4a30','#5a3424'],
 hair:['short','curly','long','bun','buzz','wrap'] as const,
 hairNames:['Short','Curly','Long','Bun','Buzz cut','Head wrap'],
 hairColor:['#1f1a17','#4a2e1f','#8a3f22','#d8b26a','#b9b4aa','#2f7f7a'],
 hairColorNames:['Black','Dark brown','Auburn','Blond','Silver','Teal'],
 top:['#2f6e5c','#c6683f','#3f5b8f','#d6a83a','#8b4f7a','#e9e1cf'],
 topNames:['Quad green','Brick orange','Lake blue','Mustard','Plum','Oatmeal'],
 glasses:['none','round','square'] as const,
};
export type HairStyle=typeof AVATAR.hair[number];
export type GlassesStyle=typeof AVATAR.glasses[number];

// "The Goose That Wasn't" — optional. Flags record what the player has done, never a score.
export const FEATURES=['bill','neck','tail','size'] as const;
export const CASE_FLAGS=['started',...FEATURES,'refs','sample','tested','note','revealed','solved'] as const;
export type CaseFlag=typeof CASE_FLAGS[number];
export const featureCount=(flags:readonly string[])=>FEATURES.filter(f=>flags.includes(f)).length;
export const canMakeLabel=(flags:readonly string[])=>flags.includes('revealed')||(flags.includes('note')&&flags.includes('tested'));
export const NPCS=['gus','theo','rosa','ines','sam','dev','lou','noor'] as const;
export const LEVEL_FINDS=(lv:number)=>FINDABLES.filter(f=>LEVEL_OF[f.area]===lv);
export type NpcId=typeof NPCS[number];

export const CLUES:Record<string,string>={
 bill:'Bill: broad and flat with a small nail at the tip. Very duck-like, though a sculptor can simplify any bill.',
 neck:'Neck: short and thick. Many geese have long necks, but a sculptor might shorten one to fit a plinth.',
 tail:'Tail: one feather curls up into a little loop. Male mallards have exactly that curl. Sculptors add flourishes too, so it is a strong clue, not proof.',
 size:'Size: the bird fits in the crook of the professor’s arm. Small for a goose, about right for a duck, unless the sculptor was flattering the professor.',
 refs:'Reference card from Theo: a dot from the communal notice-board pen and a dot from his own art marker, made with permission.',
 sample:'Authorized sample from Rosa: facilities took the label down under posting rules and snipped an inked corner plus a clean margin for a blank.',
 tested:'Ink comparison: the doodle’s bands match the communal pen’s and not the art marker’s. Consistent with the communal pen, which anyone at the board could use. It does not tell us who wrote the label.',
 note:'Rosa’s bird-walk map: “Statue — goose?” She wrote it in her first week, before she ever looked closely. The map has been photocopied for years. She accepts the correction.',
 revealed:'You chose to reveal the answer. That is a perfectly good way to enjoy a mystery.',
 solved:'Theo made a corrected label for the notice board. Case closed, with thanks.',
};

export function nextHint(flags:readonly string[]){
 if(flags.includes('revealed')&&!flags.includes('solved'))return 'You revealed the answer. Theo can make the corrected label whenever you visit the art club table.';
 if(!flags.includes('started'))return 'Take a closer look at the statue in the middle of the quad.';
 if(featureCount(flags)<2)return 'Look closely at the statue’s bird. The bill, neck, tail and size all have something to say.';
 if(!flags.includes('refs'))return 'Theo, at the art club table by the notice board, knows the pens around here.';
 if(!flags.includes('sample'))return 'Rosa, by the lamp post, handles postings for facilities. Ask her about the label.';
 if(!flags.includes('tested'))return 'Take the samples to the Make Lab bench and try Experiment 02.';
 if(!flags.includes('note'))return 'Rosa watches birds. Tell her what you noticed about the statue.';
 if(!flags.includes('solved'))return 'Theo offered to make a corrected label. Go see him.';
 return 'Case closed. Enjoy your Blue Duck print.';
}
export const REVEAL='The statue’s bird is most likely a mallard drake: flat bill, short neck, small size and that curled tail feather. These are clues, not proof, because sculptors take liberties. The “goose” idea traces back to an old bird-walk map. The doodled label is consistent with the communal pen, which means it could have been anyone. Nobody needs to be blamed.';

// Level 2: "The Hollis Time Capsule" — optional. Sources, dates, units and a measured spot.
export const CASE2_FLAGS=['started','zine','dates','paper','log','feet','spot','found','revealed','solved'] as const;
export const FEET_TO_M=.3048;
export const CLUES2:Record<string,string>={
 started:'The centennial poster: the college turns 100 this year (1926–2026). Campus legend says Prof. Hollis sealed a time capsule for this birthday. Nobody knows where it is.',
 zine:'Theo’s zine (a secondary source, written this year) says the capsule is “under the Hollis statue.” It doesn’t say how anyone knows.',
 dates:'Dates check: the statue was dedicated in 1971. The capsule was sealed in 1962, nine years earlier. It can’t have been buried under a statue that didn’t exist yet.',
 paper:'The Quad Courier, 1962 (a primary source, written that week): the capsule was sealed “beneath the new sundial in front of the library.”',
 log:'Facilities log, 1988, from Rosa’s binder: during the steps renovation the sundial was moved 20 feet north, toward the library. Its old base was left in place and paved over.',
 feet:'Dev’s conversion: one foot is exactly 0.3048 meters, so 20 feet is 6.096 meters. Dev lent you a tape measure.',
 spot:'About 6.1 meters south of the sundial, a paving stone shows a faint ring where a base once sat.',
 found:'Rosa wrote a work order, lifted the stone and found a small copper capsule. It’s waiting for Ines at the library.',
 revealed:'You chose to reveal the answer. Rosa and Ines are ready whenever you are.',
 solved:'Ines opened the capsule with gloves on. Its contents are on display in the library. Case closed, a hundred years in the making.',
};
export const canLift=(flags:readonly string[])=>flags.includes('spot');
export function nextHint2(flags:readonly string[]){
 const has=(f:string)=>flags.includes(f);
 if(has('solved'))return 'Case closed. Your Centennial lantern is ready to place in Room 2B.';
 if(has('found'))return 'Bring the capsule to Ines in the library. Archivists open old things carefully.';
 if(has('spot'))return 'Don’t pry up campus yourself. Ask Rosa; she can write a work order.';
 if(has('revealed'))return 'Look at the paving stone about six meters south of the sundial, then ask Rosa to lift it.';
 if(has('feet'))return 'Walk about 6.1 meters south of the sundial and look closely at the paving.';
 if(has('log'))return 'The log is in feet. Dev at the noodle truck is good with numbers.';
 if(has('paper'))return 'Things get moved over the years. Rosa keeps the facilities log; she’s on Library Hill tonight.';
 if(!has('started'))return 'Read the centennial poster on the round kiosk on Library Hill.';
 if(!has('zine'))return 'Theo’s zines are in the kiosk rack. What does the legend say?';
 if(!has('dates'))return 'Ask Ines in the library whether the legend’s dates add up.';
 return 'Old newspapers live on the microfilm reader in the library’s archive corner.';
}
export const REVEAL2='The legend in the zine can’t be right: the statue (1971) is younger than the capsule (1962). The 1962 newspaper puts the capsule under the sundial, and Rosa’s 1988 log says the sundial later moved 20 feet north. Twenty feet is about 6.1 meters, so the capsule is under the ringed paving stone about 6.1 meters south of today’s sundial. Rosa can lift it; Ines can open it.';
export const HOLLIS_LETTER=`To whoever opens this in 2026,

By now the Make Lab is either famous or a parking lot. Either way, I hope someone is still asking “what happens if…?”

In this capsule: a class photograph, a slide rule, twelve letters from students, and a small brass duck we cast in the lab.

About the duck. A mallard drake wandered in through our loading door this spring and would not leave. The students named him Dean. He attended every lecture and approved of none of them. If anyone ever makes a statue of me, I hope they put Dean in it. He was the most serious member of the department.

Notice first. Then ask. Then check.

— M. Hollis, the Make Lab, 1962`;
export const ZINE='From “Stone Faces, Soft Hearts,” issue 3, by the Art Club: “Every campus has a legend. Ours: in 1962, Prof. Hollis buried a time capsule under the Hollis statue, to be opened at the hundredth birthday. Who told us? Everybody. Literally everybody.”';
export const STUDENT_LETTERS=[
 'To whoever is a student in 2026: Do you still have to walk uphill to the library both ways? We do. Also, does the third-floor radiator in Halvard still clank like a marching band? Ours does. — Ruth, class of ’64',
 'Dear Future, I hope you have flying cars. If not, I hope you at least have a better cafeteria. Signed, a hungry engineering student, spring 1962.',
 'I built my first radio in the Make Lab this year. It only picks up one station, and the station is the weather. I love it anyway. Keep building things. — J.T.',
];

// Level 3: "The New Capsule" — optional. Everyone adds something for 2126; you add one thing of your own.
export const CASE3_PEOPLE=['gus','theo','rosa','ines','sam','dev'] as const;
const CONTRIB:Record<string,string>={
 gus:'Gus: the cardboard robot’s arm (it waves now) and a notebook page headed “What happens if…?”',
 ines:'Ines: a catalog card for the capsule itself. Archivists label everything.',
 sam:'Sam: a blank page, folded. Every draft starts as one.',
 dev:'Dev: tonight’s noodle spreadsheet, cost per bowl in 2026. They’ll laugh, or cry.',
};
// Theo and Rosa only mention corrections you have actually helped them make.
export function contributionText(id:string,case1:readonly string[],case2:readonly string[]){
 if(id==='theo')return case2.includes('dates')?'Theo: issue 4 of the zine, with the correction on page one. Future people should know we fixed things.':'Theo: issue 4 of the zine, the one about campus legends. Future people should know what we believed.';
 if(id==='rosa')return (case1.includes('note')?'Rosa: her corrected bird-walk map':'Rosa: her bird-walk map, with notes in three colors of ink')+', and a blank work order, so whoever opens this asks first.';
 return CONTRIB[id];
}
export const contributionCount=(flags:readonly string[])=>CASE3_PEOPLE.filter(p=>flags.includes(p)).length;
export const chosenItem=(flags:readonly string[])=>flags.find(f=>f.startsWith('item:'))?.slice(5)??null;
export const canSeal=(flags:readonly string[])=>flags.includes('started')&&contributionCount(flags)>=3&&!!chosenItem(flags);
export function nextHint3(flags:readonly string[]){
 if(flags.includes('sealed'))return 'Sealed for 2126. Your Centennial group photo hangs in Room 2B.';
 if(!flags.includes('started'))return 'Ines is by the stage with a copper tube. Ask her about it.';
 if(contributionCount(flags)<3)return `Ask your neighbors what they’d put in a new capsule. (${contributionCount(flags)} of at least 3 so far.)`;
 if(!chosenItem(flags))return 'Pick something of your own to add at the stage. A keepsake, or just a note.';
 return 'Everything’s ready. Seal the capsule at the stage.';
}
// Where a keepsake was found, for callbacks in the room, the capsule and the credits.
export const FOUND_IN:Record<AreaId,string>={quad:'on the Old Quad',lab:'in the Make Lab',room:'in Room 2B',hill:'on Library Hill',library:'in the Hollis Library',party:'at the Centennial party',commons:'in the Student Commons',apartment:'in your apartment',street:'on Maple Street',depot:'in the Night Bus depot'};
// Where an unfound keepsake is hiding, for the journal's Finds tab ("Somewhere in …"). Every area has an entry, so a new
// area cannot bring back "Somewhere in undefined" (GREV Z.ai L2). The Commons and the apartment hide no finds today.
export const SOMEWHERE_IN:Record<AreaId,string>={quad:'the quad',lab:'the Make Lab',room:'your room',hill:'Library Hill',library:'the library',party:'the Centennial party',commons:'the Student Commons',apartment:'your apartment',street:'Maple Street',depot:'the Night Bus depot'};
// What your note in the 2126 capsule is about, or null before you choose.
// A keepsake's name inside a sentence: only the first letter drops, so “Hollis Society” keeps its capitals.
export const inSentence=(name:string)=>name.charAt(0).toLowerCase()+name.slice(1);
export function capsuleNote(flags:readonly string[]){const id=chosenItem(flags);if(!id)return null;if(id==='note')return 'tonight, in your own handwriting';const f=findable(id);return f?`your ${inSentence(f.name)}, found ${FOUND_IN[f.area]}`:null;}

// The next step of an optional case you have started, and where it happens, so the HUD and the
// journal can point the way. Only for started, unfinished cases: nobody is nudged into a mystery.
export interface Step {level:Level;case:string;text:string;area:AreaId}
const STEP1:Record<string,AreaId>={features:'quad',refs:'quad',sample:'quad',tested:'lab',note:'quad',solved:'quad'};
const STEP2:Record<string,AreaId>={zine:'hill',dates:'library',paper:'library',log:'hill',feet:'hill',spot:'hill',found:'hill',solved:'library'};
export function nextStep(level:Level,c1:readonly string[],c2:readonly string[],c3:readonly string[],c4:readonly string[]=[]):Step|null{
 if(level===4){if(!c4.includes('started')||c4.includes('solved'))return null;return {level,case:'The Late Bus',text:nextHint4(c4),area:STEP4[need4(c4)]};}
 if(level===1){if(!c1.includes('started')||c1.includes('solved'))return null;
  const need=c1.includes('revealed')?'solved':featureCount(c1)<2?'features':['refs','sample','tested','note','solved'].find(f=>!c1.includes(f))!;
  return {level,case:'The Goose That Wasn’t',text:nextHint(c1),area:STEP1[need]};}
 if(level===2){if(!c2.includes('started')||c2.includes('solved'))return null;const has=(f:string)=>c2.includes(f);
  const need=has('found')?'solved':has('spot')?'found':has('revealed')?'spot':has('feet')?'spot':has('log')?'feet':has('paper')?'log':!has('zine')?'zine':!has('dates')?'dates':'paper';
  return {level,case:'The Hollis Time Capsule',text:nextHint2(c2),area:STEP2[need]};}
 if(!c3.includes('started')||c3.includes('sealed'))return null;
 return {level,case:'The New Capsule',text:nextHint3(c3),area:'party'};
}
// How to get somewhere from where you are: the Night Bus between levels (from outside: the stop is
// outdoors), a door within one.
const OUTSIDE:Partial<Record<AreaId,string>>={lab:'the quad',room:'the quad',library:'Library Hill',commons:'the quad',apartment:'the quad',depot:'Maple Street'};
export function wayTo(from:AreaId,to:AreaId){if(from===to)return '';
 if(LEVEL_OF[from]!==LEVEL_OF[to]){const bus=`take the Night Bus to ${({1:'the Old Quad',2:'Library Hill',3:'Centennial Night',4:'Maple Street'} as const)[LEVEL_OF[to]]}.`;return OUTSIDE[from]?`Head back out to ${OUTSIDE[from]}, then ${bus}`:bus.charAt(0).toUpperCase()+bus.slice(1);}
 return ({quad:'Head back out to the quad.',lab:'The Make Lab door is on the quad.',room:'Room 2B is up in Halvard Hall, on the quad.',commons:'The Student Commons is through the gate behind the statue.',apartment:'Maple Street Apartments are across the street, by the crosswalk on the south side of the quad.',hill:'Head back out onto Library Hill.',library:'The Hollis Library doors are at the north end of the hill.',party:'',street:'Head back out onto Maple Street.',depot:'The Night Bus depot is at the east end of Maple Street.'} as Record<AreaId,string>)[to];}

// Level 4 mystery (v0.17), "The Late Bus": riders say the Night Bus is always late; Lou, the driver, says
// it isn't. Lou's two-week log (made-up numbers) settles it: the bus is on time most nights and late on
// Thursdays, market nights, when this block of Maple Street closes and the bus goes round by Birch Street.
export const CASE4_FLAGS=['started','log','plot','day','rain','noor','market','detour','source','revealed','clear','solved'] as const;
// The 9:40 reaching the Maple Street stop, two weeks: [week, day, rainy, minutes late].
export const LATE_LOG:[1|2,string,boolean,number][]=[[1,'Mon',false,0],[1,'Tue',true,0],[1,'Wed',false,1],[1,'Thu',false,14],[1,'Fri',false,0],[1,'Sat',false,2],[1,'Sun',false,0],
 [2,'Mon',false,0],[2,'Tue',false,1],[2,'Wed',false,0],[2,'Thu',true,12],[2,'Fri',false,0],[2,'Sat',true,1],[2,'Sun',false,0]];
export function logStats(log=LATE_LOG){const m=log.map(r=>r[3]).sort((a,b)=>a-b),n=m.length,sum=m.reduce((a,b)=>a+b,0);return {n,sum,mean:sum/n,median:n%2?m[(n-1)/2]:(m[n/2-1]+m[n/2])/2};}
export const NOTICE4='Thursdays, market nights: this block of Maple Street is closed 5–10 pm, so the Night Bus comes round by Birch Street. It reaches this stop at about 9:52, not 9:40. Other nights: no change.';
// The notice under its heading, as posted.
export const NOTICE4_BODY=NOTICE4.replace(/^Thursdays, market nights: t/,'T');
export const CLUES4:Record<string,string>={
 started:'Notes taped to the bus stop timetable on Maple Street: “ALWAYS LATE!!”, “Waited forever Thurs.” and “Is this timetable fiction?” Lou, the driver, says the bus isn’t late. Somebody’s wrong. Or nobody is.',
 log:'Lou keeps a log of every run: when the 9:40 reaches the Maple Street stop. Two weeks of it are on the dispatcher’s counter in the depot. (The numbers in this game are made up.)',
 plot:'Fourteen nights. The mean delay is 31 ÷ 14, about 2.2 minutes. The median, the middle of the lined-up delays, is 0. Most nights the bus is right on time.',
 day:'The two very late nights are both Thursdays: 14 minutes, then 12. Every other night was within 2 minutes.',
 rain:'Rainy Tuesday: 0 minutes late. Rainy Saturday: 1. Dry Thursday: 14. Comparing like with like, it’s the day, not the weather.',
 noor:'Noor, the apprentice mechanic: it’s the same bus every night, Bus 7. A worn part would make it late every night, not one night a week.',
 market:'Rosa: on Thursdays this block of Maple Street closes from 5 to 10 pm for the farmers’ market.',
 detour:'Lou: on market nights the bus comes round by Birch Street instead. That adds about 12 minutes.',
 source:'The printed timetable at the stop is dated spring 2019. The market began in 2023. The timetable shows only the 2019 plan, and it has gone stale; Lou’s log, written on every run, shows what really happens.',
 revealed:'You chose to reveal the answer. Sam, outside the bookstore, can help you word a notice.',
 clear:'Your notice, tightened with Sam: “'+NOTICE4+'”',
 solved:'Lou posted the notice at the dispatcher’s window and over the old timetable. Nobody was at fault: the market and the timetable were each made sensibly, separately. Case closed.',
};
export const REVEAL4='The Night Bus isn’t always late. Most nights it’s on time: the median delay is 0 minutes, and the mean is about 2.2. It’s late on Thursdays, market nights, when this block of Maple Street closes and Lou drives round by Birch Street, about 12 minutes more. Rain isn’t the cause; the other rainy nights were on time. The printed timetable is older than the market. Sam can help you word a clear notice, and Lou can post it.';
// Which case-4 step comes next, and where it happens.
export function need4(c:readonly string[]){const has=(f:string)=>c.includes(f);
 return has('clear')?'solved':has('source')||has('revealed')?'clear':has('detour')?'source':has('market')?'detour':has('rain')?'market':!has('log')?'log':!has('plot')?'plot':!has('day')?'day':'rain';}
const STEP4:Record<string,AreaId>={log:'depot',plot:'depot',day:'depot',rain:'depot',market:'street',detour:'depot',source:'street',clear:'street',solved:'depot'};
export function nextHint4(c:readonly string[]){const has=(f:string)=>c.includes(f);
 if(has('solved'))return 'Case closed. The framed notice hangs in Room 2B.';
 if(!has('started'))return 'Read the timetable at the bus stop on Maple Street.';
 return ({log:'Ask Lou, the driver, in the depot. Drivers keep records.',plot:'Read Lou’s log on the dispatcher’s counter in the depot. How late is the bus on a typical night?',day:'Look at Lou’s log again. Which nights were the late ones?',rain:'The second Thursday was rainy. Check the log’s weather column: could rain explain it?',
  market:has('noor')?'Something else changes on Thursdays. Rosa is out on Maple Street by the market banner.':'Is it the bus? Noor in the depot would know. Or what else happens on Thursdays? Rosa is out on Maple Street.',
  detour:'Ask Lou in the depot which way the bus goes on market nights.',source:'Look at the printed timetable at the stop again. When was it made?',clear:'Sam is outside the bookstore on Maple Street. Ask for help with the wording.',solved:'Take your notice to Lou in the depot to post.'} as Record<string,string>)[need4(c)];}

// Hands-on activities (v0.10). They keep their own progress, apart from the ten Campus Life badges,
// so nothing earned before this update (badges, the certificate) can be taken away.
export const HAND_IDS=['bridge','zine','cafe','career-radiology','career-mechanic','career-coding','career-chef'] as const;
export type HandId=typeof HAND_IDS[number];
export interface HandDef {name:string;place:string;area:AreaId;who:string;keep:string;flags:readonly string[]}
export const HANDS:Record<HandId,HandDef>={
 bridge:{name:'Gus’s Paper Bridge',place:'the paper bridge table in the Make Lab, by the pegboard',area:'lab',who:'Gus',keep:'paper-bridge',flags:['tested','brief1','brief2','brief3']},
 zine:{name:'Theo’s Mini Zine',place:'the art club table on the east side of the quad',area:'quad',who:'Theo',keep:'framed-zine',flags:['pinned']},
 cafe:{name:'Dev’s Beanery Round',place:'the Beanery window on the west side of the quad',area:'quad',who:'Dev',keep:'beanery-mug',flags:['served','helped']},
 // v0.14-draft section G3 (2026-12-18): career try-outs. Wording DRAFT — REVIEW_SHEET.md section 12.
 'career-radiology':{name:'Imaging Tech Try-Out',place:'the imaging club table in the Student Commons',area:'commons',who:'the imaging club volunteer',keep:'rad-pin',flags:['scans','modality','alara','spec-ct','spec-mri','spec-ultrasound']},
 'career-mechanic':{name:'Mechanic Try-Out',place:'the training bench in the Make Lab',area:'lab',who:'the shop mentor',keep:'mech-wrench',flags:['diag','ordered','shop-safe','spec-brakes','spec-electrical','spec-ev']},
 'career-coding':{name:'Developer Try-Out',place:'the coding club corner of the Hollis Library',area:'library',who:'the coding club',keep:'code-sticker',flags:['isolated','fixed','spec-web','spec-data','spec-security']},
 'career-chef':{name:'Line Cook Try-Out',place:'the practice kitchen counter in the Student Commons',area:'commons',who:'the kitchen lead',keep:'chef-towel',flags:['sequenced','temps-safe','clean-kitchen','on-time','spec-baking','spec-care','spec-lead']},
};
// Keepsakes you earn by doing, not ones found lying around. They join the room display, but the
// count of 18 finds (and everything that depends on it) stays exactly as it was.
export interface Keep {id:string;name:string;blurb:string;from:HandId}
export const KEEPS:Keep[]=[
 {id:'paper-bridge',name:'Paper bridge model',blurb:'One sheet of printer paper, folded until it meant it. Gus signed the base: “Tested.”',from:'bridge'},
 {id:'framed-zine',name:'Your framed zine cover',blurb:'Your own cover, framed by Theo. The original is pinned to the notice board.',from:'zine'},
 {id:'beanery-mug',name:'Beanery mug',blurb:'Green, chipped on purpose (Dev says), with a tiny bean on the side. Thanks for the round.',from:'cafe'},
 // Section G3 career keepsakes (blurb wording DRAFT — REVIEW_SHEET.md section 12).
 {id:'rad-pin',name:'Imaging club pin',blurb:'A small enamel pin shaped like a lead apron: “Read first, expose second.”',from:'career-radiology'},
 {id:'mech-wrench',name:'Training-bench wrench',blurb:'A 10 mm combination wrench from the practice bench, tagged with your name.',from:'career-mechanic'},
 {id:'code-sticker',name:'“It works now” sticker',blurb:'A laptop sticker from the coding club: a little bug with a line through it.',from:'career-coding'},
 {id:'chef-towel',name:'Line cook’s towel',blurb:'A folded kitchen towel embroidered with your station number. Smells faintly of garlic.',from:'career-chef'},
];
export const KEEP_IDS=KEEPS.map(k=>k.id);
// Name, story and origin of anything you can display: a find or an earned keepsake.
export function keepsakeInfo(id:string){const f=findable(id);if(f)return {name:f.name,blurb:f.blurb,rare:f.rare,from:`Found ${FOUND_IN[f.area]}. ${f.where}`};
 const k=KEEPS.find(x=>x.id===id);return k?{name:k.name,blurb:k.blurb,rare:false,from:`Earned at ${HANDS[k.from].name}, ${HANDS[k.from].place}.`}:undefined;}
// Dev's Beanery Round: three orders a round, one for each of Theo, Rosa and Gus. The cards describe
// the person, not their name, so reading them is the little puzzle.
export const CAFE_PEOPLE=['theo','rosa','gus'] as const;
export interface Order {id:string;to:typeof CAFE_PEOPLE[number];item:string;card:string;thanks:string}
export const ORDERS:Order[]=[
 {id:'t-cortado',to:'theo',item:'oat-milk cortado',card:'For the art club table. “Extra foam, for the drawing.”',thanks:'“Extra foam! I’m going to draw it before I drink it. Thank you.”'},
 {id:'t-bun',to:'theo',item:'cardamom bun',card:'For whoever has ink on their sleeves and a stack of zines.',thanks:'“How did Dev know? Oh. The ink. Fair. Thank you!”'},
 {id:'r-tea',to:'rosa',item:'iced tea with two lemons',card:'For the person fixing the lamp. “Two lemons, she was very clear.”',thanks:'“Two lemons. Perfect. Tell Dev the lamp says thanks too.”'},
 {id:'r-soup',to:'rosa',item:'lentil soup to go',card:'For facilities, on the ladder. “Anything hot, please.”',thanks:'“Hot soup and a working lamp. Best afternoon this week.”'},
 {id:'g-coffee',to:'gus',item:'very large black coffee',card:'For the Make Lab. “Biggest cup you have. He’ll know.”',thanks:'“Ah, the experimental quantity. Thank you, truly.”'},
 {id:'g-scone',to:'gus',item:'blueberry scone',card:'For the professor who labels everything, even the scones.',thanks:'“A scone! I will label it ‘scone’ and then eat it immediately.”'},
];
export const ORDER_IDS=ORDERS.map(o=>o.id);
// Where each order sits on the tray you carry: one place per person, left to right.
export const ORDER_SLOT:Record<string,number>=Object.fromEntries(ORDERS.map(o=>[o.id,CAFE_PEOPLE.indexOf(o.to as typeof CAFE_PEOPLE[number])-1]));
// Theo's Mini Zine: bounded choices, saved with your visit. Player text is always drawn as text.
export const ZINE_KIT={templates:['Quad Gazette','Field Notes','Night Bus Weekly'],bgs:['#f4ecd8','#e9d39a','#9bb6cf','#d49a7a','#b7d1a8','#2f453d'],stickers:['Duck','Star','Ginkgo leaf','Bus','Lamp','Mug','Book','Swirl'],maxStickers:8,title:24,caption:60} as const;

export const CREDITS=[
 ['Idea, planning and direction','Jason Moon'],
 ['Level 1 plan, Gus, Theo, Rosa and the goose mystery','Jason Moon’s College Town planning, with ChatGPT'],
 ['Stage 1 prototype (v0.1)','ChatGPT / Codex'],
 ['Building Levels 1–3; Level 2–3 story, Ines, Sam and Dev (v0.2–v0.5)','Claude Code'],
 ['Hands-on: the paper bridge, the mini zine, the Beanery round and the full collection display (v0.10)','Claude Code, from Jason Moon’s request and GPT’s activity brief'],
 ['Campus Life: ten activities, the Student Commons and Apartment 3B (v0.7)','Claude Code, from Jason Moon’s expansion brief'],
 ['Made with','three.js and a great deal of procedural paint'],
 ['Level 4, Maple Street: the spring epilogue, Lou, Noor and “The Late Bus” (v0.17)','Claude Code, from the approved Level 4 proposal'],
 ['Starring','Gus, Theo, Rosa, Ines, Sam, Dev, Lou, Noor, Prof. Hollis and Dean'],
];
