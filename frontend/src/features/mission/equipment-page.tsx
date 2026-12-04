import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Failure, History, Panel, dated, useField, type Model } from '@/features/field/shared';
import { Check, EditForm, Entry, text, useChange } from '@/features/work/forms';
import { useSession } from '@/services/session';
import { StatusBadge } from './device-status';

type Device = Model<'DeviceView'>;
type Reading = Model<'ReadingView'>;
type Kind = Reading['kind'];
const capabilities: Kind[] = ['POSITION', 'HEALTH', 'WEATHER', 'STEPS', 'STATUS'];
const readingNames: Record<Kind, string> = { POSITION: 'GPS', HEALTH: 'Health', WEATHER: 'Weather', STEPS: 'Steps', STATUS: 'Equipment status' };
const labels: Record<string, [string, string]> = {
  latitude: ['Latitude', '°'], longitude: ['Longitude', '°'], accuracyMeters: ['GPS accuracy', ' m'],
  heartRateBpm: ['Heart rate', ' bpm'], bodyTemperatureC: ['Body temperature', ' °C'],
  temperatureC: ['Air temperature', ' °C'], humidityPercent: ['Humidity', '%'], windKph: ['Wind', ' km/h'],
  cumulativeSteps: ['Device step counter', ' steps'], batteryPercent: ['Battery', '%'], fuelPercent: ['Fuel', '%'],
  operational: ['Operational', ''], robotState: ['Robot state', ''],
};
const selectClass = 'h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm';

function ReadingDetails({ reading, enabled, source }: { reading: Reading; enabled: boolean; source: string }) {
  const historical = reading.freshness === 'STALE' || !enabled;
  return <section className="grid min-w-0 gap-2 rounded-md border p-3">
    <div className="flex flex-wrap items-center gap-2"><strong>{readingNames[reading.kind]}</strong>
      {reading.freshness === 'STALE' && <StatusBadge status="STALE" />}
    </div>
    <time className="text-xs text-muted-foreground" dateTime={reading.observedAt}>{dated(reading.observedAt)}</time>
    {historical && reading.signals.some(signal => signal.lastObservedSeverity !== 'UNKNOWN') &&
      <p className="text-xs text-muted-foreground">Severity at the last reading</p>}
    <dl className="grid gap-2">{Object.entries(labels).map(([key, [label, unit]]) => {
      const value: unknown = reading.data[key];
      const signal = reading.signals.find(item => item.signal === key);
      if (value === undefined && !signal) return null;
      const display = typeof value === 'boolean' ? value ? 'Yes' : 'No'
        : typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 5 }) + unit
        : typeof value === 'string' ? value.replaceAll('_', ' ') : 'Unavailable';
      const severity = historical ? signal?.lastObservedSeverity : signal?.severity;
      const assessed = severity && severity !== 'UNKNOWN';
      return <div key={key} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="flex flex-wrap items-center gap-2">{display}
          {assessed && <StatusBadge status={severity} />}
          {signal && value !== undefined && !assessed && reading.kind === 'HEALTH' && source === 'EXTERNAL' &&
            <span className="text-xs text-muted-foreground">No threshold configured</span>}
        </dd>
      </div>;
    })}</dl>
  </section>;
}

function DeviceRow({ device, admin, owner }: { device: Device; admin: boolean; owner?: string }) {
  const change = useChange();
  return <article className="grid gap-3">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0"><h3 className="font-semibold">{device.name}</h3>
        <p className="break-words text-sm text-muted-foreground">{device.id}{owner ? ' · ' + owner : ''}{device.robotId ? ' · Linked robot' : device.equipmentId ? ' · Linked equipment' : ''}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{device.source}</Badge><StatusBadge status={device.connectivity} />
        {admin && <Button variant="outline" size="sm" disabled={change.isPending}
          onClick={() => change.mutate({ method: 'patch', path: '/devices/' + device.id, body: { enabled: !device.enabled } })}>
          {device.enabled ? 'Disable' : 'Enable'}
        </Button>}
      </div>
    </div>
    <Failure error={change.error} />
    {device.alerts.length > 0 && <ul className="grid gap-2">{device.alerts.map(alert =>
      <li key={alert.signal} className="flex flex-wrap items-center gap-2"><StatusBadge status={alert.severity} />{alert.label}</li>)}</ul>}
    <p className="text-sm text-muted-foreground">{device.lastSeenAt ? 'Last received ' + dated(device.lastSeenAt) : 'Awaiting the first reading.'}</p>
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{device.capabilities.map(kind => {
      const reading = device.readings.find(item => item.kind === kind);
      return reading ? <ReadingDetails key={kind} reading={reading} enabled={device.enabled} source={device.source} /> :
        <div key={kind} className="flex items-center gap-2 rounded-md border p-3 text-sm">{readingNames[kind]} <StatusBadge status="UNKNOWN" /></div>;
    })}</div>
  </article>;
}

