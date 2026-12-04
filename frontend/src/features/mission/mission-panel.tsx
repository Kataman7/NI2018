import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Droplet, MapPin, Plus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Failure, Loading, Panel, dated, type Model, useField } from '@/features/field/shared';
import { useChange } from '@/features/work/forms';

const RouteMap = lazy(() => import('./mission-map'));
type Mission = Model<'MissionView'>;

export function MissionPanel() {
  const active = useField<Model<'ActiveMissionView'>>('/missions/active');
  const [editing, setEditing] = useState(false);
  const destinations = useField<Model<'DestinationView'>[]>('/destinations', editing);
  const change = useChange(() => setEditing(false));
  const mission = active.data?.mission;

  if (active.isPending) return <Loading />;
  if (active.error) return <Failure error={active.error} />;
  if (mission) return <ActiveMission key={mission.id} mission={mission} />;
  return <Panel title="Mission">
    <p className="text-sm text-muted-foreground">Start a mission to put the destination, recorded path and to-do list on Overview.</p>
    {!editing ? <Button className="justify-self-start" onClick={() => setEditing(true)}>Start mission</Button> :
      <form onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        change.mutate({ method: 'post', path: '/missions', body: { name: data.get('name'), destinationId: data.get('destination') } });
      }}>
        <FieldGroup>
          <Field><FieldLabel htmlFor="mission-name">Mission name</FieldLabel><Input id="mission-name" name="name" maxLength={120} required /></Field>
          <Field><FieldLabel htmlFor="mission-destination">Destination</FieldLabel>
            <select id="mission-destination" name="destination" className="min-w-0 rounded-md border border-input bg-background px-3 py-2" required>
              <option value="">Choose a destination</option>
              {destinations.data?.map(point => <option key={point.id} value={point.id}>{point.name}</option>)}
            </select>
          </Field>
          {destinations.isPending ? <Loading /> : <Failure error={destinations.error} />}
          <Failure error={change.error} />
          <div className="flex flex-wrap gap-2">
            <Button disabled={change.isPending || !destinations.data?.length}>Start mission</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
            <Button variant="ghost" asChild><Link to="/field/location">Manage destinations</Link></Button>
          </div>
        </FieldGroup>
      </form>}
  </Panel>;
}

export function ActiveMission({ mission, readOnly = false }: { mission: Mission; readOnly?: boolean }) {
  const [showMap, setShowMap] = useState(false);
  const [title, setTitle] = useState('');
  const [ending, setEnding] = useState(false);
  const change = useChange();
  const quickAdd = useChange(() => setTitle(''));
  const client = useQueryClient();
  const drank = useChange(() => { void client.invalidateQueries({ queryKey: ['notifications'] }); });
  const last = mission.path.at(-1);
  const completed = mission.tasks.filter(t => t.status === 'COMPLETED');
  const open = mission.tasks.filter(t => t.status !== 'COMPLETED');

  return <div className="grid gap-4">
    <Panel title={<span className="flex flex-wrap items-center gap-2">Mission: {mission.name} <Badge>Active</Badge></span>}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2"><MapPin size={18} />Destination: {mission.destination.name}</p>
        {!readOnly && (!ending ? <Button variant="outline" onClick={() => setEnding(true)}>End mission</Button> :
          <div className="flex flex-wrap gap-2">
            <Button variant="destructive" disabled={change.isPending} onClick={() => change.mutate({ method: 'patch', path: '/missions/' + mission.id + '/end' })}>Confirm end</Button>
            <Button variant="outline" onClick={() => setEnding(false)}>Keep mission</Button>
          </div>)}
      </div>
    </Panel>
    {!readOnly && <Panel title="Water breaks">
      {mission.hydration.pending && <Alert><Droplet /><AlertTitle>Water break reminder</AlertTitle>
        <AlertDescription>Take a water break when you can.</AlertDescription></Alert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1 text-sm">
          <p>{mission.hydration.source ? mission.hydration.stepsTowardReminder.toLocaleString() + ' / 1,000 steps toward a reminder · ' + mission.hydration.source : 'Waiting for a step counter.'}</p>
          {mission.hydration.lastDrankAt && <p className="text-muted-foreground">Last recorded {dated(mission.hydration.lastDrankAt)}</p>}
        </div>
        <Button variant={mission.hydration.pending ? 'default' : 'outline'} disabled={drank.isPending}
          onClick={() => drank.mutate({ method: 'post', path: '/missions/' + mission.id + '/drank' })}>
          <Droplet data-icon="inline-start" />Drank water
        </Button>
      </div>
      <Failure error={drank.error} />
    </Panel>}
    <Panel title="Mission route">
      <div className="grid gap-2 sm:grid-cols-2">
        <div><strong>Destination</strong><p>{mission.destination.latitude.toFixed(5)}, {mission.destination.longitude.toFixed(5)}</p></div>
        <div><strong>Latest mission position</strong>{last ? <p>{last.latitude.toFixed(5)}, {last.longitude.toFixed(5)} · {dated(last.recordedAt)} · {last.source}</p> : <p>No mission position recorded.</p>}</div>
      </div>
      <p className="text-sm text-muted-foreground">{mission.path.length} recorded points{mission.pathTruncated ? ' shown (latest 250)' : ''}. {mission.path.some(point => point.source === 'SIMULATED') && 'Trace includes SIMULATED readings. '}{!showMap && 'Loading the map shares the visible area with OpenStreetMap.'}</p>
      <Button variant="outline" className="justify-self-start" onClick={() => setShowMap(value => !value)}>{showMap ? 'Hide map' : 'Load map'}</Button>
      {showMap && <Suspense fallback={<Loading />}><RouteMap mission={mission} /></Suspense>}
    </Panel>
    <Panel title="Mission tasks">
      <p className="text-sm text-muted-foreground">{open.length} open · {completed.length} done</p>
      {!open.length && <p>No open mission tasks.</p>}
      {[...open, ...completed].map(task => <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2" key={task.id}>
        <span className={task.status === 'COMPLETED' ? 'text-muted-foreground line-through' : ''}>{task.title}</span>
        {task.status === 'COMPLETED' ? <Badge variant="secondary">Done</Badge> : !readOnly && task.occurrence &&
          <Button aria-label={'Complete ' + task.title} variant="outline" disabled={change.isPending} onClick={() =>
            change.mutate({ method: 'patch', path: '/tasks/' + task.id + '/occurrences/' + task.occurrence!.id + '/complete' })}>
            <Check data-icon="inline-start" />Complete
          </Button>}
      </div>)}
      {!readOnly && <form onSubmit={event => {
        event.preventDefault();
        if (title.trim()) quickAdd.mutate({ method: 'post', path: '/missions/' + mission.id + '/tasks', body: { title: title.trim() } });
      }}>
        <FieldGroup><Field><FieldLabel htmlFor="mission-task">Quick add</FieldLabel><div className="flex flex-wrap gap-2">
          <Input id="mission-task" className="min-w-0 flex-1" value={title} maxLength={120} onChange={event => setTitle(event.target.value)} />
          <Button disabled={quickAdd.isPending || !title.trim()}><Plus data-icon="inline-start" />Add</Button>
        </div></Field></FieldGroup>
      </form>}
      <Failure error={quickAdd.error || change.error} />
    </Panel>
  </div>;
}
