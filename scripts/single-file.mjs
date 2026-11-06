// Packs the production build into one HTML file that opens by double-click (file://), with no server.
// Scripts, styles and the icon are inlined; the service worker and manifest are left out because
// browsers don't allow them on file:// pages. Run after `vite build`: node scripts/single-file.mjs
import fs from 'node:fs';import path from 'node:path';
const dist='dist',html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
let out=html;
out=out.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g,(_,f)=>`<style>${fs.readFileSync(path.join(dist,f),'utf8')}</style>`);
out=out.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g,(_,f)=>`<script type="module">${fs.readFileSync(path.join(dist,f),'utf8').replace(/<\/script/gi,'<\\/script')}</script>`);
out=out.replace(/<link rel="manifest"[^>]*>/,'').replace(/<link rel="apple-touch-icon"[^>]*>/,'');
out=out.replace(/href="favicon\.svg"/,`href="data:image/svg+xml;base64,${fs.readFileSync(path.join(dist,'favicon.svg')).toString('base64')}"`);
if(/src="\.\/assets|href="\.\/assets/.test(out))throw Error('Something was not inlined.');
const left=fs.readdirSync(path.join(dist,'assets')).filter(f=>!/\.(js|css)$/.test(f));if(left.length)throw Error('Unexpected extra assets: '+left.join(', '));
fs.mkdirSync('dist-single',{recursive:true});fs.writeFileSync('dist-single/College-Town.html',out);
console.log(`dist-single/College-Town.html ${(out.length/1024).toFixed(1)} kB`);
