export const WEATHER_URL='https://hoot-home-api.developmentconnor.workers.dev/public/weather';
const KEY='hoot-local-beta-weather-v1',MAX_AGE=24*60*60_000,MIN_REFRESH=15*60_000;
const valid=(w,now)=>w?.available===true&&['clear','cloud','fog','rain','snow','thunder'].includes(w.kind)&&Number.isFinite(w.temp)&&typeof w.isDay==='boolean'&&['OpenWeather','Open-Meteo'].includes(w.source)&&Number.isFinite(w.at)&&w.at<=now+300_000&&now-w.at<=MAX_AGE;
export function makeLocalWeatherReader({fetcher=fetch,storage=globalThis.localStorage,clock=Date.now,online=()=>globalThis.navigator?.onLine!==false}={}){
 let last=null,lastTry=-Infinity,pending=null;try{const w=JSON.parse(storage?.getItem(KEY)||'null');if(valid(w,clock()))last=w}catch{}
 const fallback=()=>last&&valid(last,clock())?{...last,stale:true}:{available:false,source:'Offline mode'};
 return async function readWeather(){
  if(!online())return fallback();
  if(pending)return pending;
  if(clock()-lastTry<MIN_REFRESH)return last&&valid(last,clock())?last:fallback();
  lastTry=clock();
  pending=(async()=>{try{
   const res=await fetcher(WEATHER_URL,{method:'GET',credentials:'omit',cache:'default',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)});
   if(!res.ok)throw Error('Weather unavailable');const w=await res.json();if(!valid(w,clock()))throw Error('Invalid weather');
   last={available:true,kind:w.kind,temp:w.temp,isDay:w.isDay,source:w.source,at:w.at,stale:!!w.stale};
   try{storage?.setItem(KEY,JSON.stringify(last))}catch{}return last;
  }catch{if(last)last={...last,stale:true};return fallback()}finally{pending=null}})();
  return pending;
 };
}
