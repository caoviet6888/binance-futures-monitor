import {forwardBrowserR185} from './forward-ui-r185.mjs';
import {forwardEngineR185} from './forward-paper-r185.mjs';
function testForwardUI1861(browser,make){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 let writes=0,moves=0,loops=[],scrolling=false,now=1800000000000;
 const store=new Map(),elements=new Map(),outer={hidden:false,prepend(p){p.parentNode=this;p.isConnected=true;moves++}};
 const oldStats={textContent:'OLD TRADE x100'};
 const details={open:false};
 const node=(k)=>{let value='';return {dataset:{},open:k==='fold',value:'',disabled:false,addEventListener(type,fn){this[type]=fn},setAttribute(){},closest(){return details},get textContent(){return value},set textContent(x){value=x;writes++}}};
 const panel={style:{},parentNode:null,isConnected:false,closest:()=>outer,querySelector(sel){return elements.get(sel)||null},set innerHTML(v){for(const x of v.matchAll(/\bdata-fwd186-([a-z]+)\b/g)){const k=x[1];if(!elements.has('[data-fwd186-'+k+']'))elements.set('[data-fwd186-'+k+']',node(k))}}};
 const host={querySelector(sel){return sel==='[data-trade-panel-r182]'?outer:sel==='[data-stats]'?oldStats:null}};
 const doc={readyState:'complete',hidden:false,getElementById:id=>id==='autoTradeR1'?host:null,createElement:()=>panel};
 const win={vrUiScrollingR110:()=>scrolling};
 const ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const clock={now:()=>now};
 new Function('window','document','localStorage','setInterval','Date','make','('+browser.toString()+')(make)')(win,doc,ls,fn=>{loops.push(fn)},clock,make);
 const get=k=>elements.get('[data-fwd186-'+k+']'),step=()=>{now+=3000;loops.forEach(fn=>fn())};
 assert(panel.parentNode===outer&&moves===1,'mounted inside fold');
 assert(get('stats').textContent.includes('BOT01')&&oldStats.textContent==='OLD TRADE x100','isolated stats');
 get('on').onclick();assert(win.vietForwardR185.enabled()&&get('on').disabled,'start');
 const n=writes;step();step();assert(writes===n&&moves===1,'no repeated writes or moves');
 get('fold').open=false;get('fold').toggle();step();assert(!get('fold').open&&win.vietForwardR185.enabled()&&writes===n,'own fold preserves engine');
 get('fold').open=true;outer.hidden=true;step();assert(writes===n&&outer.hidden&&win.vietForwardR185.enabled(),'outer fold preserves engine');
 outer.hidden=false;scrolling=true;step();assert(writes===n,'scroll suppress repaint');
 scrolling=false;get('off').onclick();assert(!win.vietForwardR185.enabled()&&!get('on').disabled,'stop');
 assert(store.has('viet-forward-paper-r185.v1')&&moves===1&&oldStats.textContent==='OLD TRADE x100','same storage and untouched legacy');
 return '9 R186.1 UI regression checks passed';
}
console.log(testForwardUI1861(forwardBrowserR185,forwardEngineR185));
