const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,mode,a,b,step]=process.argv;
(async()=>{const mt={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
const s=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${s.address().port}/comp.html`);await p.waitForFunction('window.ready',null,{timeout:60000});
const cap=async(t,f)=>{await p.evaluate(t=>seek(t),t);await p.screenshot({path:f,type:'jpeg',quality:95})};if(mode=='test'){fs.mkdirSync('ct',{recursive:true});for(const t of a.split(','))await cap(+t,'ct/'+t+'.jpg')}else{fs.mkdirSync('out',{recursive:true});for(let i=+a;i<750;i+=+b)await cap(i/30,'out/'+String(i).padStart(4,'0')+'.jpg')}
await br.close();s.close()})();
