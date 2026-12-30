const S=require("./_s");
const OWNER="656651489300840487";
const all=["dossiers","archives","lois","bareme","audiences","avocats","demandes"],av=["dossiers","archives","avocats","demandes"];
module.exports=async(req,res)=>{
const s=await S.load(),sess=S.read(req),id=sess&&sess.id,owner=id===OWNER;
const role=owner?"Juge":id&&s.users[id]?s.users[id].role:null;
const can=k=>all.includes(k)&&(role==="Juge"||role==="Avocat"&&av.includes(k));
if(req.method==="POST"){
const{op,cat,id:eid,e,list,user,role:nr}=req.body||{},no=()=>res.status(403).send("Permission refusée.");
const clean=v=>({t:String(v.t).slice(0,200),x:String(v.x).slice(0,20000)});
if(!role)return no();
if(op==="role"){if(!owner||user===OWNER||!/^\d{17,20}$/.test(user)||!["Ninja","Avocat","Juge"].includes(nr))return no();s.users[user]={name:String(req.body.name||"").trim().slice(0,60)||"Joueur ajouté",...s.users[user],role:nr}}
else if(op==="import"){if(role!=="Juge"||!Array.isArray(list))return no();s.db.lois=list.map((v,i)=>({...clean(v),id:Date.now()+"-"+i}))}
else if(op==="add"){if(!(can(cat)||cat==="demandes"))return no();s.db[cat].push({...clean(e),id:Date.now()+"",by:id})}
else{if(!can(cat))return no();const i=s.db[cat].findIndex(v=>v.id===eid);if(i<0)return res.status(409).send("Élément introuvable, recharge la page.");
if(op==="set")s.db[cat][i]={...s.db[cat][i],...clean(e)};
else if(op==="del")s.db[cat].splice(i,1);
else if(op==="move"&&(cat==="dossiers"||cat==="archives"))s.db[cat==="dossiers"?"archives":"dossiers"].push(...s.db[cat].splice(i,1));
else return no()}
await S.save(s)}
const db={...s.db};
if(!can("demandes"))db.demandes=db.demandes.filter(v=>id&&v.by===id);
res.setHeader("Cache-Control","no-store");
res.json({db,me:role?{name:(s.users[id]||{}).name||"Propriétaire",role,owner}:null,users:owner?Object.fromEntries(Object.entries(s.users).map(([k,u])=>[k,{...u,owner:k===OWNER,role:k===OWNER?"Juge":u.role}])):{}});
};
