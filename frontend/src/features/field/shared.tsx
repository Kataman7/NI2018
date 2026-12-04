import type {ReactNode} from 'react';
import {useInfiniteQuery, useQuery, useQueryClient} from '@tanstack/react-query';
import {api, errorMessage} from '@/services/api';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card';
import {Field,FieldLabel} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {Skeleton} from '@/components/ui/skeleton';
import type {components} from '@/services/api-schema';

export type Model<K extends keyof components['schemas']> = components['schemas'][K];
export async function get<T>(path:string){return (await api.get<{data:T}>(path)).data.data;}
export function useField<T>(path:string,enabled=true) {return useQuery({queryKey:['field',path],queryFn:()=>get<T>(path),enabled,refetchInterval:60000});}
export function useFieldRefresh(){const client=useQueryClient();return ()=>client.invalidateQueries({queryKey:['field']});}
export const dated = (date:string) => new Date(date).toLocaleString();
export const localNow = () => {const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16);};
export const observationTime = (data:FormData) => new Date(String(data.get('observedAt'))).toISOString();
export function Panel({title,children}:{title:ReactNode;children:ReactNode}){
  return <Card><CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader><CardContent className="grid gap-4">{children}</CardContent></Card>;
}
export function Failure({error}:{error:unknown}){return error?<Alert variant="destructive"><AlertDescription>{errorMessage(error)}</AlertDescription></Alert>:null;}
export function Loading(){return <Skeleton className="h-24" aria-label="Loading observations"/>;}
export function NumberField({name,label,required=false,min,max,initial}:{name:string;label:string;required?:boolean;min?:number;max?:number;initial?:number}){
  return <Field><FieldLabel htmlFor={name}>{label}</FieldLabel><Input id={name} name={name} type="number" step="any" required={required} min={min} max={max} defaultValue={initial}/></Field>;
}
export function TimeField(){return <Field><FieldLabel htmlFor="observedAt">Observed at</FieldLabel><Input id="observedAt" name="observedAt" type="datetime-local" defaultValue={localNow()} required/></Field>;}
export function Choice({name,label,items,initial}:{name:string;label:string;items:string[];initial?:string}){
 return <Field><FieldLabel htmlFor={name}>{label}</FieldLabel><select className="h-11 rounded-md border border-input bg-background px-3 text-sm" id={name} name={name} defaultValue={initial}>{items.map(v=><option value={v} key={v}>{v.replaceAll('_',' ')}</option>)}</select></Field>;
}
export function History<T extends {id:string}>({path,empty,row,refetchInterval}:{path:string;empty:string;row:(item:T)=>ReactNode;refetchInterval?:number}){
 const q=useInfiniteQuery({queryKey:['field',path,'history'],initialPageParam:null as string|null,
   queryFn:({pageParam})=>get<{items:T[];nextCursor:string|null}>(path+(path.includes('?')?'&':'?')+'limit=10'+(pageParam?'&cursor='+pageParam:'')),
   getNextPageParam:p=>p.nextCursor,refetchInterval});
 const items=q.data?.pages.flatMap(p=>p.items)??[];
 return <><Failure error={q.error}/>{q.isPending?<Loading/>:items.length?<ul className="divide-y divide-border">{items.map(item=><li className="py-3" key={item.id}>{row(item)}</li>)}</ul>:!q.error&&<p className="text-muted-foreground">{empty}</p>}{q.hasNextPage&&<Button variant="outline" disabled={q.isFetchingNextPage} onClick={()=>void q.fetchNextPage()}>Load more</Button>}</>;
}
