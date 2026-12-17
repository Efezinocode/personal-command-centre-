import { json,requireMethod,missingConfig } from "../_lib/push.js";

export default async function handler(req,res){
  if(!requireMethod(req,res,"GET"))return;
  const missing=missingConfig();
  json(res,200,{
    configured:missing.length===0,
    missing,
    publicKey:process.env.VAPID_PUBLIC_KEY||null
  });
}
