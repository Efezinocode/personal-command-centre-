import { json,requireMethod,requireOwner,getRedis,getArray,saveArray,REMINDERS_KEY } from "../_lib/push.js";

export default async function handler(req,res){
  if(!requireMethod(req,res,"POST")||!requireOwner(req,res))return;
  try{
    const input=req.body&&req.body.reminders;
    if(!Array.isArray(input)||input.length>500){
      json(res,400,{error:"Send an array containing up to 500 reminders."});
      return;
    }
    const now=Date.now();
    const redis=getRedis();
    const previous=await getArray(redis,REMINDERS_KEY);
    const previousByKey=new Map(previous.map(item=>[String(item.id)+":"+String(item.dueAt),item]));
    const reminders=[];
    for(const item of input){
      const id=String(item.id||"");
      const dueAt=Number(item.dueAt);
      if(!id||!Number.isFinite(dueAt)||dueAt<=now-24*60*60*1000||dueAt>=now+366*24*60*60*1000)continue;
      const previousItem=previousByKey.get(id+":"+String(dueAt));
      reminders.push({
        id:id.slice(0,120),
        title:String(item.title||"Reminder").slice(0,180),
        body:String(item.body||"It's time for this reminder.").slice(0,900),
        dueAt,
        sentTo:Array.isArray(previousItem&&previousItem.sentTo)?previousItem.sentTo:[]
      });
    }
    await saveArray(redis,REMINDERS_KEY,reminders);
    json(res,200,{ok:true,scheduled:reminders.length});
  }catch(error){
    json(res,503,{error:error.message||"Could not sync upcoming reminders."});
  }
}
