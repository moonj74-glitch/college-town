import { AVATAR } from './content';
import type { Avatar } from './state';
const hairShapes:Record<string,(c:string)=>{back:string;front:string}>={
 short:c=>({back:'',front:`<path d="M58 104c0-38 22-58 52-58s46 20 46 50c-10-14-26-20-44-20-20 0-40 10-54 28z" fill="${c}"/><path d="M132 52c14 6 24 18 24 40l-12-14z" fill="${c}"/>`}),
 curly:c=>({back:`<circle cx="62" cy="112" r="14" fill="${c}"/><circle cx="158" cy="112" r="14" fill="${c}"/>`,front:[[70,74,18],[92,58,20],[118,54,21],[142,66,19],[156,88,16],[62,94,15],[104,62,16],[132,58,15]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')}),
 long:c=>({back:`<path d="M54 100c0-44 24-62 56-62s56 18 56 62v80c0 10-12 14-20 10l-6-60H80l-6 60c-8 4-20 0-20-10z" fill="${c}"/>`,front:`<path d="M58 100c4-34 26-52 52-52s48 18 52 52c-16-20-34-28-52-28s-38 8-52 28z" fill="${c}"/>`}),
 bun:c=>({back:'',front:`<circle cx="110" cy="40" r="20" fill="${c}"/><path d="M58 102c2-36 24-54 52-54s50 18 52 54c-14-18-32-26-52-26s-38 8-52 26z" fill="${c}"/>`}),
 buzz:c=>({back:'',front:`<path d="M60 96c4-30 24-46 50-46s46 16 50 46c-14-14-30-20-50-20s-36 6-50 20z" fill="${c}" opacity=".85"/>`}),
 wrap:c=>({back:'',front:`<path d="M54 104c-2-44 22-70 56-70s60 26 56 70c-16-16-34-22-56-22s-40 6-56 22z" fill="${c}"/><circle cx="148" cy="52" r="16" fill="${c}"/><path d="M60 98c16-12 32-16 50-16s36 4 50 16" stroke="#00000022" stroke-width="4" fill="none"/>`}),
};
export function portraitSVG(a:Avatar,size=200){
 const skin=AVATAR.skin[a.skin],hair=AVATAR.hairColor[a.hairColor],top=AVATAR.top[a.top],h=hairShapes[a.hair](hair);
 const glasses=a.glasses==='round'?'<g fill="none" stroke="#24463f" stroke-width="4"><circle cx="92" cy="112" r="13"/><circle cx="128" cy="112" r="13"/><path d="M105 112h10"/></g>':a.glasses==='square'?'<g fill="none" stroke="#24463f" stroke-width="4"><rect x="77" y="101" width="28" height="22" rx="4"/><rect x="115" y="101" width="28" height="22" rx="4"/><path d="M105 110h10"/></g>':'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 240" width="${size}" height="${size*240/220}" role="img" aria-label="Your avatar portrait"><rect width="220" height="240" rx="18" fill="#efe6cf"/><circle cx="110" cy="120" r="96" fill="#dfe9dc"/>${h.back}<path d="M30 240c4-46 36-70 80-70s76 24 80 70z" fill="${top}"/><path d="M92 172c4 14 32 14 36 0" fill="none" stroke="#00000022" stroke-width="6"/><rect x="96" y="146" width="28" height="30" rx="10" fill="${skin}"/><ellipse cx="64" cy="116" rx="9" ry="13" fill="${skin}"/><ellipse cx="156" cy="116" rx="9" ry="13" fill="${skin}"/><ellipse cx="110" cy="110" rx="47" ry="54" fill="${skin}"/>${h.front}<circle cx="92" cy="114" r="5" fill="#1f2a26"/><circle cx="128" cy="114" r="5" fill="#1f2a26"/><path d="M108 120c-2 8 0 12 6 12" fill="none" stroke="#00000033" stroke-width="3" stroke-linecap="round"/><path d="M96 138c8 8 22 8 30 0" fill="none" stroke="#7a3b2e" stroke-width="4" stroke-linecap="round"/>${glasses}</svg>`;
}
