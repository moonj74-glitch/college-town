import { canMakeLabel, featureCount, type AreaId, type NpcId } from './content';
import { flag, flag2, flag3, PRINT_ID, type Save } from './state';
// A topic can change the visit (case notes, a gift). Personal questions may be politely declined; nothing is lost.
export interface Topic {id:string;ask:string;reply:(s:Save)=>string;when?:(s:Save)=>boolean;effect?:(s:Save)=>Save;notice?:string;personal?:boolean;caseTopic?:boolean}
export interface Npc {id:NpcId;name:string;role:string;greet:(s:Save,first:boolean)=>string;topics:Topic[]}
const has=(s:Save,...f:string[])=>f.every(x=>s.case.includes(x));
const has2=(s:Save,...f:string[])=>f.every(x=>s.case2.includes(x));
const has3=(s:Save,...f:string[])=>f.every(x=>s.case3.includes(x));
export const PEOPLE:Record<'gus'|'theo'|'rosa',Npc>={
 gus:{id:'gus',name:'Gus Albright',role:'Materials scientist · professionally curious',
  greet:(s,first)=>first?'“Welcome to the Make Lab. I’m Gus. Mind the cables, ignore the smell of solder, and anything with a green tag is yours to try.”':has(s,'refs','sample')&&!has(s,'tested')?'“Those samples won’t test themselves. Well, they will, with a little water. The bench is all yours.”':s.displayed?'“Back again! And I hear your discovery shelf has company now. Excellent.”':'“Back again. Excellent. Curiosity is very good for the equipment.”',
  topics:[
   {id:'work',ask:'What do you do here?',reply:()=>'“Materials science. I ask substances how they’ll behave under stress, heat or a curious undergraduate. Then I write down what they actually do, which is never quite what I guessed.”'},
   {id:'path',ask:'How did you end up in materials science?',reply:()=>'“I started in a different major entirely. Halfway through, I noticed that every question I kept asking was about what things are made of. So I switched. Changing your mind can be part of finding your way.”'},
   {id:'bench',ask:'What’s on the bench today?',reply:s=>`“Paper chromatography. Put a dot of ink on paper, dip the bottom edge in water and watch the ink come apart into its parts. Experiment 01 is ready any time.${has(s,'refs','sample')?' And Experiment 02 is set up for your samples.':' There’s a second setup for comparing inks side by side, if you ever need it.'}”`},
   {id:'miss',ask:'Do you ever miss your first major?',personal:true,reply:()=>'“Ah. That one’s a longer story than I have coffee for today. Ask me about polymers instead. I’ll talk for hours.”'},
   {id:'who',ask:'Can the lab tell who wrote that label?',when:s=>has(s,'started'),caseTopic:true,reply:()=>'“It can tell you whether two inks behave alike. That isn’t the same as telling you whose hand held the pen. Good science knows where its edges are.”'},
   {id:'library',ask:'Anything else around here worth noticing?',when:s=>has(s,'solved')||s.talked.length>=3,reply:()=>'“Plenty. Up on Library Hill there’s an archivist named Ines who can find anything, including things nobody asked her to find. Take the Night Bus up some evening. Bring curiosity; leave the noodle broth outside.”'},
   {id:'marble',ask:'I found a marble on the windowsill.',when:s=>s.items.includes('galaxy-marble'),reply:()=>'“Ha! That’s been rolling around since the open house. Keep it. Every lab needs a little cosmos.”'},
   {id:'robot',ask:'Who’s building the cardboard robot?',reply:()=>'“A first-year named Priya. It doesn’t do anything yet, which she says is ‘a feature.’ Honestly, that’s how most of my projects start too.”'},
   {id:'dean',ask:'Hollis’s letter says the statue’s bird was a real duck named Dean.',when:s=>has2(s,'solved'),reply:()=>'“DEAN. Of course it was. I’ve walked past that statue a thousand times and never once asked. Notice first, indeed. I’m pinning a copy of that letter over the bench.”'},
  ]},
 theo:{id:'theo',name:'Theo Park',role:'Art club president · zine maker',
  greet:(s,first)=>first?'“Hey! I’m Theo: art club president, zine maker, occasional espresso artist. Want a zine? They’re free and only slightly smudged.”':has(s,'solved')?'“The label’s up on the board. People keep stopping to read it, which is honestly the whole dream.”':'“Back for more smudges? Welcome.”',
  topics:[
   {id:'zine',ask:'What are you working on?',reply:()=>'“A zine about campus statues: who they are, what they’re holding and which ones the pigeons prefer. Hollis wins the pigeon vote by a mile.”'},
   {id:'path',ask:'How did you end up here?',reply:()=>'“Two years at Lakeshore Community College first. Smaller classes, a great printmaking teacher and way less debt. Then I transferred. I still pull espresso at the Beanery three mornings a week.”'},
   {id:'legend',ask:'Heard any good campus legends?',when:s=>!has2(s,'dates'),reply:()=>'“The best one: Prof. Hollis supposedly buried a time capsule for the college’s hundredth birthday, and that’s this year! Everybody says it’s under the statue. It’s in my zine; there are copies in the kiosk on Library Hill. The Night Bus goes up there every evening.”'},
   {id:'juggle',ask:'How do you juggle work and classes?',personal:true,reply:()=>'“Some weeks better than others. I’d rather not get into the rough weeks right now. Ask me about ink instead?”'},
   {id:'pawn',ask:'I found a chess pawn under a café table.',when:s=>s.items.includes('chess-pawn'),reply:()=>'“The chess club’s missing pawn! They’ve been losing for so long I assumed it was a strategy. Keep it safe. They’ll probably blame the knight.”'},
   {id:'label',ask:'Someone taped a “goose” label on the statue.',when:s=>has(s,'started')&&!has(s,'refs'),caseTopic:true,effect:s=>flag(s,'refs'),notice:'Theo’s reference card was added to your case notes.',reply:()=>'“I saw that! Drawn with real enthusiasm. The purple looks like the communal pen on the notice board, the one on a string that everybody uses. Here: I’ll dot the board pen and my own marker on a card so you can compare them. I asked the board folks first, so it’s all above board. Ha. Board.”'},
   {id:'who',ask:'Do you know who drew it?',when:s=>has(s,'refs')&&!has(s,'solved'),caseTopic:true,reply:()=>'“No idea, and I don’t need to know. Anyone could’ve grabbed that pen. I just want the label to be right.”'},
   {id:'fix',ask:'Could you make a corrected label?',when:s=>canMakeLabel(s.case)&&!has(s,'solved'),caseTopic:true,effect:s=>({...flag(s,'solved'),room:{...s.room,printHung:true}}),notice:'Blue Duck print received. It’s hanging in Room 2B.',reply:()=>'“Absolutely. Give me a sec…” Theo letters a neat card: “PROF. HOLLIS & A VERY SERIOUS BIRD. Most likely a mallard drake. Look for the curled tail! (Sculptors take liberties.)” “Rosa okayed it for the notice board. And this is for you: a Blue Duck print. I pulled it last week, so it’s cool off the press. Thanks for actually looking.”'},
   {id:'print',ask:'Thanks for the Blue Duck print.',when:s=>has(s,'solved'),reply:()=>'“Hang it somewhere with good light. Ducks like to be seen.”'},
   {id:'correction',ask:'Your zine says the capsule is under the statue, but the dates don’t fit.',when:s=>has2(s,'dates'),reply:()=>'“Wait. The statue’s from 1971 and the capsule’s from 1962? …I printed a legend as fact, didn’t I. Okay. Correction on page one of the next issue. Honestly, corrections are my favorite page.”'},
  ]},
 rosa:{id:'rosa',name:'Rosa Delgado',role:'Facilities electrician · birdwatcher',
  greet:(s,first)=>first?'“Hi there. Rosa, facilities. If a light flickers, a door sticks or a sign goes up where it shouldn’t, that’s me.”':has(s,'note')?'“My bird-walk map is getting a correction, thanks to you.”':'“Hey again. This lamp and I are still negotiating.”',
  topics:[
   {id:'lamp',ask:'What are you fixing?',reply:()=>'“This lamp flickers. Could be the bulb, the photocell or a loose connection. You test one thing, rule it out, test the next. It isn’t glamorous. It’s patient.”'},
   {id:'path',ask:'How did you get into electrical work?',reply:()=>'“An apprenticeship. Four years: paid hours on the job, classes two nights a week. Nobody at my high school mentioned it as an option. My cousin did, and I haven’t looked back.”'},
   {id:'birds',ask:'Seen any good birds today?',reply:()=>'“Cedar waxwings in the ginkgo this morning, little bandits in masks. And the pigeons, of course, who believe they run this quad. They’re not wrong.”'},
   {id:'family',ask:'Do you have family on campus?',personal:true,reply:()=>'“I keep that side of my life off the clock. But thanks for asking kindly.”'},
   {id:'label',ask:'There’s a “goose” label taped to the statue.',when:s=>has(s,'started')&&!has(s,'sample'),caseTopic:true,effect:s=>flag(s,'sample'),notice:'Rosa’s authorized sample was added to your case notes.',reply:()=>'“It’s not an approved posting, so it comes down. That’s my job anyway. I’ll snip off an inked corner for your lab, plus a clean bit of margin for a blank. Bagged, labeled, authorized. Go do science.”'},
   {id:'features',ask:'I’ve been looking closely at the statue’s bird…',when:s=>featureCount(s.case)>=2&&!has(s,'note'),caseTopic:true,effect:s=>flag(s,'note'),notice:'Rosa shared her bird-walk map. It was added to your case notes.',reply:()=>'“Short neck, flat bill… and that curl on the tail? Huh. Can I show you something?” She unfolds a worn map. “My bird-walk map. First week on the job, I wrote ‘Statue: goose?’ before I ever looked closely. That map’s been photocopied for years, so the goose is probably mine. Good catch. Correction accepted. I’ll fix the map.”'},
   {id:'map',ask:'Thanks for showing me your map.',when:s=>has(s,'note'),reply:()=>'“Field notes are only useful if you fix them when you learn better. Same goes for people.”'},
   {id:'workorder',ask:'Thanks for lifting that stone on Library Hill.',when:s=>has2(s,'found'),reply:()=>'“Best work order I’ve written all year. Usually they say ‘gum on bench.’”'},
  ]},
};
// Level 2 people, plus Rosa on her evening shift.
const LEVEL2:Record<'ines'|'sam'|'dev',Npc>={
 ines:{id:'ines',name:'Ines Okoro',role:'Archivist · Hollis Library',
  greet:(s,first)=>first?'“Welcome to the Hollis Library. I’m Ines; I run the archive. Whisper if you like, but honestly, the books have heard worse.”':has2(s,'found')&&!has2(s,'solved')?'“Is that… a capsule? Gloves. I need gloves.”':has2(s,'solved')?'“The exhibit already has visitors. Dean would be pleased. Or at least, he’d look very serious about it.”':'“Back again. The archive missed you. Archives are very patient about that.”',
  topics:[
   {id:'work',ask:'What does an archivist do?',reply:()=>'“I keep the things people forget they’ll need: letters, photographs, minutes from meetings nobody remembers attending. Then I help people find them again. Mostly it’s labeling. Glorious labeling.”'},
   {id:'path',ask:'How did you end up here?',reply:()=>'“A student job shelving books, ten hours a week. I kept finding things tucked inside the returns: a recipe, a love note, a bus transfer from 1958. I wanted to know whose they were. That turned into a degree in library science, and here I am.”'},
   {id:'smell',ask:'What’s that smell in here?',reply:()=>'“Old paper. As wood-pulp paper ages it breaks down and gives off a little vanillin, the same compound that flavors vanilla, along with some grassier notes. So yes, the library smells faintly of dessert. It’s a perk.”'},
   {id:'home',ask:'Where are you from?',personal:true,reply:()=>'“Somewhere with longer winters. I’ll leave it there, if that’s all right. Some things I keep in my own archive.”'},
   {id:'dates',ask:'Theo’s zine says the capsule is under the Hollis statue.',when:s=>has2(s,'zine')&&!has2(s,'dates'),caseTopic:true,effect:s=>flag2(s,'dates'),notice:'Added to your case notes: the legend’s dates don’t fit.',reply:()=>'“Let’s check it the way I’d check anything: dates first. Our file on the statue says it was dedicated in 1971. It’s on the plaque too, if you noticed. The capsule was sealed in 1962. That’s nine years apart. It’s hard to bury something under a statue that doesn’t exist yet.”'},
   {id:'papers',ask:'Where would I find what people said back in 1962?',when:s=>has2(s,'started')&&!has2(s,'paper'),caseTopic:true,reply:()=>'“Newspapers from the time. The Quad Courier is on microfilm. The reader is by the west wall. It hums. That’s normal.”'},
   {id:'open',ask:'We found the capsule!',when:s=>has2(s,'found')&&!has2(s,'solved'),caseTopic:true,effect:s=>flag2(s,'solved'),notice:'The capsule is open. The Centennial lantern is now in your room planner.',reply:()=>'“Oh. Oh, look at that.” Ines pulls on cotton gloves and works the lid loose. “A class photo. A slide rule. Twelve letters. And… a brass duck?” She unfolds a note. “It’s from Hollis. You should read it first. You found it.”'},
   {id:'dean',ask:'So the statue’s bird was a real duck?',when:s=>has2(s,'solved'),reply:()=>'“A real duck named Dean, who attended every lecture and approved of none of them. Primary source. You can’t argue with a primary source. Well, you can, but check it first.”'},
  ]},
 sam:{id:'sam',name:'Sam Whitfield',role:'Writing Center tutor · history grad student',
  greet:(s,first)=>first?'“Hi! I’m Sam, from the Writing Center. We help with anything made of words: essays, cover letters, a very sincere note to your landlord.”':has2(s,'solved')?'“I heard you found it. And you checked your sources. I’m not crying, you’re crying.”':'“Hey, welcome back. Pull up a chair. Or don’t. I’m not your committee.”',
  topics:[
   {id:'work',ask:'What happens at the Writing Center?',reply:()=>'“You bring a draft, or a blank page, or just a vague feeling of dread. We talk it through. I don’t fix your writing for you. I ask questions until you hear what you meant.”'},
   {id:'sources',ask:'How can I tell if a source is any good?',reply:()=>'“Four questions. Who made it? When? How did they know? And who else says the same thing? A newspaper from that week beats a rumor from sixty years later, but even a newspaper can be wrong, so check it against something else.”'},
   {id:'stuck',ask:'Do you ever get stuck writing?',reply:()=>'“Constantly. That’s half of why I work here: I’m my own first customer. Asking for help is a skill, not a confession.”'},
   {id:'diss',ask:'How’s your dissertation going?',personal:true,reply:()=>'“Ah. We don’t say that word after seven p.m. Ask me something easier, like the meaning of life.”'},
   {id:'kinds',ask:'Is a zine a good source?',when:s=>has2(s,'started')&&!has2(s,'paper'),caseTopic:true,reply:()=>'“Depends what it’s for. A zine is great evidence of what people believe now. For what happened in 1962, you want something written in 1962. That’s a primary source. Ines can point you to some.”'},
   {id:'weigh',ask:'The 1962 paper and the zine disagree.',when:s=>has2(s,'paper')&&!has2(s,'log'),caseTopic:true,reply:()=>'“Good. That’s where it gets fun. The paper was written that week by someone who was there. The zine retells a legend. I’d trust the paper, then keep checking: has anything changed since 1962? Campuses move things around all the time.”'},
  ]},
 dev:{id:'dev',name:'Dev Raman',role:'Runs the Night Owl noodle truck',
  greet:(s,first)=>first?'“Hey! Welcome to the Night Owl. Noodles, tea and unsolicited facts about the sky. Pick any two.”':has2(s,'solved')?'“The capsule finder! Your noodles come with extra respect tonight.”':'“Back again? The broth remembers you.”',
  topics:[
   {id:'truck',ask:'How did you start a noodle truck?',reply:()=>'“Spreadsheets, mostly. Cost per bowl, bowls per night, how many nights it rains. I wired the truck myself, rebuilt the generator twice and burned exactly one pot. We don’t talk about the pot.”'},
   {id:'path',ask:'Did you study cooking?',reply:()=>'“Two years of mechanical engineering, actually. I still use it every night: heat, flow, pressure. Broth is just fluid dynamics you can eat.”'},
   {id:'miss',ask:'Do you miss school?',personal:true,reply:()=>'“That’s a long story, and the long version costs extra noodles. Let’s keep it short tonight.”'},
   {id:'sky',ask:'What’s good to look at tonight?',reply:()=>'“The Moon, obviously. And if Jupiter’s up, look for little dots lined up beside it. Galileo spotted four of those moons in 1610 with a telescope much worse than mine. The scope on the terrace is free. Be nice to it.”'},
   {id:'fortune',ask:'I found a fortune slip by your truck.',when:s=>s.items.includes('fortune-slip'),reply:()=>'“‘Notice first’? Weird. I buy those cookies by the box. Either someone’s slipping in their own fortunes, or the factory reads campus history.”'},
   {id:'feet',ask:'The 1988 log says the sundial moved 20 feet. How far is that?',when:s=>has2(s,'log')&&!has2(s,'feet'),caseTopic:true,effect:s=>flag2(s,'feet'),notice:'Dev lent you a tape measure. On Library Hill it shows your distance from the sundial.',reply:()=>'“Easy one. Since 1959, one foot has been exactly 0.3048 meters, by international agreement. So 20 feet is 20 × 0.3048: 6.096 meters. Call it six meters and a hand’s width. Here, take my tape measure. It reads in meters.”'},
   {id:'found',ask:'We found Hollis’s capsule!',when:s=>has2(s,'found'),reply:()=>'“No way. Free noodles. Okay, discounted noodles. Okay, a very warm handshake.”'},
  ]},
};
const ROSA_EVENING:Npc={id:'rosa',name:'Rosa Delgado',role:'Facilities electrician · evening shift',
 greet:(s,first)=>first?'“Hi there. Rosa, facilities. If a light flickers or a door sticks, that’s me. Tonight it’s lamp timers.”':has2(s,'found')?'“There’s my fellow excavator.”':'“Evening! Same lamp wrangler, different shift.”',
 topics:[
  {id:'timers',ask:'Working late tonight?',reply:()=>'“Lamp timers. The days get shorter this time of year, so the timers need moving earlier. Same as every fall. You test, you adjust, you test again.”'},
  {id:'bats',ask:'Seen any birds tonight?',reply:()=>'“Mostly bats. Not birds, before you ask. They’re mammals, and plenty of them eat insects by the thousand, so I’m a fan.”'},
  {id:'nights',ask:'Do you ever get a night off?',personal:true,reply:()=>'“I do, and I keep those to myself. Thanks for asking.”'},
  {id:'log',ask:'The 1962 paper says the capsule is under the sundial.',when:s=>has2(s,'paper')&&!has2(s,'log'),caseTopic:true,effect:s=>flag2(s,'log'),notice:'Rosa’s facilities log was added to your case notes.',reply:()=>'“Under the sundial? Huh. Hang on.” She flips through a worn binder of old facilities logs, long before her time. “Here. 1988, steps renovation: ‘Sundial relocated 20 feet north, toward the library. Old base left in place, paved over.’ So if your capsule was under the sundial in 1962…”'},
  {id:'lift',ask:'I think I found the old sundial base.',when:s=>has2(s,'spot')&&!has2(s,'found'),caseTopic:true,effect:s=>flag2(s,'found'),notice:'You found the capsule! Take it to Ines in the library.',reply:()=>'“The ringed stone? All right. We don’t pry up campus without a work order, and lucky for you, I can write one.” A few careful minutes with a pry bar. “Well, would you look at that. A copper tube, sealed with wax. Let’s not open it out here. Ines will want gloves.”'},
 ]};
