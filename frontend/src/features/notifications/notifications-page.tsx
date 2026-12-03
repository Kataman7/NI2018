import {useState} from 'react';
import {useSession} from '@/services/session';
import {browserPreference,toggleBrowserAlerts} from './browser-alerts';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Info } from 'lucide-react';
import { api,errorMessage } from '@/services/api';
import type {components} from '@/services/api-schema';
import {Button} from '@/components/ui/button';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {Empty,EmptyHeader,EmptyMedia,EmptyTitle,EmptyDescription} from '@/components/ui/empty';
import {Skeleton} from '@/components/ui/skeleton';
export function NotificationsPage(){
  const id=useSession(s=>s.user!.id);
  const [preference,setPreference]=useState(()=>browserPreference(id));
  const client=useQueryClient();
  const query=useInfiniteQuery({queryKey:['notifications'],initialPageParam:null as string|null,queryFn:async({pageParam})=>(await api.get<{data:components['schemas']['NotificationPage']}>('/notifications',{params:{limit:25,...(pageParam?{cursor:pageParam}:{})}})).data.data,getNextPageParam:p=>p.nextCursor??undefined});
  const read=useMutation({mutationFn:(id:string)=>api.patch('/notifications/'+id+'/read',{}),onSuccess:()=>client.invalidateQueries({queryKey:['notifications']})});
  const items=query.data?.pages.flatMap(p=>p.items)??[];
  return <><h1>Notifications</h1><p className="page-subtitle">Your account's persisted notification history.</p><div className="my-4 flex flex-wrap items-center gap-3"><Button variant="outline" disabled={preference==='unsupported'||preference==='denied'} onClick={()=>void toggleBrowserAlerts(id).then(()=>setPreference(browserPreference(id)))}>{preference==='enabled'?'Disable browser alerts':'Enable browser alerts'}</Button><span role="status">{preference==='enabled'?'Browser alerts enabled for this account.':preference==='denied'?'Browser alerts are blocked by browser settings.':preference==='unsupported'?'Browser alerts are unavailable here.':'Browser alerts are off.'}</span></div>{query.isPending?<Skeleton className="h-40 w-full"/>:query.isError?<Alert variant="destructive"><Info/><AlertDescription>{errorMessage(query.error)} <Button variant="outline" onClick={()=>void query.refetch()}>Retry</Button></AlertDescription></Alert>:items.length===0?<Empty><EmptyHeader><EmptyMedia><Bell/></EmptyMedia><EmptyTitle>No notifications yet</EmptyTitle><EmptyDescription>New notifications will appear here.</EmptyDescription></EmptyHeader></Empty>:<ul className="notification-list">{items.map(n=><li key={n.id}><div><h2>{n.title}</h2><p>{n.message}</p><time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString()}</time></div>{n.readAt?<span className="muted">Read</span>:<Button variant="outline" onClick={()=>read.mutate(n.id)} disabled={read.isPending}>Mark read</Button>}</li>)}</ul>}{query.hasNextPage&&<Button variant="outline" disabled={query.isFetchingNextPage} onClick={()=>void query.fetchNextPage()}>Load more</Button>}{read.isError&&<Alert variant="destructive"><AlertDescription>{errorMessage(read.error)}</AlertDescription></Alert>}</>;
}
