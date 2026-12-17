export function applyScopeR174(html){
 const start=html.indexOf('<script id="vr30engine">'),end=html.indexOf('</script>',start);
 if(start<0||end<=start)throw Error('R174 engine scope');
 let part=html.slice(start,end),moved=[];
 const take=(a,b)=>{const i=part.indexOf(a),j=part.indexOf(b,i+a.length);if(i<0||j<=i||part.indexOf(a,i+a.length)>=0)throw Error('R174 scope '+a);moved.push(part.slice(i,j));part=part.slice(0,i)+part.slice(j)};
 // These functions require lexical access to variables declared INSIDE init().
 take('function moneyPaintR168(){','const moneyPlansR168=');
 take('function triTelegramDiagR169(now){','function triPlanR166(z){');
 take('function triRadarPaintR166(){','const triEngineR166=');
 take('function auxSnapshotR173(id){','function crossLaneR165(prefix,key,side){');
 const init=part.indexOf("function init(){if(!q('vr200grid')");
 const hook='paint249();restore277();';
 const k=part.lastIndexOf(hook);
 if(init<0||k<=init||part.split(hook).length!==2)throw Error('R174 init hook');
 part=part.slice(0,k)+moved.join('\n')+'\n'+part.slice(k);
 for(const name of ['moneyPaintR168','triTelegramDiagR169','triRadarPaintR166','auxSnapshotR173','auxTestR173']){
  const i=part.indexOf('function '+name+'(');if(i<init)throw Error('R174 not in init '+name);
 }
 // No legacy duplicate test buttons; dashboard test is the single UI.
 const a=part.indexOf("if(el.isConnected){for(const [id,name,owner] of [['BOT04'");
 const b=part.indexOf("const status=!q('vr234tg').checked?",a);
 if(a<init||b<a)throw Error('R174 legacy test scope');part=part.slice(0,a)+part.slice(b);
 new Function(part.slice(part.indexOf('>')+1));
 return html.slice(0,start)+part+html.slice(end);
}
