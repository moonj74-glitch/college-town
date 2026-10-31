export type Sample='blank'|'ink';
export type Experiment='ink'|'case';
export type Phase='choose'|'spotted'|'dry'|'running'|'finished';
export interface Band {name:string;color:string;pattern:string;height:number}
export const bands:Band[]=[{name:'Red · crosshatch',color:'#af4438',pattern:'cross',height:.25},{name:'Yellow · stripes',color:'#ba851c',pattern:'stripe',height:.5},{name:'Blue · dots',color:'#376e98',pattern:'dots',height:.76}];
// Experiment 02 compares four lanes on one sheet. Patterns and text labels never rely on color alone.
const violet:Band={name:'Violet · grid',color:'#6d4f96',pattern:'grid',height:.34},teal:Band={name:'Teal · waves',color:'#2e7f78',pattern:'wave',height:.68};
export const lanes:{id:string;name:string;short:string;bands:Band[]}[]=[
 {id:'doodle',name:'Doodle ink (authorized sample)',short:'Doodle',bands:[violet,teal]},
 {id:'communal',name:'Communal notice-board pen',short:'Board pen',bands:[violet,teal]},
 {id:'marker',name:'Theo’s art marker',short:'Marker',bands:[{name:'Yellow · stripes',color:'#ba851c',pattern:'stripe',height:.2},{name:'Pink · diagonals',color:'#b8527a',pattern:'diag',height:.47},{name:'Blue · dots',color:'#376e98',pattern:'dots',height:.82}]},
 {id:'margin',name:'Clean paper margin (blank)',short:'Margin',bands:[]},
];
export class Lab {
 experiment:Experiment='ink';sample:Sample='ink';phase:Phase='choose';elapsed=0;
 setExperiment(e:Experiment){this.experiment=e;this.reset();}
 select(v:string){if(v!=='blank'&&v!=='ink')throw Error('This lab only runs water chromatography on these two samples.');this.sample=v;this.reset();}
 reset(){this.phase='choose';this.elapsed=0;}
 spot(){if(this.phase==='choose'){this.phase='spotted';this.elapsed=0;}}
 tick(dt:number){if(this.phase==='spotted'){this.elapsed+=dt;if(this.elapsed>=1){this.phase='dry';this.elapsed=0;}}else if(this.phase==='running'){this.elapsed+=dt;if(this.elapsed>=6){this.phase='finished';this.elapsed=6;}}}
 dip(){if(this.phase==='dry'){this.phase='running';this.elapsed=0;}}
 finish(){if(this.phase==='running'){this.phase='finished';this.elapsed=6;}}
 get explanation(){
  if(this.experiment==='case')return 'The doodle’s bands line up with the communal pen’s: same colors, same distances. Theo’s marker separates differently, and the clean margin shows nothing. So the doodle is consistent with the communal pen. Anyone at the notice board could have used that pen, so this cannot tell us who wrote the label.';
  return this.sample==='ink'?'The practice ink contains components that travel different distances in this setup.':'No colored bands appeared in the blank under these conditions.';
 }
}
