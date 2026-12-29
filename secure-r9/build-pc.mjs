import './build.mjs'
import fs from 'node:fs'
const file='secure-r9/dist/index.html'
let html=fs.readFileSync(file,'utf8')
const modal="host.showModal();document.documentElement.classList.add('r148ViewerOpen')"
if(html.split(modal).length!==2)throw Error('V190 chart mount not found')
html=html.replace(modal,"if(matchMedia('(min-width:1100px)').matches)host.show();else host.showModal();document.documentElement.classList.add('r148ViewerOpen')")
 .replaceAll('MOBILE DEV','PC V1')
 .replace(/<title>.*?<\/title>/,'<title>VIET ROBOT · PC V1</title>')
// Legacy split layout and the radar observer otherwise reparent the entire
// control panel every animation frame, dropping pointer clicks and iframe state.
const move="el.id!=='pcToolbar5')side.append(el)"
if(html.split(move).length!==2)throw Error('Legacy split layout changed')
html=html.replace(move,"el.id!=='pcToolbar5'&&el.id!=='vr1')side.append(el)")
const script=fs.readFileSync(new URL('desktop.js',import.meta.url),'utf8')
const css=fs.readFileSync(new URL('desktop.css',import.meta.url),'utf8')
new Function(script)
fs.writeFileSync(file,html+'<style>'+css+'</style><script>'+script+'</script>')
