import {
  json,requireMethod,requireOwner,getRedis,getArray,saveArray,sendPush,endpointIsExpired,SUBSCRIPTIONS_KEY
} from "../_lib/push.js";

export default async function handler(req,res){
  if(!requireMethod(req,res,"POST")||!requireOwner(req,res))return;
  try{
    const redis=getRedis();
    const subscriptions=await getArray(redis,SUBSCRIPTIONS_KEY);
    if(!subscriptions.length){
      json(res,409,{error:"No device is subscribed yet. Open Reminders and set up notifications first."});
      return;
    }
    const payload={
      title:"Command Centre test",
      body:"Background push is connected on this device.",
      tag:"pcc-push-test",
      url:"/?view=reminders",
      timestamp:Date.now()
    };
    const stale=new Set();
    let sent=0;
    let failed=0;
    await Promise.all(subscriptions.map(async subscription=>{
      try{
        await sendPush(subscription,payload);
        sent++;
      }catch(error){
        failed++;
        if(endpointIsExpired(error))stale.add(subscription.endpoint);
      }
    }));
    if(stale.size){
      await saveArray(redis,SUBSCRIPTIONS_KEY,subscriptions.filter(item=>!stale.has(item.endpoint)));
    }
    if(!sent){
      json(res,503,{error:"The push provider could not deliver the test to any subscribed device."});
      return;
    }
    json(res,200,{ok:true,sent,failed});
  }catch(error){
    json(res,503,{error:error.message||"Could not send the test notification."});
  }
}
