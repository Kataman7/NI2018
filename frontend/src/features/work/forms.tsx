import type {FormEvent,ReactNode} from 'react';
import {useMutation} from '@tanstack/react-query';
import {Button} from '@/components/ui/button';
import {Field,FieldGroup,FieldLabel} from '@/components/ui/field';
import {Input} from '@/components/ui/input';
import {api} from '@/services/api';
import {Failure,useFieldRefresh} from '@/features/field/shared';

export const text=(form:FormData,name:string)=>String(form.get(name)??'');
export const num=(form:FormData,name:string)=>Number(text(form,name));
export const optionalNumber=(form:FormData,name:string)=>text(form,name)===''?undefined:num(form,name);
export const when=(form:FormData,name:string)=>new Date(text(form,name)).toISOString();
export function local(date?:string|null){
 const d=date?new Date(date):new Date();
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
export function Entry({name,label,value,type='text',required=true,maxLength=120}:{name:string;label:string;value?:string|null;type?:string;required?:boolean;maxLength?:number}){
 return <Field><FieldLabel htmlFor={name}>{label}</FieldLabel><Input id={name} name={name} type={type} defaultValue={value??undefined} required={required} maxLength={maxLength}/></Field>;
}
export function Check({name,label,value}:{name:string;label:string;value?:boolean|null}){
 return <Field orientation="horizontal"><Input id={name} name={name} type="checkbox" className="size-5" defaultChecked={!!value}/><FieldLabel htmlFor={name}>{label}</FieldLabel></Field>;
}
type Method='post'|'patch'|'delete';
type Change={method:Method;path:string;body?:object};
export function useChange(onSaved?:()=>void){
 const refresh=useFieldRefresh();
 return useMutation({mutationFn:({method,path,body}:Change)=>method==='delete'?api.delete(path):api[method](path,body??{}),onSuccess:async()=>{onSaved?.();await refresh();}});
}
export function EditForm({children,save,label='Save',pending,error,onCancel}:{children:ReactNode;save:(form:FormData)=>void;label?:string;pending:boolean;error:unknown;onCancel?:()=>void}){
 function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();save(new FormData(event.currentTarget));}
 return <form onSubmit={submit}><FieldGroup>{children}<Failure error={error}/><div className="flex flex-wrap gap-2"><Button disabled={pending}>{pending?'Saving…':label}</Button>{onCancel&&<Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}</div></FieldGroup></form>;
}
