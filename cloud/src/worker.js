import html from '../public/index.html';
import syncScript from '../public/sync.js';
import wardrobeScript from '../public/wardrobe.js';
import artScript from '../public/art.js';
import outfitSheetScript from '../public/outfit-sheet.js';
import clayScript from '../public/clay-ui.js';
import clayStyles from '../public/clay.css';
import appleTouchIcon from '../public/apple-touch-icon.png';
import suitcase from '../public/suitcase.png';
import packwellIcon from '../public/packwell-512.png';
import {authenticate,handleState,handleIllustration} from './service.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});

const manifest = JSON.stringify({
  id: '/',
  name: 'Packwell',
  short_name: 'Packwell',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#f5f1ef',
  theme_color: '#f5f1ef',
  icons: [{src: '/packwell-512.png', sizes: '512x512', type: 'image/png'}],
});

const assets = new Map([
  ['/', [html, 'text/html; charset=utf-8']],
  ['/index.html', [html, 'text/html; charset=utf-8']],
  ['/sync.js', [syncScript, 'text/javascript; charset=utf-8']],
  ['/art.js', [artScript, 'text/javascript; charset=utf-8']],
  ['/wardrobe.js', [wardrobeScript, 'text/javascript; charset=utf-8']],
  ['/outfit-sheet.js', [outfitSheetScript, 'text/javascript; charset=utf-8']],
  ['/clay-ui.js', [clayScript, 'text/javascript; charset=utf-8']],
  ['/clay.css', [clayStyles, 'text/css; charset=utf-8']],
  ['/manifest.webmanifest', [manifest, 'application/manifest+json']],
  ['/apple-touch-icon.png', [appleTouchIcon, 'image/png']],
  ['/suitcase.png', [suitcase, 'image/png']],
  ['/packwell-512.png', [packwellIcon, 'image/png']],
]);

export default {
  async fetch(request, env) {
    try {
      const path=new URL(request.url).pathname;
      if(path==='/health')return json({ok:true});
      const owner=await authenticate(request,env);
      if(!owner)return json({error:'Sign-in required or Access is not configured'},401);
      if(path==="/api/illustration")return await handleIllustration(request,env);
      if(path==='/api/state')return await handleState(request,env,owner);
      if(path.startsWith('/api/'))return json({error:'Not found'},404);
      if(request.method!=='GET'&&request.method!=='HEAD')return json({error:'Method not allowed'},405);
      const asset = assets.get(path);
      if (!asset) return json({error:'Not found'},404);
      const [body, contentType] = asset;
      const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"frame-ancestors 'none'",'Content-Type':contentType};
      return new Response(request.method === 'HEAD' ? null : body, {headers});
    }catch{return json({error:'Service unavailable; your local changes are preserved'},503);}
  }
};
