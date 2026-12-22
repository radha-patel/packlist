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
