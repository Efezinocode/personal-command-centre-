import { Receiver } from "@upstash/qstash";
import {
  json,requireMethod,getRedis,getArray,saveArray,sendPush,endpointIsExpired,
  SUBSCRIPTIONS_KEY,REMINDERS_KEY
} from "../_lib/push.js";

export const config={api:{bodyParser:false}};

async function readRawBody(req){
  const chunks=[];
  for await(const chunk of req){
    chunks.push(typeof chunk==="string"?Buffer.from(chunk):chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export default async function handler(req,res){
  if(!requireMethod(req,res,"POST"))return;
  try{
    const rawBody=await readRawBody(req);
    const signature=String(req.headers["upstash-signature"]||"");
    const currentSigningKey=process.env.QSTASH_CURRENT_SIGNING_KEY;
    const nextSigningKey=process.env.QSTASH_NEXT_SIGNING_KEY;
    const destination=process.env.PUSH_DISPATCH_URL;
    if(!signature||!currentSigningKey||!nextSigningKey||!destination){
      json(res,503,{error:"QStash signature verification is not configured."});
      return;
    }
    const receiver=new Receiver({currentSigningKey,nextSigningKey});
    const valid=await receiver.verify({signature,body:rawBody,url:destination});
    if(!valid){
      json(res,401,{error:"The dispatch request could not be verified."});
      return;
    }
    const redis=getRedis();
    const subscriptions=await getArray(redis,SUBSCRIPTIONS_KEY);
    const reminders=await getArray(redis,REMINDERS_KEY);
    const now=Date.now();
    const staleEndpoints=new Set();
    const pending=[];
    let dueCount=0;
    let deliveredCount=0;
    for(const reminder of reminders){
      const dueAt=Number(reminder.dueAt);
      if(!Number.isFinite(dueAt)||now-dueAt>24*60*60*1000)continue;
      if(dueAt>now){pending.push(reminder);continue;}
      dueCount++;
      const sentTo=new Set(Array.isArray(reminder.sentTo)?reminder.sentTo:[]);
      for(const subscription of subscriptions){
        if(sentTo.has(subscription.endpoint))continue;
        try{
          await sendPush(subscription,{
            title:"Reminder: "+String(reminder.title||"Reminder"),
            body:String(reminder.body||"It's time for this reminder."),
            tag:"pcc-reminder-"+String(reminder.id),
            url:"/?view=reminders",
            timestamp:dueAt
          });
          sentTo.add(subscription.endpoint);
          deliveredCount++;
        }catch(error){
          if(endpointIsExpired(error))staleEndpoints.add(subscription.endpoint);
        }
      }
      const activeSubscriptions=subscriptions.filter(item=>!staleEndpoints.has(item.endpoint));
      const complete=activeSubscriptions.length>0&&activeSubscriptions.every(item=>sentTo.has(item.endpoint));
      if(!complete)pending.push({...reminder,sentTo:[...sentTo]});
    }
    const activeSubscriptions=subscriptions.filter(item=>!staleEndpoints.has(item.endpoint));
    await saveArray(redis,SUBSCRIPTIONS_KEY,activeSubscriptions);
    await saveArray(redis,REMINDERS_KEY,pending);
    json(res,200,{
      ok:true,
      due:dueCount,
      delivered:deliveredCount,
      pending:pending.length,
      activeDevices:activeSubscriptions.length
    });
  }catch(error){
    json(res,503,{error:error.message||"Background reminder delivery failed."});
  }
}
