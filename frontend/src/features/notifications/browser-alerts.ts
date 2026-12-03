const supported=()=>typeof Notification!=='undefined'&&typeof Notification.requestPermission==='function';
const key=(id:string)=>'explorer-browser-alerts:'+id;
export function browserPreference(id:string){
 if(!supported())return 'unsupported';
 if(Notification.permission==='denied')return 'denied';
 try{return Notification.permission==='granted'&&localStorage.getItem(key(id))==='enabled'?'enabled':'off';}
 catch{return 'unsupported';}
}
export async function toggleBrowserAlerts(id:string){
 if(!supported())return;
 try{
  if(browserPreference(id)==='enabled'){localStorage.removeItem(key(id));return;}
  if(await Notification.requestPermission()==='granted')localStorage.setItem(key(id),'enabled');
 }catch{/* In-app delivery remains available. */}
}
export function browserAlert(id:string,eventId:string){
 if(browserPreference(id)!=='enabled')return;
 try{new Notification('Explorer Assist',{body:'A new notification is available in your workspace.',tag:'explorer-'+eventId});}
 catch{/* Some mobile browsers require a service worker for system notifications. */}
}
