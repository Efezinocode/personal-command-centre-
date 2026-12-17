import {
  json,requireMethod,requireOwner,getRedis,getArray,saveArray,ensureQstashSchedule,SUBSCRIPTIONS_KEY
} from "../_lib/push.js";

export default async function handler(req,res){
  if(!requireMethod(req,res,"POST")||!requireOwner(req,res))return;
  try{
    const subscription=req.body&&(req.body.subscription||req.body);
    if(!subscription||typeof subscription.endpoint!=="string"||
       !subscription.endpoint.startsWith("https://")||
       !subscription.keys||typeof subscription.keys.p256dh!=="string"||
       typeof subscription.keys.auth!=="string"){
      json(res,400,{error:"A valid browser push subscription is required."});
      return;
    }
    const redis=getRedis();
    const subscriptions=await getArray(redis,SUBSCRIPTIONS_KEY);
    const index=subscriptions.findIndex(item=>item.endpoint===subscription.endpoint);
    if(index>=0)subscriptions[index]=subscription;
    else subscriptions.push(subscription);
    await saveArray(redis,SUBSCRIPTIONS_KEY,subscriptions);
    const schedule=await ensureQstashSchedule();
    json(res,200,{ok:true,devices:subscriptions.length,scheduleId:schedule.scheduleId||null});
  }catch(error){
    json(res,503,{error:error.message||"Could not register this device for background push."});
  }
}
