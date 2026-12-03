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
    const socket=io(import.meta.env.VITE_SOCKET_URL||'http://localhost:3000',{auth:{token},transports:['websocket']});
    socket.on('session.ready',()=>{setConnected(true);void query.invalidateQueries();});
    socket.on('disconnect',()=>setConnected(false));socket.on('connect_error',()=>setConnected(false));
    socket.on('notification.created',()=>{void query.invalidateQueries({queryKey:['notifications']});});
    const timer=setTimeout(()=>{void refreshSession().catch(()=>undefined);},12*60000);
    return()=>{clearTimeout(timer);socket.disconnect();setConnected(false);};
  },[token,query]);
  return connected;
}
