// Level 1 content: findables, decorations, avatar choices and the optional case.
export type AreaId='quad'|'lab'|'room';
export const AREAS:Record<AreaId,{number:string;name:string;line:string}>={
 quad:{number:'01',name:'THE OLD QUAD',line:'A little room for curiosity.'},
 lab:{number:'02',name:'THE MAKE LAB',line:'What happens if…?'},
 room:{number:'03',name:'ROOM 2B · HALVARD HALL',line:'Make it yours.'},
};

export interface Findable {id:string;name:string;rare:boolean;area:AreaId;where:string;blurb:string}
export const FINDABLES:Findable[]=[
 {id:'quad-rubber-duck',name:'Rubber duck',rare:false,area:'quad',where:'By the bench east of the statue.',blurb:'One excellent rubber duck. It squeaks with total confidence.'},
 {id:'brass-bus-token',name:'Brass bus token',rare:false,area:'quad',where:'Near the Night Bus stop.',blurb:'Good for one ride on a bus that stopped taking tokens years ago.'},
 {id:'ginkgo-leaf',name:'Golden ginkgo leaf',rare:false,area:'quad',where:'Under the golden tree in the southwest corner.',blurb:'Fan-shaped and butter-yellow. Ginkgo trees have been dropping leaves like this since before the dinosaurs.'},
 {id:'chess-pawn',name:'Runaway chess pawn',rare:false,area:'quad',where:'Under a café table on the west side.',blurb:'The chess club is losing. This may be part of the reason.'},
 {id:'hollis-pin',name:'1962 Hollis Society pin',rare:true,area:'quad',where:'Tucked behind the statue plinth.',blurb:'A tiny enamel bird with one curled tail feather. Somebody noticed that tail a long time ago.'},
 {id:'galaxy-marble',name:'Galaxy marble',rare:true,area:'lab',where:'On a Make Lab windowsill.',blurb:'Glass with a swirl of tiny sparkles inside. It had rolled into a sunny corner.'},
];
export const FINDABLE_IDS=FINDABLES.map(f=>f.id);
export const findable=(id:string)=>FINDABLES.find(f=>f.id===id);

export interface Decor {id:string;name:string;layer:'floor'|'object'}
export const DECOR:Decor[]=[
 {id:'rug',name:'Striped rug',layer:'floor'},
 {id:'fern',name:'Potted fern',layer:'object'},
 {id:'lamp',name:'Arc floor lamp',layer:'object'},
 {id:'books',name:'Stack of books',layer:'object'},
 {id:'beanbag',name:'Beanbag',layer:'object'},
 {id:'side-table',name:'Side table and mug',layer:'object'},
];
export const DECOR_IDS=DECOR.map(d=>d.id);
export const ROOM_CELLS=9;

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
export const NPCS=['gus','theo','rosa'] as const;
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
