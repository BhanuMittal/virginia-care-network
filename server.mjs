import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'public');
const maxBody=8192;
function webhookUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u:null}catch{return null}}
const allowedPreferred=new Set(['phone','text','email']);
const trim=(value,max)=>typeof value==='string'&&value.trim().length<=max?value.trim():null;
export function validate(body){
if(!body||typeof body!=='object'||Array.isArray(body))return null;
const name=trim(body.name,100),phone=trim(body.phone,25),email=trim(body.email??'',254),zip=trim(body.zip??'',5),preferred=body.preferred,consent=body.consent;
if(!name||!phone||email===null||zip===null||!allowedPreferred.has(preferred)||consent!==true||body.website)return null;
if(!/^[+\d().\s-]+$/.test(phone)||!/^1?\d{10}$/.test(phone.replace(/\D/g,'')))return null;
if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
if(preferred==='email'&&!email)return null;
if(zip&&!/^\d{5}$/.test(zip))return null;
return {name,phone,email,zip,preferred,consent:true};
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon'};
const generalHeaders={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"};
function json(res,status,body){res.writeHead(status,{...generalHeaders,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
async function parseBody(req){const parts=[];let size=0;for await(const part of req){size+=part.length;if(size>maxBody)throw new Error('size');parts.push(part)}return JSON.parse(Buffer.concat(parts).toString('utf8'))}
export function makeServer({webhook=process.env.INQUIRY_WEBHOOK_URL,token=process.env.INQUIRY_WEBHOOK_TOKEN,origin=process.env.PUBLIC_ORIGIN,fetcher=fetch}={}){
const target=webhookUrl(webhook),attempts=new Map();
const timer=setInterval(()=>{const now=Date.now();for(const[k,v]of attempts)if(v.until<now)attempts.delete(k)},60000);timer.unref();
const server=http.createServer(async(req,res)=>{
const pathname=new URL(req.url,'http://localhost').pathname;
if(pathname==='/healthz'&&req.method==='GET')return json(res,200,{ok:true,intakeReady:!!target});
if(pathname==='/api/inquiry'){
if(req.method!=='POST')return json(res,405,{ok:false,message:'Method not allowed.'});
if(origin&&req.headers.origin!==origin)return json(res,403,{ok:false,message:'Origin not permitted.'});
if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return json(res,403,{ok:false,message:'Origin not permitted.'});
if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return json(res,415,{ok:false,message:'Invalid content type.'});
if(!target)return json(res,503,{ok:false,message:'Online intake is temporarily unavailable. Please call or text (804) 629-3897.'});
const remote=req.socket.remoteAddress||'unknown';
const now=Date.now(),existing=attempts.get(remote);const bucket=existing&&existing.until>now?existing:{count:0,until:now+60000};if(attempts.size>10000&&!existing)return json(res,429,{ok:false,message:'Please try again later.'});bucket.count++;attempts.set(remote,bucket);if(bucket.count>30)return json(res,429,{ok:false,message:'Please wait a minute and try again.'});
let data;try{data=validate(await parseBody(req))}catch{return json(res,400,{ok:false,message:'Invalid submission.'})}if(!data)return json(res,400,{ok:false,message:'Please check your contact details and consent.'});
const inquiry={...data,id:randomUUID(),submittedAt:new Date().toISOString(),source:'virginia-care-network-website'};
try{const result=await fetcher(target,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(inquiry),signal:AbortSignal.timeout(10000),redirect:'error'});if(!result.ok)throw new Error('intake endpoint refused');return json(res,200,{ok:true})}catch{return json(res,502,{ok:false,message:'We could not receive your inquiry. Please call or text us instead.'})}
}
if(!['GET','HEAD'].includes(req.method))return json(res,405,{ok:false,message:'Method not allowed.'});
const aliases={'/':'/index.html','/privacy':'/privacy.html'};
const file=resolve(root,'.'+(aliases[pathname]||pathname));
if(!file.startsWith(root+'/')||!Object.hasOwn(mime,extname(file)))return json(res,404,{ok:false});
try{const bytes=await readFile(file);res.writeHead(200,{...generalHeaders,'Content-Type':mime[extname(file)],'Cache-Control':extname(file)==='.html'?'no-cache':'public, max-age=3600'});res.end(req.method==='HEAD'?undefined:bytes)}catch{return json(res,404,{ok:false})}
});
server.on('close',()=>clearInterval(timer));return server;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT||3000);makeServer().listen(port,'0.0.0.0',()=>console.log('Virginia Care Network ready on port '+port))}
