const allowedOrigins = new Set(["https://caint1994.github.io", "https://scanbornmonsters.com"]);
const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const int=(v:unknown,min:number,max:number)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=(v:unknown,max:number)=>typeof v==="string"&&v.length>0&&v.length<=max;
Deno.serve(async (req:Request)=>{
  const origin = req.headers.get("Origin");
  if (origin !== null && !allowedOrigins.has(origin)) {
    return Response.json({allowed:false,reason:"origin_not_allowed"}, {
      status:403, headers:{"Cache-Control":"no-store","Vary":"Origin"}
    });
  }
  const headers = {"Content-Type":"application/json","Cache-Control":"no-store",...(origin ? {"Access-Control-Allow-Origin":origin} : {}),"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
  const reply=(status:number, data:unknown)=>new Response(JSON.stringify(data),{status,headers});
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return reply(405,{allowed:false,reason:"method_not_allowed"});
  const auth=req.headers.get("Authorization");
  if(!auth||!/^Bearer [^\s]+$/i.test(auth))return reply(401,{allowed:false,reason:"authentication_required"});
  const url=Deno.env.get("SUPABASE_URL"), anon=Deno.env.get("SUPABASE_ANON_KEY"), service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return reply(503,{allowed:false,reason:"service_unavailable"});
  try{
    const userRes=await fetch(url+"/auth/v1/user",{headers:{apikey:anon,Authorization:auth}});
    if(!userRes.ok)return reply(401,{allowed:false,reason:"authentication_required"});
    const user=await userRes.json();
    if(!uuid(user.id)||!user.email_confirmed_at||user.is_anonymous||user.deleted_at||(user.banned_until&&Date.parse(user.banned_until)>Date.now()))return reply(403,{allowed:false,reason:"verified_account_required"});
    if(Number(req.headers.get("content-length")||0)>8192)return reply(413,{allowed:false,reason:"request_too_large"});
    const reader=req.body?.getReader();if(!reader)return reply(400,{allowed:false,reason:"invalid_request"});
    const decoder=new TextDecoder();let raw="",total=0;
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>8192){await reader.cancel();return reply(413,{allowed:false,reason:"request_too_large"});}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
    let body;try{body=JSON.parse(raw);}catch{return reply(400,{allowed:false,reason:"invalid_json"});}
    if(!body||typeof body!=="object"||Array.isArray(body))return reply(400,{allowed:false,reason:"invalid_request"});
    const op=body.operation;
    const permitted:Record<string,string[]>={status:["operation","encounterId"],start:["operation","encounterId","squad","revision"],action:["operation","encounterId","turn","action","key","target"],settle:["operation","encounterId"],flee:["operation","encounterId"]};
    if(typeof op!=="string"||!Object.hasOwn(permitted,op)||Object.keys(body).some(k=>!permitted[op].includes(k)))return reply(400,{allowed:false,reason:"invalid_request"});
    if((op!=="status"||body.encounterId!==undefined)&&!uuid(body.encounterId))return reply(400,{allowed:false,reason:"invalid_encounter"});
    if(op==="start"&&(!Array.isArray(body.squad)||body.squad.length<1||body.squad.length>3||body.squad.some((x:unknown)=>!str(x,256))||new Set(body.squad).size!==body.squad.length||!int(body.revision,1,Number.MAX_SAFE_INTEGER)))return reply(400,{allowed:false,reason:"invalid_squad_or_revision"});
    if(op==="action"){
      const a=body.action;
      if(!int(body.turn,1,2147483647)||!["core","role","item","switch","support","surge","field","tactic","special"].includes(a))return reply(400,{allowed:false,reason:"invalid_action"});
      if(["core","item","support","field","tactic"].includes(a)?!str(body.key,40):body.key!==undefined)return reply(400,{allowed:false,reason:"invalid_key"});
      if(a==="switch"?!int(body.target,0,2):body.target!==undefined)return reply(400,{allowed:false,reason:"invalid_target"});
    }
    const endpoint=op==="flee"?"scanborn_flee_wild":"scanborn_wild_gateway";
    const args=op==="flee"?{p_user:user.id,p_encounter:body.encounterId}:
      {p_user:user.id,p_operation:op,p_encounter:body.encounterId??null,p_squad:body.squad??null,p_revision:body.revision??null,p_turn:body.turn??null,p_action:body.action??null,p_key:body.key??null,p_target:body.target??null};
    const rpc=await fetch(url+"/rest/v1/rpc/"+endpoint,{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify(args)});
    if(!rpc.ok){console.error("Wild gateway request failed",rpc.status);return reply(503,{allowed:false,reason:"service_unavailable"});}
    return reply(200,await rpc.json());
  }catch{ return reply(503,{allowed:false,reason:"service_unavailable"}); }
});