function RegisterDevice({ accounts, close }: { accounts: Model<'AdminAccount'>[]; close: () => void }) {
  const [explorer, setExplorer] = useState('');
  const [linkKind, setLinkKind] = useState('');
  const linkPath = linkKind === 'robotId' ? '/robots' : '/equipment';
  const links = useField<{ items: { id: string; name: string }[] }>(linkPath + '?explorerId=' + explorer + '&limit=50', !!explorer && !!linkKind);
  const change = useChange(close);
  const [validation, setValidation] = useState('');
  return <Panel title="Register device">
    <EditForm label="Register" pending={change.isPending} error={change.error} onCancel={close} save={form => {
      const kinds = capabilities.filter(kind => form.has('cap-' + kind));
      if (!kinds.length) { setValidation('Choose at least one reading type.'); return; }
      setValidation('');
      change.mutate({ method: 'post', path: '/devices', body: {
        id: text(form, 'device-id').trim(), explorerId: explorer, name: text(form, 'device-name'),
        source: text(form, 'device-source'), capabilities: kinds,
        ...(linkKind && { [linkKind]: text(form, 'device-link') }),
      } });
    }}>
      <div className="grid gap-4 sm:grid-cols-2"><Entry name="device-name" label="Display name" /><Entry name="device-id" label="MQTT device ID" maxLength={63} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field><FieldLabel htmlFor="device-owner">Explorer</FieldLabel>
          <select id="device-owner" className={selectClass} required value={explorer} onChange={event => setExplorer(event.target.value)}>
            <option value="">Choose explorer</option>{accounts.map(a => <option key={a.id} value={a.profile?.id}>{a.firstName} {a.lastName}</option>)}
          </select>
        </Field>
        <Field><FieldLabel htmlFor="device-source">Source</FieldLabel>
          <select id="device-source" name="device-source" className={selectClass}><option>SIMULATED</option><option>EXTERNAL</option></select>
        </Field>
        <Field><FieldLabel htmlFor="device-link-kind">Link to inventory (optional)</FieldLabel>
          <select id="device-link-kind" className={selectClass} value={linkKind} onChange={event => setLinkKind(event.target.value)} disabled={!explorer}>
            <option value="">Standalone device</option><option value="equipmentId">Equipment</option><option value="robotId">Virtual robot</option>
          </select>
        </Field>
        {linkKind && <Field key={linkKind + explorer}><FieldLabel htmlFor="device-link">Inventory item</FieldLabel>
          <select id="device-link" name="device-link" className={selectClass} required><option value="">Choose item</option>
            {links.data?.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select><Failure error={links.error} />
        </Field>}
      </div>
      <fieldset className="grid gap-2"><legend className="mb-2 text-sm font-medium">Reading types</legend>
        <div className="flex flex-wrap gap-4">{capabilities.map(kind => <Check key={kind} name={'cap-' + kind} label={readingNames[kind]} value />)}</div>
        {validation && <p role="alert" className="text-sm text-destructive">{validation}</p>}
      </fieldset>
    </EditForm>
  </Panel>;
}

export default function EquipmentPage() {
  const role = useSession(state => state.user?.role);
  const admin = role === 'ADMIN';
  const operator = role === 'COMMAND_CENTER';
  const [params, setParams] = useSearchParams();
  const explorerId = params.get('explorerId') ?? '';
  const accounts = useField<Model<'AdminAccounts'>>('/admin/users?limit=100', admin);
  const assigned = useField<Model<'ExplorerPage'>>('/monitoring/explorers?limit=50', operator);
  const owners = accounts.data?.items.filter(account => account.isActive && account.role === 'EXPLORER' && account.profile) ?? [];
  const ownerNames = new Map(owners.map(account => [account.profile?.id, account.firstName + ' ' + account.lastName]));
  const [register, setRegister] = useState(false);

  return <div className="grid gap-5">
    <div className="page-title-row"><div><h1>Equipment</h1><p className="page-subtitle">Device readings, connection status, and alerts.</p></div>
      {admin && !register && <Button onClick={() => setRegister(true)}>Register device</Button>}
    </div>
    {admin && <Failure error={accounts.error} />}
    {admin && register && <RegisterDevice accounts={owners} close={() => setRegister(false)} />}
    {operator && <Panel title="Assigned explorer">
      <Failure error={assigned.error} />
      <Field><FieldLabel htmlFor="equipment-explorer">Explorer</FieldLabel>
        <select id="equipment-explorer" className={selectClass} value={explorerId} onChange={event => setParams(event.target.value ? { explorerId: event.target.value } : {})}>
          <option value="">Choose explorer</option>{assigned.data?.items.map(item => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>)}
        </select>
      </Field>
    </Panel>}
    {(!operator || explorerId) && <Panel title="Devices">
      <History<Device> key={explorerId} refetchInterval={60_000} path={'/devices' + (explorerId ? '?explorerId=' + encodeURIComponent(explorerId) : '')}
        empty="No devices registered for this view." row={device => <DeviceRow device={device} admin={admin} owner={ownerNames.get(device.explorerId)} />} />
    </Panel>}
    {role === 'EXPLORER' && <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline"><Link to="/departure">Equipment inventory</Link></Button>
      <Button asChild variant="outline"><Link to="/robots">Virtual robots</Link></Button>
    </div>}
  </div>;
}
