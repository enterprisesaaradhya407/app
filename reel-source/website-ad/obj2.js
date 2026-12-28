
const part=+process.argv[2],fs=require('fs');(async()=>{const{p,end}=await require('./srv')('obj.html',1);const J=[];const D=Math.PI/180;
for(const[f,n,a]of[['mac1','macaron',0xf79ab0],['mac2','macaron',0x9fdcc0],['bangle','bangle'],['mari','marigold'],['brush','brush'],['cursor','cursor']])J.push([f,n,a,0]);
for(let i=0;i<72;i++)J.push([`seq/cake${i}`,'cake',0,i*5*D]);
for(let i=0;i<41;i++){const g=(i*2-40)*D;J.push([`seq/tooth${i}`,'tooth',0,g+.2]);[0xb3123f,0x0d6b5c,0x2b3fa0].forEach((c,k)=>J.push([`seq/s${k+1}_${i}`,'saree',c,g]))}
fs.mkdirSync('seq',{recursive:true});for(let i=part;i<J.length;i+=4){const[f,n,a,r]=J[i];const d=await p.evaluate(([n,a,r])=>shot(n,a,r),[n,a,r]);fs.writeFileSync(f+'.png',Buffer.from(d.split(',')[1],'base64'))}await end()})()