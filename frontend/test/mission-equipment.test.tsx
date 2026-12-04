import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { MissionPanel } from '@/features/mission/mission-panel';
import EquipmentPage from '@/features/mission/equipment-page';
import { DeviceAlerts } from '@/features/mission/device-status';
import { TasksPage } from '@/features/work/tasks-page';
import { useSession } from '@/services/session';
import { api } from '@/services/api';

const timestamp = '2026-12-03T22:00:00Z';
const destination = { id: 'shelter', name: 'Ridge shelter', latitude: 36.8, longitude: 10.2 };
const mission = { id: 'mission-1', name: 'Ridge survey', destination, path: [], pathTruncated: false };
const owner = { id: 'owner', email: 'owner@test.invalid', role: 'EXPLORER', firstName: 'Test', lastName: 'Explorer', explorerId: 'profile' } as const;
const response = (data: unknown) => ({ data: { data } });
const freshHydration = { pending: true, stepsTowardReminder: 1000, lastDrankAt: null, source: 'SIMULATED' };

function show(children: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider>);
}

beforeEach(() => useSession.setState({ user: owner, token: 'test-token' }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('edits a quick mission task without converting its completion record into a due date', async () => {
  vi.spyOn(api, 'get').mockResolvedValue(response({ nextCursor: null, items: [{
    id: 'quick', title: 'Check radio', category: 'GENERAL', priority: 1, recurrence: 'NONE', timezone: 'UTC',
    dueAt: null, status: 'PENDING', occurrence: { id: 'occurrence', scheduledAt: timestamp },
  }] }));
  const patch = vi.spyOn(api, 'patch').mockResolvedValue(response({}));
  show(<TasksPage />);
  expect(await screen.findByText(/No due date/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
  expect((screen.getByLabelText(/Due date and time/) as HTMLInputElement).value).toBe('');
  fireEvent.change(screen.getByRole('textbox', { name: 'Task name' }), { target: { value: 'Test radio battery' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save', exact: true }));
  await waitFor(() => expect(patch).toHaveBeenCalledWith('/tasks/quick', {
    title: 'Test radio battery', description: '', category: 'GENERAL', priority: 1,
  }));
});

it('preserves an existing scheduled occurrence when editing details and allows rescheduling', async () => {
  vi.spyOn(api, 'get').mockResolvedValue(response({ nextCursor: null, items: [{
    id: 'scheduled', title: 'Weather check', category: 'GENERAL', priority: 1, recurrence: 'NONE', timezone: 'UTC',
    dueAt: timestamp, status: 'PENDING', occurrence: null,
  }] }));
  const patch = vi.spyOn(api, 'patch').mockResolvedValue(response({}));
  show(<TasksPage />);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
  const due = screen.getByLabelText(/Due date and time/) as HTMLInputElement;
  expect(new Date(due.value).toISOString()).toBe(new Date(timestamp).toISOString());
  fireEvent.click(screen.getByRole('button', { name: 'Save', exact: true }));
  await waitFor(() => expect(patch.mock.calls[0]?.[1]).not.toHaveProperty('dueAt'));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Save', exact: true })).toBeNull());

  fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
  fireEvent.change(screen.getByLabelText(/Due date and time/), { target: { value: '2026-12-04T10:30' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save', exact: true }));
  await waitFor(() => expect(patch.mock.calls[1]?.[1]).toHaveProperty('dueAt', new Date('2026-12-04T10:30').toISOString()));
});

it('links an operator to equipment for the same explorer and preserves alert severity and provenance', async () => {
  const get = vi.spyOn(api, 'get').mockResolvedValue(response({
    items: [{ id: 'watch', name: 'Ridge watch', source: 'SIMULATED',
      alerts: [{ signal: 'fuelPercent', label: 'Low fuel', severity: 'CRITICAL' }] }],
    nextCursor: 'next-device',
  }));
  show(<DeviceAlerts explorerId="assigned-explorer" />);
  const list = await screen.findByRole('list');
  expect(within(list).getByText('Low fuel · Ridge watch')).toBeTruthy();
  expect(within(list).getByText('CRITICAL')).toBeTruthy();
  expect(within(list).getByText('SIMULATED')).toBeTruthy();
  expect(screen.getByText('More devices are listed in Equipment.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'View equipment' }).getAttribute('href')).toBe('/equipment?explorerId=assigned-explorer');
  expect(get).toHaveBeenCalledWith('/devices?explorerId=assigned-explorer');
});

it.each([
  { items: [], description: 'No devices assigned.' },
  { items: [{ id: 'watch', alerts: [] }], description: 'No open device alerts.' },
])('distinguishes an empty registry from a device without alerts', async ({ items, description }) => {
  const get = vi.spyOn(api, 'get').mockResolvedValue(response({ items, nextCursor: null }));
  show(<DeviceAlerts />);
  expect(await screen.findByText(description)).toBeTruthy();
  expect(get).toHaveBeenCalledWith('/devices');
});

it('starts with a saved destination and one short mission form', async () => {
  const get = vi.spyOn(api, 'get').mockImplementation(async (path) => {
    if (path === '/destinations') return response([destination]);
    return response({ mission: null });
  });
  const post = vi.spyOn(api, 'post').mockResolvedValue(response({ id: mission.id }));
  show(<MissionPanel />);
  fireEvent.click(await screen.findByRole('button', { name: 'Start mission' }));
  await screen.findByRole('option', { name: destination.name });
  fireEvent.change(screen.getByRole('textbox', { name: 'Mission name' }), { target: { value: mission.name } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Destination' }), { target: { value: destination.id } });
  fireEvent.click(screen.getByRole('button', { name: 'Start mission' }));
  await waitFor(() => expect(post).toHaveBeenCalledWith('/missions', { name: mission.name, destinationId: destination.id }));
  expect(get).toHaveBeenCalledWith('/destinations');
});

it('completes a mission task and clears a water reminder using the existing controls', async () => {
  const task = { id: 'task-1', title: 'Check radio', status: 'OPEN', occurrence: { id: 'today' } };
  let completed = false;
  let drank = false;
  vi.spyOn(api, 'get').mockImplementation(async () => response({ mission: {
    ...mission,
    tasks: [{ ...task, status: completed ? 'COMPLETED' : 'OPEN' }],
    hydration: drank ? { ...freshHydration, pending: false, stepsTowardReminder: 0, lastDrankAt: timestamp } : freshHydration,
  } }));
  const patch = vi.spyOn(api, 'patch').mockImplementation(async () => { completed = true; return response({}); });
  const post = vi.spyOn(api, 'post').mockImplementation(async () => { drank = true; return response({}); });
  show(<MissionPanel />);
  fireEvent.click(await screen.findByRole('button', { name: 'Complete Check radio' }));
  await screen.findByText('0 open · 1 done');
  expect(patch).toHaveBeenCalledWith('/tasks/task-1/occurrences/today/complete', {});
  fireEvent.click(screen.getByRole('button', { name: 'Drank water' }));
  await screen.findByText(/Last recorded/);
  expect(screen.queryByText('Water break reminder')).toBeNull();
  expect(post).toHaveBeenCalledWith('/missions/mission-1/drank', {});
});

it('shows historical severity for stale telemetry and explains unassessed real health readings', async () => {
  vi.spyOn(api, 'get').mockResolvedValue(response({ nextCursor: null, items: [{
    id: 'meter', name: 'Field meter', enabled: true, source: 'EXTERNAL', connectivity: 'OFFLINE', capabilities: ['STATUS', 'HEALTH', 'POSITION'],
    alerts: [], lastSeenAt: timestamp, readings: [{
      kind: 'STATUS', observedAt: timestamp, freshness: 'STALE', data: { fuelPercent: 8 },
      signals: [{ signal: 'fuelPercent', severity: 'UNKNOWN', lastObservedSeverity: 'CRITICAL' }],
    }, {
      kind: 'HEALTH', observedAt: timestamp, freshness: 'STALE', data: { heartRateBpm: 83 },
      signals: [{ signal: 'heartRateBpm', severity: 'UNKNOWN', lastObservedSeverity: 'UNKNOWN' }],
    }],
  }] }));
  show(<EquipmentPage />);
  await screen.findByRole('heading', { name: 'Field meter' });
  const reading = screen.getByText('Fuel', { exact: true }).parentElement!;
  expect(within(reading).getByText('CRITICAL')).toBeTruthy();
  expect(within(reading).queryByText('UNKNOWN')).toBeNull();
  expect(screen.getByText('Severity at the last reading')).toBeTruthy();
  expect(screen.getByText('No threshold configured')).toBeTruthy();
  expect(screen.getByText('OFFLINE')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Register device' })).toBeNull();
});

it('registers a device against an explorer and virtual robot only from the administrator workspace', async () => {
  useSession.setState({ user: { ...owner, role: 'ADMIN' } });
  vi.spyOn(api, 'get').mockImplementation(async (path: string) => {
    if (path.startsWith('/admin/users')) return response({ items: [{ ...owner, profile: { id: owner.explorerId }, isActive: true }] });
    if (path.startsWith('/robots?')) return response({ items: [{ id: 'relay', name: 'QA radio relay' }] });
    return response({ items: [], nextCursor: null });
  });
  const post = vi.spyOn(api, 'post').mockResolvedValue(response({ id: 'station' }));
  show(<EquipmentPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Register device' }));
  await screen.findByRole('option', { name: 'Test Explorer' });
  fireEvent.change(screen.getByRole('textbox', { name: 'Display name' }), { target: { value: 'Field station' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'MQTT device ID' }), { target: { value: 'station' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Explorer', exact: true }), { target: { value: owner.explorerId } });
  fireEvent.change(screen.getByRole('combobox', { name: /Link to inventory/ }), { target: { value: 'robotId' } });
  await screen.findByRole('option', { name: 'QA radio relay' });
  fireEvent.change(screen.getByRole('combobox', { name: 'Inventory item' }), { target: { value: 'relay' } });
  fireEvent.click(screen.getByRole('button', { name: 'Register', exact: true }));
  await waitFor(() => expect(post).toHaveBeenCalledWith('/devices', {
    id: 'station', explorerId: owner.explorerId, name: 'Field station', source: 'SIMULATED',
    capabilities: ['POSITION', 'HEALTH', 'WEATHER', 'STEPS', 'STATUS'], robotId: 'relay',
  }));
});
