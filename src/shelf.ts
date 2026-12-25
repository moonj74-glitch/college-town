// Room 2B display (v0.10). Your display order decides where things go: the first three sit on the
// shelf by the door, the rest fill the collection cabinet on the window wall, seven to a shelf (top first). Seven, not six, since the
// career try-outs brought the keepsakes to 31: the last four had no place and were never drawn.
export const CAB={x:-2.11,z:-2.33,rows:[2.05,1.65,1.25,.85],cols:7,gap:.245};
export const DISPLAY_SLOTS=3+CAB.rows.length*CAB.cols;
export function slotOf(i:number){if(i<3)return {x:-1.6+i*.4,y:1.325,z:2.36,ry:Math.PI,where:'on the shelf by the door'};const k=i-3,row=Math.floor(k/CAB.cols);
 return {x:CAB.x+(k%CAB.cols-(CAB.cols-1)/2)*CAB.gap,y:CAB.rows[row]+.025,z:CAB.z,ry:0,where:`in the collection cabinet, shelf ${row+1} of ${CAB.rows.length}`};}
