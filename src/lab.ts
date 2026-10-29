export type Sample='blank'|'ink';
export type Phase='choose'|'spotted'|'dry'|'running'|'finished';
export const bands=[{name:'Red · crosshatch',color:'#af4438',pattern:'cross',height:.25},{name:'Yellow · stripes',color:'#ba851c',pattern:'stripe',height:.5},{name:'Blue · dots',color:'#376e98',pattern:'dots',height:.76}];
export class Lab {
 sample:Sample='ink';phase:Phase='choose';elapsed=0;
 select(v:string){if(v!=='blank'&&v!=='ink')throw Error('This lab only runs water chromatography on these two samples.');this.sample=v;this.reset();}
 reset(){this.phase='choose';this.elapsed=0;}
 spot(){if(this.phase==='choose'){this.phase='spotted';this.elapsed=0;}}
 tick(dt:number){if(this.phase==='spotted'){this.elapsed+=dt;if(this.elapsed>=1){this.phase='dry';this.elapsed=0;}}else if(this.phase==='running'){this.elapsed+=dt;if(this.elapsed>=6){this.phase='finished';this.elapsed=6;}}}
 dip(){if(this.phase==='dry'){this.phase='running';this.elapsed=0;}}
 finish(){if(this.phase==='running'){this.phase='finished';this.elapsed=6;}}
 get explanation(){return this.sample==='ink'?'The practice ink contains components that travel different distances in this setup.':'No colored bands appeared in the blank under these conditions.';}
}
