const c=require("crypto");
const sign=v=>c.createHmac("sha256",process.env.SESSION_SECRET).update(v).digest("base64url");
exports.cookie=(req,n)=>((req.headers.cookie||"").match(new RegExp("(?:^|; )"+n+"=([^;]*)"))||[])[1];
exports.make=o=>{const p=Buffer.from(JSON.stringify({...o,exp:Date.now()+6048e5})).toString("base64url");return p+"."+sign(p)};
exports.read=req=>{const[p,s]=(exports.cookie(req,"s")||"").split(".");if(!s||s!==sign(p))return null;const o=JSON.parse(Buffer.from(p,"base64url"));return o.exp>Date.now()?o:null};
exports.redis=async cmd=>{const e=process.env,r=await fetch(e.KV_REST_API_URL||e.UPSTASH_REDIS_REST_URL,{method:"POST",headers:{Authorization:"Bearer "+(e.KV_REST_API_TOKEN||e.UPSTASH_REDIS_REST_TOKEN)},body:JSON.stringify(cmd)});const j=await r.json();if(j.error)throw new Error(j.error);return j.result};
exports.load=async()=>JSON.parse(await exports.redis(["GET","cabinet"]))||{db:require("./_seed"),users:{}};
exports.save=s=>exports.redis(["SET","cabinet",JSON.stringify(s)]);
