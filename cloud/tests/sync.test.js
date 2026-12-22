import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../public/sync.js',import.meta.url),'utf8');
function setup(initial,remote){
 const data=new Map(Object.entries(initial));const timers=[];const calls=[];
 const element=()=>({style:'',append(){},remove(){},showModal(){},click(){}});
 const document={createElement:element,addEventListener(){},body:element(),querySelector(){return null;}};
 const context={document,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},setTimeout:fn=>(timers.push(fn),timers.length),clearTimeout(){},queueMicrotask:fn=>fn(),AbortSignal,JSON,console,window:{addEventListener(){}},location:{reload(){}},confirm:()=>false,fetch:async(url,options)=>{calls.push(options);if(remote instanceof Error)throw remote;return Response.json(typeof remote==='function'?remote(options):remote);}};
 vm.createContext(context);vm.runInContext(source,context);return {sync:context.packlistSync,data,calls,timers};
}
const cloud={trip:'Tokyo',categories:[],kits:[],outfits:[]};
test('loads cloud before app initializes',async()=>{
 const app=setup({}, {state:cloud,revision:4});assert.deepEqual(JSON.parse(await app.sync.getItem()),cloud);
 assert.equal(JSON.parse(app.data.get('packlist:cloud:v1')).revision,4);
});
test('offline startup retains unsynced edits without uploading',async()=>{
 const local=JSON.stringify({...cloud,trip:'Local trip'});
 const app=setup({'packlist:v1':local},new Error('offline'));
 assert.equal(await app.sync.getItem(),local);
 await app.sync.setItem(local);for(const timer of app.timers)await timer();
 assert.equal(app.calls.length,1);assert.equal(app.data.get('packlist:v1'),local);
});
test('stale pending device preserves local data and blocks upload',async()=>{
 const local=JSON.stringify({...cloud,trip:'Local trip'});
 const app=setup({'packlist:v1':local,'packlist:cloud:v1':JSON.stringify({revision:2,pending:true})},{state:cloud,revision:4});
 assert.equal(await app.sync.getItem(),local);await app.sync.setItem(local);for(const timer of app.timers)await timer();assert.equal(app.calls.length,1);
});
test('new edits send expected revision and clear pending only after success',async()=>{
 const app=setup({},options=>options.method==='PUT'?{revision:5}:{state:cloud,revision:4});
 await app.sync.getItem();const edited={...cloud,trip:'Edited'};await app.sync.setItem(JSON.stringify(edited));await app.timers.at(-1)();
 assert.equal(JSON.parse(app.calls[1].body).revision,4);
 assert.deepEqual(JSON.parse(app.data.get('packlist:cloud:v1')),{revision:5,pending:false});
});
