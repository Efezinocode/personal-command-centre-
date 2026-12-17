import { timingSafeEqual } from "node:crypto";
import { Redis } from "@upstash/redis";
import { Client } from "@upstash/qstash";
import webPush from "web-push";

export const SUBSCRIPTIONS_KEY = "pcc:push:subscriptions:v1";
export const REMINDERS_KEY = "pcc:push:reminders:v1";

export function json(res,status,body){
  res.status(status);
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.end(JSON.stringify(body));
}
export function requireMethod(req,res,method){
  if(req.method!==method){
    res.setHeader("Allow",method);
    json(res,405,{error:"Method not allowed."});
    return false;
  }
  return true;
}
export function requireOwner(req,res){
  const expected=process.env.PUSH_OWNER_TOKEN||"";
  const supplied=String(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
  if(!expected){
    json(res,503,{error:"The notification access token is not configured on the server."});
    return false;
  }
  const a=Buffer.from(expected);
  const b=Buffer.from(supplied);
  if(a.length!==b.length||!timingSafeEqual(a,b)){
    json(res,401,{error:"Invalid workspace notification access token."});
    return false;
  }
  return true;
}
export function missingConfig(){
  const missing=[];
  const hasRedis=Boolean((process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL)&&(process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN));
  if(!hasRedis)missing.push("Upstash Redis integration");
  if(!process.env.QSTASH_TOKEN)missing.push("QStash token");
  if(!process.env.QSTASH_CURRENT_SIGNING_KEY||!process.env.QSTASH_NEXT_SIGNING_KEY)missing.push("QStash signing keys");
  if(!process.env.VAPID_PUBLIC_KEY||!process.env.VAPID_PRIVATE_KEY||!process.env.VAPID_SUBJECT)missing.push("Web Push VAPID keys");
  if(!process.env.PUSH_OWNER_TOKEN)missing.push("workspace notification access token");
  if(!process.env.PUSH_DISPATCH_URL)missing.push("push dispatch URL");
  return missing;
}
export function getRedis(){
  return Redis.fromEnv();
}
export async function getArray(redis,key){
  const value=await redis.get(key);
  return Array.isArray(value)?value:[];
}
export async function saveArray(redis,key,value){
  await redis.set(key,value);
}
export async function ensureQstashSchedule(){
  const token=process.env.QSTASH_TOKEN;
  const destination=process.env.PUSH_DISPATCH_URL;
  if(!token||!destination)throw new Error("Connect Upstash QStash and configure PUSH_DISPATCH_URL first.");
  const client=new Client({token});
  return client.schedules.create({
    destination,
    cron:"*/2 * * * *",
    scheduleId:"personal-command-centre-reminder-dispatch-v1",
    body:{source:"personal-command-centre"},
    retries:0
  });
}
export async function sendPush(subscription,payload){
  const {VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY,VAPID_SUBJECT}=process.env;
  if(!VAPID_PUBLIC_KEY||!VAPID_PRIVATE_KEY||!VAPID_SUBJECT)throw new Error("Web Push VAPID credentials are not configured.");
  webPush.setVapidDetails(VAPID_SUBJECT,VAPID_PUBLIC_KEY,VAPID_PRIVATE_KEY);
  return webPush.sendNotification(subscription,JSON.stringify(payload),{
    TTL:86400,
    urgency:"high"
  });
}
export function endpointIsExpired(error){
  return error&&(error.statusCode===404||error.statusCode===410);
}
