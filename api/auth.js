const c=require("crypto"),S=require("./_s");
const opt="; Path=/; HttpOnly; Secure; SameSite=Lax";
module.exports=async(req,res)=>{
const e=process.env,uri="https://"+req.headers.host+"/api/auth",{code,state,logout}=req.query;
const go=(url,cookie)=>{if(cookie)res.setHeader("Set-Cookie",cookie);res.writeHead(302,{Location:url});res.end()};
if(logout)return go("/","s=; Max-Age=0"+opt);
if(!code){const st=c.randomBytes(16).toString("hex");return go("https://discord.com/oauth2/authorize?"+new URLSearchParams({client_id:e.DISCORD_CLIENT_ID,redirect_uri:uri,response_type:"code",scope:"identify",state:st}),"st="+st+"; Max-Age=600"+opt)}
if(!state||state!==S.cookie(req,"st"))return res.status(400).send("Connexion expirée, réessaie.");
const t=await(await fetch("https://discord.com/api/oauth2/token",{method:"POST",body:new URLSearchParams({client_id:e.DISCORD_CLIENT_ID,client_secret:e.DISCORD_CLIENT_SECRET,grant_type:"authorization_code",code,redirect_uri:uri})})).json();
const u=await(await fetch("https://discord.com/api/users/@me",{headers:{Authorization:"Bearer "+t.access_token}})).json();
if(!u.id)return res.status(401).send("Discord a refusé la connexion.");
const s=await S.load(),name=u.global_name||u.username;
s.users[u.id]={role:"Ninja",...s.users[u.id],name};await S.save(s);
go("/","s="+S.make({id:u.id})+"; Max-Age=604800"+opt);
};
