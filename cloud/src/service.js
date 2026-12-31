import { createRemoteJWKSet, jwtVerify } from 'jose';
const keysets = new Map();
const json = (data, status=200) => Response.json(data, {status, headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function authenticate(request, env) {
  if (!env.TEAM_DOMAIN || !env.POLICY_AUD || !env.OWNER_EMAIL) return null;
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.TEAM_DOMAIN)) return null;
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  let keys=keysets.get(env.TEAM_DOMAIN);
  if (!keys) { keys=createRemoteJWKSet(new URL(env.TEAM_DOMAIN+'/cdn-cgi/access/certs')); keysets.set(env.TEAM_DOMAIN,keys); }
  try {
    const {payload}=await jwtVerify(token, keys, {issuer:env.TEAM_DOMAIN,audience:env.POLICY_AUD,algorithms:['RS256']});
    return typeof payload.email==='string' && payload.email.toLowerCase()===env.OWNER_EMAIL.toLowerCase() ? payload.email.toLowerCase() : null;
  } catch { return null; }
}
export function validState(state) {
  return state && typeof state==='object' && !Array.isArray(state) && typeof state.trip==='string' && Array.isArray(state.categories) && Array.isArray(state.kits) && Array.isArray(state.outfits);
}
export async function handleState(request, env, owner) {
  if (request.method==='GET') {
    const row=await env.DB.prepare('SELECT state, revision FROM packlist_state WHERE owner = ?').bind(owner).first();
    return json(row?{state:JSON.parse(row.state),revision:row.revision}:{state:null,revision:0});
  }
  if (request.method!=='PUT') return json({error:'Method not allowed'},405);
  if (request.headers.get('Origin')!==new URL(request.url).origin) return json({error:'Invalid origin'},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({error:'JSON required'},415);
  const reader=request.body?.getReader(); if(!reader) return json({error:'Body required'},400);
  const chunks=[];let length=0;
  while(true) { const {done,value}=await reader.read();if(done)break; length+=value.byteLength;if(length>1000000){await reader.cancel();return json({error:'Backup exceeds 1 MB'},413);}chunks.push(value); }
  const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  let body;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{return json({error:'Invalid JSON'},400);}
  if (!validState(body.state) || !Number.isSafeInteger(body.revision) || body.revision<0) return json({error:'Invalid state or revision'},400);
  const result=await env.DB.prepare(`INSERT INTO packlist_state (owner,state,revision,updated_at) SELECT ?,?,1,? WHERE ?=0 ON CONFLICT(owner) DO NOTHING RETURNING revision`).bind(owner,JSON.stringify(body.state),new Date().toISOString(),body.revision).first();
  if(result) return json({revision:result.revision});
  if(body.revision>0){
    const updated=await env.DB.prepare('UPDATE packlist_state SET state=?,revision=revision+1,updated_at=? WHERE owner=? AND revision=? RETURNING revision').bind(JSON.stringify(body.state),new Date().toISOString(),owner,body.revision).first();
    if(updated)return json({revision:updated.revision});
  }
  return json({error:'Another device has newer changes'},409);
}

export async function handleIllustration(request, env) {
  if (request.method !== 'POST') return json({error:'POST required'}, 405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return json({error:'Invalid origin'}, 403);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json({error:'JSON required'}, 415);
  const body = await request.json().catch(() => null);
  const { name, details = '' } = body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.length > 200 ||
      typeof details !== 'string' || details.length > 300) return json({error:'Invalid description'}, 400);
  if (!env.AI) return json({error:'Generation unavailable'}, 503);
  const subject = /^loops$/i.test(name.trim()) ? 'Loop earplugs with circular handles and silicone tips' : name;
  const prompt = `Draw one flat vector-style travel checklist icon of ${subject}. ${details}
Use the requested object color when specified. Pick 2 to 4 solid fills from warm ivory #fffaf0, sage #93b6a8, forest #567a69, dusty rose #dca89e, gold #e6b565, powder blue #9dbed2, lavender #b4acd0 and caramel #c99a70.
Simple recognizable silhouette at 42px, softly rounded geometry. Continuous uniform charcoal #393735 outline around the object, 3% of canvas width, rounded joins and ends. Only a few matching interior lines.
Square composition. Center the complete object, longest side filling 84% of the canvas. Pure white background. No shadows, gradients, textures, reflections, lettering, decorative elements, surrounding frame or sticker rim.`;
  const result = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', {prompt, steps:4});
  return result.image ? json({image:result.image}) : json({error:'No image'}, 502);
}