// Centennial Night: everyone is on the quad. Each can add something to the new capsule once Ines starts it.
const give=(id:string,ask:string,reply:string):Topic=>({id:'contrib',ask,when:s=>has3(s,'started')&&!has3(s,id),caseTopic:true,effect:s=>flag3(s,id),notice:'Added to the new capsule list.',reply:()=>reply});
const what:Topic={id:'what',ask:'What’s happening by the stage?',when:s=>!has3(s,'started'),reply:()=>'“Ines has a copper tube and a clipboard. That’s either a time capsule or an audit.”'};
const PARTY:Record<NpcId,Npc>={
 gus:{id:'gus',name:'Gus Albright',role:'Materials scientist · off duty, mostly',greet:()=>'“Happy hundredth! I’ve been told I’m not allowed to run experiments near the confetti.”',topics:[what,
  give('gus','What would you put in a new capsule?','“Priya’s robot arm. It waves now! And a notebook page with ‘What happens if…?’ at the top. Let them finish the sentence.”'),
  {id:'hundred',ask:'Any wishes for the next hundred years?',reply:()=>'“That someone is still asking questions out loud in a room full of solder smoke. And that they open a window.”'}]},
 theo:{id:'theo',name:'Theo Park',role:'Art club president · zine maker',greet:s=>has2(s,'dates')?'“You made it! I printed a commemorative zine. The correction is on page one, in a little frame.”':'“You made it! I printed a commemorative zine. Hot off the press. Lukewarm, really.”',topics:[what,
  give('theo','What would you put in a new capsule?','“Issue 4 of the zine, with the correction on page one. I want future people to know we fixed things when we got them wrong.”'),
  {id:'sketch',ask:'What are you drawing tonight?',reply:()=>'“Everybody. Quick sketches, two minutes each. You’re next, if you can stand still that long.”'}]},
 rosa:{id:'rosa',name:'Rosa Delgado',role:'Facilities electrician · birdwatcher',greet:()=>'“Every lamp on this quad is working tonight. I checked twice.”',topics:[what,
  give('rosa','What would you put in a new capsule?','“My corrected bird-walk map, and a blank work order. Whoever opens it should know to ask first.”'),
  {id:'birds',ask:'Seen any birds tonight?',reply:()=>'“A mallard by the statue, looking very serious. I didn’t put him there. Nobody did. That’s what I love about birds.”'}]},
 ines:{id:'ines',name:'Ines Okoro',role:'Archivist · on capsule duty',greet:s=>has2(s,'solved')?'“Welcome! After last time, I’ve brought extra gloves.”':'“Welcome to the centennial! I’m on capsule duty. Somebody has to label things.”',topics:[
  {id:'newcap',ask:'What’s the copper tube?',when:s=>!has3(s,'started'),caseTopic:true,effect:s=>flag3(s,'started'),notice:'New in your journal: “The New Capsule.” Entirely optional.',reply:()=>'“A new time capsule, for 2126. I’m asking everyone what to put in it. Will you help? Ask around, at least three of us, then choose something of your own and bring it to the stage.”'},
  give('ines','What would you put in it?','“A catalog card for the capsule itself. Future archivists will thank me. Probably.”'),
  {id:'future',ask:'What will people make of us in 2126?',reply:()=>'“They’ll find our handwriting messy and our questions familiar. That’s how it always goes with archives.”'},
  {id:'dean',ask:'Dean would have loved this.',when:s=>has2(s,'solved'),reply:()=>'“Dean would have glared at it very seriously, which was how he showed love.”'}]},
 sam:{id:'sam',name:'Sam Whitfield',role:'Writing Center tutor · toastmaster',greet:()=>'“I wrote a toast. Then I edited it. Then I asked the Writing Center for help. I am the Writing Center.”',topics:[what,
  give('sam','What would you put in a new capsule?','“A blank page, folded in thirds. Every draft starts as one. Whoever finds it can write whatever they want.”'),
  {id:'toast',ask:'Will you read your toast?',reply:()=>'“‘To a hundred years of people noticing things, checking them and changing their minds when they should.’ …Too much? It’s too much.”'}]},
 dev:{id:'dev',name:'Dev Raman',role:'Night Owl pop-up · stargazer',greet:()=>'“Night Owl pop-up! Tonight’s special is Centennial Noodles. They’re regular noodles with a candle in them.”',topics:[what,
  give('dev','What would you put in a new capsule?','“Tonight’s noodle spreadsheet. Cost per bowl in 2026. They’ll laugh, or cry. Possibly both.”'),
  {id:'fireworks',ask:'How do fireworks get their colors?',reply:()=>'“Metal salts. Strontium for red, barium for green, copper compounds for blue. Sodium makes yellow, a little too easily. Please don’t try it in the Make Lab.”'}]},
};
export function npcFor(id:NpcId,area:AreaId):Npc{if(area==='party')return PARTY[id];if(id==='rosa'&&area==='hill')return ROSA_EVENING;return id in LEVEL2?LEVEL2[id as keyof typeof LEVEL2]:PEOPLE[id as 'gus'|'theo'|'rosa'];}
export const ROLES:Record<NpcId,{name:string;role:string;where:string}>={gus:{name:'Gus Albright',role:'Materials scientist',where:'Someone in the Make Lab.'},theo:{name:'Theo Park',role:'Art club president · zine maker',where:'Someone at the art club table.'},rosa:{name:'Rosa Delgado',role:'Facilities electrician · birdwatcher',where:'Someone fixing a lamp.'},ines:{name:'Ines Okoro',role:'Archivist',where:'Someone in the library archive.'},sam:{name:'Sam Whitfield',role:'Writing Center tutor',where:'Someone at the Writing Center.'},dev:{name:'Dev Raman',role:'Noodle truck owner · stargazer',where:'Someone at the noodle truck.'}};
export const available=(n:Npc,s:Save)=>n.topics.filter(t=>!t.when||t.when(s));
export const PRINT=PRINT_ID;
