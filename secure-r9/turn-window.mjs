// First two closed hollow bars arm the current histogram lobe. Subsequent
// bars must stay on that side of zero. A short still needs a solid live bar.
export function hollowSideR183(h){
 if(!Array.isArray(h)||h.length<5||!h.every(Number.isFinite))return 0;
 const [,ref,a,b]=h;
 if(!(ref<a&&a<b))return 0;
 if(b<0&&h.slice(4).every(x=>x<0))return 1;
 if(a>0&&h.slice(4).every(x=>x>0)&&h.at(-1)<h.at(-2))return -1;
 return 0;
}
