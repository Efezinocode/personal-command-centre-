self.addEventListener("install",event=>{event.waitUntil(self.skipWaiting())});
self.addEventListener("activate",event=>{event.waitUntil(self.clients.claim())});
self.addEventListener("push",event=>{
  let payload={};
  try{payload=event.data?event.data.json():{}}catch(error){}
  const title=payload.title||"Command Centre";
  const options={body:payload.body||"You have a reminder.",tag:payload.tag||"personal-command-centre",renotify:false,requireInteraction:true,timestamp:Number(payload.timestamp)||Date.now(),data:{url:payload.url||"/?view=reminders"}};
  event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const target=new URL(event.notification.data&&event.notification.data.url||"/?view=reminders",self.location.origin).href;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const client of windows){if("focus" in client){await client.focus();if("navigate" in client)await client.navigate(target);return}}
    await self.clients.openWindow(target);
  })());
});
