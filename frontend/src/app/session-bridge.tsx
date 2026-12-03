import {browserAlert} from '@/features/notifications/browser-alerts';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { useSession } from '@/services/session';
import { refreshSession } from '@/services/api';
export function useConnection() {
  const token=useSession(s=>s.token), query=useQueryClient();
  const [connected,setConnected]=useState(false);
  useEffect(()=>{
    if(!token)return;
    const socket=io(import.meta.env.VITE_SOCKET_URL||(import.meta.env.PROD?window.location.origin:'http://localhost:3000'),{auth:{token},transports:['websocket']});
    socket.on('session.ready',()=>{setConnected(true);void query.invalidateQueries();});
    socket.on('disconnect',()=>setConnected(false));socket.on('connect_error',()=>setConnected(false));
    socket.on('access.changed',()=>{
      window.dispatchEvent(new Event('explorer-access-changed'));
      void query.resetQueries({queryKey:['field']});
    });
    const seen=new Set<string>();
    socket.on('notification.created',(message:{eventId?:string})=>{
      const user=useSession.getState().user;
      if(user&&message.eventId&&!seen.has(message.eventId)){
        if(seen.size>=100)seen.delete(seen.values().next().value!);
        seen.add(message.eventId);
        browserAlert(user.id,message.eventId);
      }void query.invalidateQueries({queryKey:['notifications']});void query.invalidateQueries({queryKey:['field','/emergencies']});});
    for(const event of ['explorer.location.updated','explorer.health.updated','explorer.activity.updated','weather.updated','risk.updated','environmental.alert.created','environmental.alert.updated','emergency.updated']){
      socket.on(event,()=>{void query.invalidateQueries({queryKey:['field']});});
    }
    const timer=setTimeout(()=>{void refreshSession().catch(()=>undefined);},12*60000);
    return()=>{clearTimeout(timer);socket.disconnect();setConnected(false);};
  },[token,query]);
  return connected;
}
