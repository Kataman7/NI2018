import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Info, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { api, errorMessage } from '@/services/api';
import { useSession } from '@/services/session';
import type { components } from '@/services/api-schema';
type Profile=components['schemas']['ProfileView'];
type FormValues={firstName:string;lastName:string;expeditionName:string;emergencyContact:string;medicalNotes:string};
export function ProfilePage() {
  const user=useSession(s=>s.user)!;
  const query=useQuery({queryKey:['profile',user.id],queryFn:async()=>(await api.get<{data:Profile}>('/explorers/me')).data.data,enabled:user.role==='EXPLORER'});
  return <><h1>Profile</h1><p className="page-subtitle">Manage your personal, expedition, and safety information.</p>{query.isPending&&user.role==='EXPLORER'?<Skeleton className="h-64 w-full"/>:query.isError?<Alert variant="destructive"><Info/><AlertDescription>{errorMessage(query.error)} <Button variant="outline" onClick={()=>void query.refetch()}>Retry</Button></AlertDescription></Alert>:<ProfileForm key={query.data?.id||user.id} profile={query.data}/> }</>;
}
function ProfileForm({profile}:{profile?:Profile}) {
  const user=useSession(s=>s.user)!,setSession=useSession(s=>s.set),client=useQueryClient();
  const [saved,setSaved]=useState(false);
  const form=useForm<FormValues>({defaultValues:{firstName:user.firstName,lastName:user.lastName,expeditionName:profile?.expeditionName??'',emergencyContact:profile?.emergencyContact??'',medicalNotes:profile?.medicalNotes??''}});
  const mutation=useMutation({mutationFn:async(v:FormValues)=>{
    const u=await api.patch<{data:typeof user}>('/users/me',{firstName:v.firstName,lastName:v.lastName});
    // Reflect this successful write even if the separate sensitive-profile write fails.
    setSession({accessToken:useSession.getState().token!,expiresIn:900,user:u.data.data});
    if(profile)await api.patch('/explorers/me',{expeditionName:v.expeditionName,emergencyContact:v.emergencyContact,medicalNotes:v.medicalNotes});
  },onSuccess:()=>{setSaved(true);void client.invalidateQueries({queryKey:['profile']});}});
  return <form className="profile-form" onChange={()=>setSaved(false)} onSubmit={form.handleSubmit(v=>mutation.mutate(v))}><FieldGroup>
    <FieldGroup className="name-fields">{(['firstName','lastName'] as const).map(k=><Field key={k} data-invalid={!!form.formState.errors[k]}><FieldLabel htmlFor={k}>{k==='firstName'?'First name':'Last name'}</FieldLabel><Input id={k} maxLength={80} aria-invalid={!!form.formState.errors[k]} {...form.register(k,{required:'This field is required.',maxLength:80,validate:v=>v.trim().length>0||'Enter a name.'})}/><FieldError errors={[form.formState.errors[k]]}/></Field>)}</FieldGroup>
    {profile&&<><Field><FieldLabel htmlFor="expedition">Expedition</FieldLabel><Input id="expedition" placeholder="Expedition name" maxLength={120} {...form.register('expeditionName')}/></Field><Field><FieldLabel htmlFor="contact">Emergency contact</FieldLabel><Input id="contact" placeholder="Name and phone number" maxLength={300} {...form.register('emergencyContact')}/></Field><Field><FieldLabel htmlFor="notes">Medical notes</FieldLabel><Textarea id="notes" placeholder="Relevant medical information" maxLength={2000} {...form.register('medicalNotes')}/></Field></>}
    {mutation.isError&&<Alert variant="destructive"><Info/><AlertDescription>{errorMessage(mutation.error)}</AlertDescription></Alert>}
    {saved&&<p role="status" className="success-message">Profile saved.</p>}
    <Button type="submit" size="lg" disabled={mutation.isPending}>{mutation.isPending&&<LoaderCircle data-icon="inline-start" className="animate-spin"/>}Save profile</Button>
    <Alert><Info/><AlertDescription>You can view and edit your own profile. Sensitive access is recorded.</AlertDescription></Alert>
  </FieldGroup></form>;
}
