import {test} from 'node:test';import assert from 'node:assert/strict';import {makeLocalWeatherReader,WEATHER_URL} from './local-weather.mjs';
test('weather is optional, fixed public weather URL, no credentials; last reading survives restart offline',async()=>{
 let t=Date.UTC(2027,0,1,12),online=true,calls=0;const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 const fetcher=async(url,opts)=>{calls++;assert.equal(url,WEATHER_URL);assert.equal(opts.credentials,'omit');assert.equal(opts.method,'GET');return new Response(JSON.stringify({available:true,kind:'rain',temp:6,isDay:true,source:'OpenWeather',at:t,stale:false}))};
 const args={fetcher,storage,clock:()=>t,online:()=>online};const first=makeLocalWeatherReader(args);assert.equal((await first()).temp,6);await first();assert.equal(calls,1);online=false;t+=60_000;const second=makeLocalWeatherReader(args);assert.equal((await second()).stale,true);assert.equal(calls,1);
 t+=25*60*60_000;assert.equal((await second()).available,false);assert.equal(calls,1);
});
test('first launch offline or endpoint failure does not prevent a game',async()=>{
 const f=makeLocalWeatherReader({online:()=>false,fetcher:()=>{throw Error('Offline must not perform fetch')},storage:null});assert.deepEqual(await f(),{available:false,source:'Offline mode'});
 const bad=makeLocalWeatherReader({online:()=>true,fetcher:async()=>new Response(JSON.stringify({available:true,kind:'bad'})),storage:null});assert.equal((await bad()).available,false);
});
