// Draws the PNG app icons (192 and 512 px) for phones' home screens. Run once: node scripts/icons.mjs
// Uses Playwright's Chromium (or CHROMIUM_EXECUTABLE).
import {chromium} from '@playwright/test';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
for(const n of [192,512]){const p=await b.newPage({viewport:{width:n,height:n}});
 await p.setContent(`<html><body style="margin:0;background:#234942;display:grid;place-items:center;width:${n}px;height:${n}px"><div style="width:${n*.78}px;height:${n*.78}px;border-radius:50%;background:#f6edcf;display:grid;place-items:center;box-shadow:inset 0 0 0 ${n*.02}px #315a46"><span style="font:${n*.34}px Georgia,serif;color:#234942;letter-spacing:-.02em">CT</span></div></body></html>`);
 await p.screenshot({path:`public/icon-${n}.png`});}
await b.close();console.log('icons written');
