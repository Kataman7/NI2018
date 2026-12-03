import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ClipboardCheck, Users, Layers, Eye, EyeOff, LoaderCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {InputGroup,InputGroupInput,InputGroupAddon,InputGroupButton} from '@/components/ui/input-group';
import { Field, FieldGroup, FieldLabel, FieldError, FieldDescription } from '@/components/ui/field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Brand } from '@/components/brand';
import { authApi, errorMessage, homeFor } from '@/services/api';
import { useSession, type AuthResult } from '@/services/session';
const schema = z.object({ email: z.email('Enter a valid email.').max(254), password: z.string().min(12, 'Use at least 12 characters.').max(128, 'Use at most 128 characters.'), firstName: z.string().optional(), lastName: z.string().optional() });
type Values = z.infer<typeof schema>;
export function AuthPage({ registerMode = false }: { registerMode?: boolean }) {
  const user = useSession(s=>s.user), setSession = useSession(s=>s.set);
  const [visible, setVisible] = useState(false);
  const [failure, setFailure] = useState('');
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email:'', password:'', firstName:'', lastName:'' } });
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  async function submit(values: Values) {
    setFailure('');
    if (registerMode && (!values.firstName?.trim() || !values.lastName?.trim())) { if (!values.firstName?.trim()) form.setError('firstName',{message:'Enter your first name.'}); if (!values.lastName?.trim()) form.setError('lastName',{message:'Enter your last name.'}); return; }
    try {
      const payload = registerMode ? values : { email: values.email, password: values.password };
      const r = await authApi.post<{ data: AuthResult }>(registerMode ? '/register' : '/login', payload); setSession(r.data.data);
    } catch(e) { setFailure(errorMessage(e)); }
  }
  const errors = form.formState.errors;
  return <div className="auth-layout">
    <header className="auth-header"><Brand /><span className="muted workspace-label">Field workspace</span></header>
    <main className="auth-main" id="main-content">
      <section className="auth-intro" aria-label="Explorer Assist"><h1>Your mission.<br/>In focus.</h1><p>A clear view of your expedition,<br/>from preparation to support.</p><div className="intro-rows">{[[ClipboardCheck,'Prepare with confidence'],[Users,'Keep your team informed'],[Layers,'Know what is current']].map(([Icon,text],i)=><div key={String(text)}>{i>0&&<Separator/>}<div className="intro-row">{typeof Icon!=='string'&&<Icon aria-hidden="true" strokeWidth={1.75}/>}<span>{String(text)}</span></div></div>)}</div></section>
      <section className="auth-form-section" aria-labelledby="auth-title"><div className="auth-form-wrap"><h2 id="auth-title">{registerMode?'Create an account':'Welcome back'}</h2><p className="muted auth-subtitle">{registerMode?'Explorer accounts only.':'Sign in to your Explorer Assist account.'}</p>
        <form onSubmit={form.handleSubmit(submit)} noValidate><FieldGroup>
          {registerMode&&<FieldGroup className="name-fields">{(['firstName','lastName'] as const).map(name=><Field key={name} data-invalid={!!errors[name]}><FieldLabel htmlFor={name}>{name==='firstName'?'First name':'Last name'}</FieldLabel><Input id={name} autoComplete={name==='firstName'?'given-name':'family-name'} maxLength={80} aria-invalid={!!errors[name]} aria-describedby={errors[name]?name+'-error':undefined} {...form.register(name)}/><FieldError id={name+'-error'} errors={[errors[name]]}/></Field>)}</FieldGroup>}
          <Field data-invalid={!!errors.email}><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} aria-invalid={!!errors.email} aria-describedby={errors.email?'email-error':undefined} {...form.register('email')}/><FieldError id="email-error" errors={[errors.email]}/></Field>
          <Field data-invalid={!!errors.password}><FieldLabel htmlFor="password">Password</FieldLabel><InputGroup><InputGroupInput id="password" type={visible?'text':'password'} autoComplete={registerMode?'new-password':'current-password'} maxLength={128} aria-invalid={!!errors.password} aria-describedby={errors.password?'password-error':registerMode?'password-policy':undefined} {...form.register('password')}/><InputGroupAddon align="inline-end"><InputGroupButton size="icon-sm" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff data-icon="inline-start"/>:<Eye data-icon="inline-start"/>}</InputGroupButton></InputGroupAddon></InputGroup>{registerMode&&<FieldDescription id="password-policy">Use 12-128 characters.</FieldDescription>}<FieldError id="password-error" errors={[errors.password]}/></Field>
          {failure&&<Alert variant="destructive"><Info/><AlertDescription>{failure}</AlertDescription></Alert>}
          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting&&<LoaderCircle data-icon="inline-start" className="animate-spin"/>}{form.formState.isSubmitting?'Please wait…':registerMode?'Create account':'Sign in'}</Button>
        </FieldGroup></form>
        <p className="auth-switch">{registerMode?'Already registered?':'New to Explorer Assist?'}{' '}<Link to={registerMode?'/login':'/register'}>{registerMode?'Sign in':'Create an account'}</Link></p>
      </div></section>
    </main><footer className="auth-footer">Software decision support. Not an emergency service.</footer>
  </div>;
}
