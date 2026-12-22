import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handleState,authenticate} from '../src/service.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
class DB {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));}
 prepare(sql){return {bind:(...args)=>({first:async()=>this.db.prepare(sql).get(...args)||null})};}
}
const state={trip:'Paris',categories:[],kits:[],outfits:[]};
const put=(revision,value=state,origin='https://packlist.example')=>new Request('https://packlist.example/api/state',{method:'PUT',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({revision,state:value})});
test('unconfigured and forged identity requests fail closed',async()=>{
 for(const headers of [{},{'Cf-Access-Authenticated-User-Email':'owner@example.com'},{'Cf-Access-Jwt-Assertion':'forged'}])assert.equal(await authenticate(new Request('https://packlist.example/api/state',{headers}),{TEAM_DOMAIN:'https://example.cloudflareaccess.com',POLICY_AUD:'aud',OWNER_EMAIL:'owner@example.com'}),null);
});
test('initial save, update, stale write, and owner isolation',async()=>{
 const env={DB:new DB()};
 assert.equal((await handleState(put(0),env,'a')).status,200);
 assert.equal((await handleState(put(0),env,'a')).status,409);
 assert.equal((await handleState(put(1,{...state,trip:'Tokyo'}),env,'a')).status,200);
 assert.equal((await handleState(put(1),env,'a')).status,409);
 const get=new Request('https://packlist.example/api/state');
 assert.deepEqual(await (await handleState(get,env,'a')).json(),{revision:2,state:{...state,trip:'Tokyo'}});
 assert.deepEqual(await (await handleState(get,env,'b')).json(),{revision:0,state:null});
});
test('cross origin, invalid payload, oversized body rejected',async()=>{
 const env={DB:new DB()};
 assert.equal((await handleState(put(0,state,'https://evil.example'),env,'a')).status,403);
 assert.equal((await handleState(put(0,{}),env,'a')).status,400);
 assert.equal((await handleState(put(0,{...state,trip:'x'.repeat(1000000)}),env,'a')).status,413);
});
