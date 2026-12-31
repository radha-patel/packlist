import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {handleIllustration} from '../src/service.js';

const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const api = 'https://api.cloudflare.com/client/v4';
let session;
async function credentials() {
  if (session && session.until > Date.now()) return session;
  const {stdout} = await promisify(execFile)(process.execPath, [wrangler, 'auth','token','--json'], {timeout:15000, env:{...process.env, WRANGLER_SEND_METRICS:'false'}});
  const {token} = JSON.parse(stdout);
  if (!token) throw Error('Login required');
  const headers = {Authorization:'Bearer ' + token, 'Content-Type':'application/json'};
  let id = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!id) {
    const accounts = await fetch(api + '/accounts', {headers, signal:AbortSignal.timeout(8000)});
    const {result} = await accounts.json();
    if (!accounts.ok || result?.length !== 1) throw Error('Set CLOUDFLARE_ACCOUNT_ID');
    id = result[0].id;
  }
  session = {id, headers, until:Date.now()+900000};
  return session;
}
async function run(model, input) {
  const {id, headers} = await credentials();
  const response = await fetch(api + '/accounts/' + id + '/ai/run/' + model, {
    method:'POST', headers, body:JSON.stringify(input), signal:AbortSignal.timeout(35000)
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) session = null;
    const body = await response.json().catch(() => ({}));
    if (body.errors?.some(e => e.code === 8007 && /NSFW/i.test(e.message))) {
      throw Error('Prompt declined');
    }
    throw Error('Generation unavailable');
  }
  if (response.headers.get('content-type')?.startsWith('image/')) {
    return {image:Buffer.from(await response.arrayBuffer()).toString('base64')};
  }
  return (await response.json()).result;
}

export async function liveIllustration(req, res, port) {
  const host = '127.0.0.1:' + port;
  if (req.headers.host !== host || req.headers.origin !== 'http://' + host) return res.writeHead(403).end();
  if (req.method !== 'POST') return res.writeHead(405).end();
  if (!(Number(req.headers['content-length']) <= 4096)) return res.writeHead(413).end();
  try {
    const request = new Request('http://' + host + '/api/illustration', {
      method:'POST', headers:req.headers, body:req, duplex:'half'
    });
    const response = await handleIllustration(request, {AI:{run}});
    res.writeHead(response.status, {'Content-Type':'application/json'}).end(await response.text());
  } catch (error) {
    console.error('Preview failure', error.name, error.cause?.code, error.code, error.message === 'Set CLOUDFLARE_ACCOUNT_ID' ? 'account lookup failed' : '');
    if (error.message === 'Prompt declined') return res.writeHead(422, {'Content-Type':'application/json'}).end('{"error":"Prompt declined"}');
    if (error.message === 'Generation unavailable') return res.writeHead(502, {'Content-Type':'application/json'}).end('{"error":"Generation unavailable"}');
    res.writeHead(503, {'Content-Type':'application/json'}).end('{"error":"Check Wrangler login and Workers AI access"}');
  }
}
