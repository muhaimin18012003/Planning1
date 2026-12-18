import {DEFAULTS} from './config.js';
import {DEFAULT_SIMULATOR,defaultTargets} from './simulator.js';
import {DEFAULT_MARKET} from './market.js';
const KEY='wealth-command-center-state-v1';
const initial={transactions:[],notes:[],slik:[],portfolio:[],profile:{name:'Local User'},settings:{...DEFAULTS},simulator:{...DEFAULT_SIMULATOR},market:{...DEFAULT_MARKET,crypto:{},watchlist:[...(DEFAULT_MARKET.watchlist||[])],stockWatchlist:[...(DEFAULT_MARKET.stockWatchlist||['BBCA.JK','GC=F'])]},roadmap:{targets:defaultTargets.map(x=>({...x})),updatedAt:null}};
function merge(raw={}){return {...initial,...raw,settings:{...initial.settings,...(raw.settings||{})},simulator:{...initial.simulator,...(raw.simulator||{})},market:{...initial.market,...(raw.market||{}),crypto:{...(raw.market?.crypto||{})},watchlist:Array.isArray(raw.market?.watchlist)?raw.market.watchlist:[...(DEFAULT_MARKET.watchlist||[])],stockWatchlist:Array.isArray(raw.market?.stockWatchlist)?raw.market.stockWatchlist:['BBCA.JK','IDR=X']},portfolio:Array.isArray(raw.portfolio)?raw.portfolio.filter(x=>x&&x.id).map(x=>({id:x.id,type:x.type||'manual',symbol:x.symbol||x.name||'Kas',name:x.name||x.symbol||'Kas',units:Number(x.units)||0,avgPrice:Number(x.avgPrice)||0,manualPrice:Number(x.manualPrice)||0,yieldPct:Number(x.yieldPct)||0})):[],roadmap:{...initial.roadmap,...(raw.roadmap||{}),targets:Array.isArray(raw.roadmap?.targets)?raw.roadmap.targets:initial.roadmap.targets.map(x=>({...x}))}}}
function read(){try{return merge(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return merge()}}
let state=read();let listeners=[];
export const store={get:()=>state,subscribe:fn=>(listeners.push(fn),()=>listeners=listeners.filter(x=>x!==fn)),replace(next){state=merge(next);persist();listeners.forEach(fn=>fn(state))},update(patch){state=merge({...state,...patch});persist();listeners.forEach(fn=>fn(state))}};
export function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
export function resetLocal(){state=merge();persist();listeners.forEach(fn=>fn(state))}
export function formatIDR(value){return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(value)||0)}
export function uid(){return crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`}
