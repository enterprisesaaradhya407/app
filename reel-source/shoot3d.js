const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,a,b,step]=process.argv;
(async()=>{const mt={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
const s=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${s.address().port}/scene.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
const go=async(t,n,f)=>{const d=await p.evaluate(([t,n])=>shoot(t,n),[t,n]);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))};
if(mode=='test'){fs.mkdirSync('test',{recursive:true});for(const t of a.split(',')){const t0=Date.now();await go(+t,1,`test/${t}.jpg`);console.log(t,Date.now()-t0,'ms')}}
else if(mode=='drone'){fs.mkdirSync('dr',{recursive:true});for(let i=0;i<20;i++){const d=await p.evaluate(t=>drone(t),i/30);fs.writeFileSync(`dr/${i}.png`,Buffer.from(d.split(',')[1],'base64'))}}
else{fs.mkdirSync('f3d',{recursive:true});for(let i=+a;i<480;i+=+b){const t=i/30,fast=(t>2.4&&t<3)||(t>5.5&&t<6.35)||(t>8.5&&t<9.35)||(t>11.5&&t<12.65);await go(t,fast?6:2,`f3d/${String(i).padStart(4,'0')}.jpg`)}}
await br.close();s.close()})();
