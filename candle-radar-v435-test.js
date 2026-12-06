global.window={};require('./candle-radar-v435-engine.js');
const run=function run(){
 const c=(o,h,l,cl)=>({o,h,l,c:cl}),flat=c(100,100.6,99.4,100.1),mirror=x=>c(200-x.o,200-x.l,200-x.h,200-x.c);
 const fixtures=[
 ["hammer","shoot",[c(100,100.45,98,100.35)]],
 ["dragon","grave",[c(100,100.08,98,100.04)]],
 ["maruL","maruS",[c(99,101.05,98.98,101)]],
 ["engL","engS",[c(101,101.2,99.9,100),c(99.8,101.5,99.7,101.4)]],
 ["pierce","cloud",[c(102,102.1,99.8,100),c(99.9,101.5,99.8,101.4)]],
 ["morning","evening",[c(102,102.1,99.9,100),c(99.8,100,99.3,99.9),c(99.9,101.6,99.8,101.5)]],
 ["soldiers","crows",[c(98,99.15,97.9,99),c(98.7,99.9,98.6,99.8),c(99.5,100.8,99.4,100.7)]],
 ["fakeyL","fakeyS",[c(100,102,98,100.5),c(100,101,99,100.2),c(98.8,101.8,97.5,101.6)]],
 ["haramiL","haramiS",[c(102,102.1,99.8,100),c(100.4,101.1,100.3,100.9)]],
 ["tweezerL","tweezerS",[c(101.5,101.6,99.5,100),c(100,101.2,99.55,101.1)]]
 ];
 const results=[];for(const [l,sh,z] of fixtures)for(const m of [false,true]){const a=[flat,flat,flat,...z];const rows=window.candleShapes435(m?a.map(mirror):a,a.length-1,1);results.push({id:m?sh:l,pass:rows.some(x=>x.id===(m?sh:l))})}
 function raw(trend,vol=2000){let a=[];for(let i=0;i<80;i++){const cl=trend?120-i*.18:100+Math.sin(i*Math.PI/2)*.15,o=cl+(trend?.1:0);a.push([i*60000,o,Math.max(o,cl)+.15,Math.min(o,cl)-.15,cl,0,i*60000+59999,1000,0,0,400])}const p=a.at(-1)[4];a.push([80*60000,p+.08,p+.24,p-1.1,p+.20,0,80*60000+59999,vol,0,0,vol*.6]);return a}
 const a=raw(true),x=window.candleRadar435(a,1e12).rows.find(x=>x.age===0);const next=[81*60000,x.trigger-.1,x.trigger+.5,x.trigger-.2,x.trigger+.3,0,81*60000+59999,2000,0,0,1300];const stop=[81*60000,x.trigger-.1,x.trigger+.5,x.sl-.1,x.trigger+.3,0,81*60000+59999,2000,0,0,1300];
 const detect=(r)=>window.candleRadar435(r,1e12).rows.find(y=>y.time===x.time&&y.d===x.d);
 const tests={trend:!!x,side:!window.candleRadar435(raw(false),1e12).rows.some(x=>x.age===0),lowVolume:!window.candleRadar435(raw(true,500),1e12).rows.some(x=>x.age===0),open:!window.candleRadar435(a,80*60000+1).rows.some(x=>x.time===80*60000),gap:!window.candleRadar435(a.filter((_,i)=>i!==30),1e12).valid,trigger:detect([...a,next])?.state==='TRIGGERED',fail:detect([...a,stop])?.state==='FAILED',levels:detect([...a,next])?.trigger===x.trigger&&detect([...a,next])?.sl===x.sl};
 return {results,tests};
};
const r=run();console.log(JSON.stringify(r,null,2));if(r.results.some(x=>!x.pass)||Object.values(r.tests).some(x=>!x))process.exitCode=1;
