import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Failure, Loading, Panel, useField, type Model } from '@/features/field/shared';

const tones: Record<string, string> = {
  NORMAL: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  ONLINE: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  WARNING: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-200',
  STALE: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-200',
  DANGER: 'border-orange-500/40 bg-orange-500/10 text-orange-200',
  CRITICAL: 'border-red-500/40 bg-red-500/10 text-red-200',
  OFFLINE: 'border-red-500/40 bg-red-500/10 text-red-200',
};
export function StatusBadge({ status }: { status: string }) {
  return <Badge variant="outline" className={tones[status]}>{status.replaceAll('_', ' ')}</Badge>;
}

export function DeviceAlerts({ explorerId }: { explorerId?: string }) {
  const scope = explorerId ? '?explorerId=' + explorerId : '';
  const devices = useField<Model<'DevicePage'>>('/devices' + scope);
  const alerts = devices.data?.items.flatMap(device => device.alerts.map(alert => ({ ...alert, device }))) ?? [];
  const link = '/equipment' + scope;

  return <Panel title="Device alerts">
    <Failure error={devices.error} />
    {devices.isPending ? <Loading /> : devices.data && <>
      {alerts.length ? <ul className="grid gap-2">{alerts.map(alert =>
        <li key={alert.device.id + '/' + alert.signal} className="flex flex-wrap items-center gap-2">
          <StatusBadge status={alert.severity} /> <span>{alert.label} · {alert.device.name}</span>
          <Badge variant="secondary">{alert.device.source}</Badge>
        </li>)}</ul> : <p>{devices.data.items.length ? 'No open device alerts.' : 'No devices assigned.'}</p>}
      {devices.data.nextCursor && <p className="text-sm text-muted-foreground">More devices are listed in Equipment.</p>}
    </>}
    <Button asChild variant="outline" className="justify-self-start"><Link to={link}>View equipment</Link></Button>
  </Panel>;
}
