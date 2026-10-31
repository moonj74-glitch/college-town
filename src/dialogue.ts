import { canMakeLabel, featureCount, type NpcId } from './content';
import { flag, PRINT_ID, type Save } from './state';
// A topic can change the visit (case notes, a gift). Personal questions may be politely declined; nothing is lost.
export interface Topic {id:string;ask:string;reply:(s:Save)=>string;when?:(s:Save)=>boolean;effect?:(s:Save)=>Save;notice?:string;personal?:boolean;caseTopic?:boolean}
export interface Npc {id:NpcId;name:string;role:string;greet:(s:Save,first:boolean)=>string;topics:Topic[]}
const has=(s:Save,...f:string[])=>f.every(x=>s.case.includes(x));
export const PEOPLE:Record<NpcId,Npc>={
 gus:{id:'gus',name:'Gus Albright',role:'Materials scientist · professionally curious',
  greet:(s,first)=>first?'“Welcome to the Make Lab. I’m Gus. Mind the cables, ignore the smell of solder, and anything with a green tag is yours to try.”':has(s,'refs','sample')&&!has(s,'tested')?'“Those samples won’t test themselves. Well, they will, with a little water. The bench is all yours.”':s.displayed?'“Back again! And I hear your discovery shelf has company now. Excellent.”':'“Back again. Excellent. Curiosity is very good for the equipment.”',
  topics:[
   {id:'work',ask:'What do you do here?',reply:()=>'“Materials science. I ask substances how they’ll behave under stress, heat or a curious undergraduate. Then I write down what they actually do, which is never quite what I guessed.”'},
   {id:'path',ask:'How did you end up in materials science?',reply:()=>'“I started in a different major entirely. Halfway through, I noticed that every question I kept asking was about what things are made of. So I switched. Changing your mind can be part of finding your way.”'},
   {id:'bench',ask:'What’s on the bench today?',reply:s=>`“Paper chromatography. Put a dot of ink on paper, dip the bottom edge in water and watch the ink come apart into its parts. Experiment 01 is ready any time.${has(s,'refs','sample')?' And Experiment 02 is set up for your samples.':' There’s a second setup for comparing inks side by side, if you ever need it.'}”`},
   {id:'miss',ask:'Do you ever miss your first major?',personal:true,reply:()=>'“Ah. That one’s a longer story than I have coffee for today. Ask me about polymers instead. I’ll talk for hours.”'},
   {id:'who',ask:'Can the lab tell who wrote that label?',when:s=>has(s,'started'),caseTopic:true,reply:()=>'“It can tell you whether two inks behave alike. That isn’t the same as telling you whose hand held the pen. Good science knows where its edges are.”'},
   {id:'marble',ask:'I found a marble on the windowsill.',when:s=>s.items.includes('galaxy-marble'),reply:()=>'“Ha! That’s been rolling around since the open house. Keep it. Every lab needs a little cosmos.”'},
   {id:'robot',ask:'Who’s building the cardboard robot?',reply:()=>'“A first-year named Priya. It doesn’t do anything yet, which she says is ‘a feature.’ Honestly, that’s how most of my projects start too.”'},
  ]},
 theo:{id:'theo',name:'Theo Park',role:'Art club president · zine maker',
  greet:(s,first)=>first?'“Hey! I’m Theo: art club president, zine maker, occasional espresso artist. Want a zine? They’re free and only slightly smudged.”':has(s,'solved')?'“The label’s up on the board. People keep stopping to read it, which is honestly the whole dream.”':'“Back for more smudges? Welcome.”',
  topics:[
   {id:'zine',ask:'What are you working on?',reply:()=>'“A zine about campus statues: who they are, what they’re holding and which ones the pigeons prefer. Hollis wins the pigeon vote by a mile.”'},
   {id:'path',ask:'How did you end up here?',reply:()=>'“Two years at Lakeshore Community College first. Smaller classes, a great printmaking teacher and way less debt. Then I transferred. I still pull espresso at the Beanery three mornings a week.”'},
   {id:'juggle',ask:'How do you juggle work and classes?',personal:true,reply:()=>'“Some weeks better than others. I’d rather not get into the rough weeks right now. Ask me about ink instead?”'},
   {id:'pawn',ask:'I found a chess pawn under a café table.',when:s=>s.items.includes('chess-pawn'),reply:()=>'“The chess club’s missing pawn! They’ve been losing for so long I assumed it was a strategy. Keep it safe. They’ll probably blame the knight.”'},
   {id:'label',ask:'Someone taped a “goose” label on the statue.',when:s=>has(s,'started')&&!has(s,'refs'),caseTopic:true,effect:s=>flag(s,'refs'),notice:'Theo’s reference card was added to your case notes.',reply:()=>'“I saw that! Drawn with real enthusiasm. The purple looks like the communal pen on the notice board, the one on a string that everybody uses. Here: I’ll dot the board pen and my own marker on a card so you can compare them. I asked the board folks first, so it’s all above board. Ha. Board.”'},
   {id:'who',ask:'Do you know who drew it?',when:s=>has(s,'refs')&&!has(s,'solved'),caseTopic:true,reply:()=>'“No idea, and I don’t need to know. Anyone could’ve grabbed that pen. I just want the label to be right.”'},
   {id:'fix',ask:'Could you make a corrected label?',when:s=>canMakeLabel(s.case)&&!has(s,'solved'),caseTopic:true,effect:s=>({...flag(s,'solved'),room:{...s.room,printHung:true}}),notice:'Blue Duck print received. It’s hanging in Room 2B.',reply:()=>'“Absolutely. Give me a sec…” Theo letters a neat card: “PROF. HOLLIS & A VERY SERIOUS BIRD. Most likely a mallard drake. Look for the curled tail! (Sculptors take liberties.)” “Rosa okayed it for the notice board. And this is for you: a Blue Duck print. I pulled it last week, so it’s cool off the press. Thanks for actually looking.”'},
   {id:'print',ask:'Thanks for the Blue Duck print.',when:s=>has(s,'solved'),reply:()=>'“Hang it somewhere with good light. Ducks like to be seen.”'},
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
  ]},
};
export const available=(n:Npc,s:Save)=>n.topics.filter(t=>!t.when||t.when(s));
export const PRINT=PRINT_ID;
