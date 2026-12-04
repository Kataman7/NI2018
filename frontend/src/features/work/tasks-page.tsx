import {useState} from 'react';
import {Plus} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Choice,Failure,History,NumberField,Panel,dated,type Model} from '@/features/field/shared';
import {EditForm,Entry,local,num,text,useChange,when} from './forms';

type Task=Model<'TaskView'>;
export function TasksPage(){
 const [editor,setEditor]=useState<Task|'new'|null>(null),[history,setHistory]=useState<Task|null>(null);
 const change=useChange(()=>setEditor(null));
 const task=editor==='new'?null:editor;
 function save(form:FormData){
  const due=text(form,'due');
  const changedDue=due&&(!task?.dueAt||local(task.dueAt)!==due);
  change.mutate({method:task?'patch':'post',path:task?'/tasks/'+task.id:'/tasks',body:{
   title:text(form,'title'),description:text(form,'description'),category:text(form,'category'),priority:num(form,'priority'),
   ...(changedDue?{dueAt:when(form,'due')}:{}),
   ...(task&&task.recurrence===text(form,'recurrence')?{}:{recurrence:text(form,'recurrence')})
  }});
 }
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Tasks</h1><p className="page-subtitle">Plan, track, and complete field tasks.</p></div><Button onClick={()=>setEditor('new')}><Plus data-icon="inline-start"/>New task</Button></div>
 {editor&&<Panel title={task?'Edit task':'New task'}><EditForm key={task?.id??'new'} save={save} pending={change.isPending} error={change.error} onCancel={()=>setEditor(null)}>
 <Entry name="title" label="Task name" value={task?.title}/><Entry name="description" label="Description" value={task?.description} required={false} maxLength={1000}/>
 <Choice name="category" label="Category" items={['GENERAL','MEDICAL','TECHNICAL','MAINTENANCE','SAFETY']} initial={task?.category}/>
 <NumberField name="priority" label="Priority (1–3)" min={1} max={3} initial={task?.priority??1} required/>
 <Entry name="due" label="Due date and time (local time)" type="datetime-local" value={task?.dueAt?local(task.dueAt):task?'':local()} required={!task||!!task.dueAt}/>
 <Choice name="recurrence" label="Recurrence (UTC)" items={['NONE','DAILY','WEEKLY']} initial={task?.recurrence}/>
 </EditForm></Panel>}
 <Panel title="Upcoming and completed tasks"><Failure error={!editor?change.error:null}/><History<Task> path="/tasks" empty="No tasks yet." row={value=><div className="grid gap-2 sm:flex sm:items-center sm:justify-between"><div><strong>{value.title}</strong><p className="text-sm text-muted-foreground">{value.dueAt?dated(value.occurrence?.scheduledAt??value.dueAt):'No due date'} · {value.category} · {value.recurrence} ({value.timezone})</p>{value.description&&<p className="break-words">{value.description}</p>}<Badge variant={value.overdue?'destructive':'secondary'}>{value.overdue?'Overdue':value.status}</Badge></div>
 <div className="flex flex-wrap gap-2">{value.occurrence&&<Button variant="outline" disabled={change.isPending} onClick={()=>change.mutate({method:'patch',path:'/tasks/'+value.id+'/occurrences/'+value.occurrence!.id+'/complete'})}>Complete</Button>}{value.status!=='COMPLETED'&&<><Button variant="outline" onClick={()=>setEditor(value)}>Edit</Button><Button variant="ghost" disabled={change.isPending} onClick={()=>change.mutate({method:'delete',path:'/tasks/'+value.id})}>Cancel task</Button></>}<Button variant="ghost" onClick={()=>setHistory(value)}>History</Button></div></div>}/></Panel>
 {history&&<Panel title={history.title+' · occurrence history'}><History<Model<'OccurrenceView'>> path={'/tasks/'+history.id+'/occurrences'} empty="No occurrences." row={v=><>{dated(v.scheduledAt)} · {v.completedAt?'Completed '+dated(v.completedAt):'Open'}</>}/><Button variant="outline" onClick={()=>setHistory(null)}>Close history</Button></Panel>}</div>;
}
