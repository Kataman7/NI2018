import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Model } from '@/features/field/shared';
import { ActiveMission } from '@/features/mission/mission-panel';

const leaflet = vi.hoisted(() => {
  const map = { setView: vi.fn(), fitBounds: vi.fn(), remove: vi.fn() };
  const layers = { addTo: vi.fn(), clearLayers: vi.fn() };
  const tiles = { addTo: vi.fn(), on: vi.fn() };
  const feature = { bindTooltip: vi.fn(), addTo: vi.fn() };
  return { map, layers, tiles, feature, methods: {
    map: vi.fn(() => map), layerGroup: vi.fn(() => layers), tileLayer: vi.fn(() => tiles),
    circleMarker: vi.fn(() => feature), polyline: vi.fn(() => feature), latLngBounds: vi.fn(points => points),
  } };
});

vi.mock('leaflet', () => ({ default: leaflet.methods }));

const at = '2026-12-03T22:00:00Z';
const mission: Model<'MissionView'> = {
  id: 'ridge-survey', name: 'Ridge survey', startedAt: at, endedAt: null, path: [], pathTruncated: false, tasks: [],
  destination: { id: 'shelter', name: 'Ridge shelter', kind: 'CAMP', source: 'SIMULATED', order: 0, latitude: 36.8, longitude: 10.2 },
  hydration: { pending: false, stepsTowardReminder: 0, lastDrankAt: null, source: null },
};

beforeEach(() => {
  vi.clearAllMocks();
  leaflet.map.setView.mockReturnValue(leaflet.map);
  leaflet.layers.addTo.mockReturnValue(leaflet.layers);
  leaflet.tiles.addTo.mockReturnValue(leaflet.tiles);
  leaflet.feature.bindTooltip.mockReturnValue(leaflet.feature);
});
afterEach(cleanup);

it('waits for map consent and plots only recorded positions as they arrive', async () => {
  const client = new QueryClient();
  const page = (value: typeof mission) => <QueryClientProvider client={client}>
    <MemoryRouter><ActiveMission mission={value} /></MemoryRouter>
  </QueryClientProvider>;
  const view = render(page(mission));
  expect(leaflet.methods.tileLayer).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Load map' }));
  await screen.findByRole('region', { name: 'Mission map and recorded path' });
  expect(leaflet.methods.circleMarker).toHaveBeenCalledWith([36.8, 10.2], expect.anything());
  expect(leaflet.methods.polyline).not.toHaveBeenCalled();

  const position = (id: string, latitude: number, longitude: number): Model<'LocationView'> =>
    ({ id, latitude, longitude, source: 'SIMULATED', recordedAt: at });
  const first = position('p1', 36.7, 10.1);
  view.rerender(page({ ...mission, path: [first] }));
  expect(leaflet.methods.latLngBounds).toHaveBeenLastCalledWith([[36.8, 10.2], [36.7, 10.1]]);
  expect(leaflet.methods.polyline).not.toHaveBeenCalled();
  const trace = [first, position('p2', 36.75, 10.15)];
  view.rerender(page({ ...mission, path: trace }));
  expect(leaflet.methods.polyline).toHaveBeenCalledWith([[36.7, 10.1], [36.75, 10.15]], expect.anything());
  expect(leaflet.feature.bindTooltip).toHaveBeenCalledWith('Latest mission position');
  expect(leaflet.map.fitBounds).toHaveBeenCalledTimes(2);
  view.rerender(page({ ...mission, path: trace, destination: { ...mission.destination, longitude: 10.3 } }));
  expect(leaflet.methods.latLngBounds).toHaveBeenLastCalledWith([[36.8, 10.3], [36.7, 10.1], [36.75, 10.15]]);
  expect(leaflet.map.fitBounds).toHaveBeenCalledTimes(3);

  const handleTileError = leaflet.tiles.on.mock.calls.find(([event]) => event === 'tileerror')?.[1];
  expect(handleTileError).toBeTypeOf('function');
  act(() => handleTileError());
  expect(screen.getByText(/Map tiles are unavailable/)).toBeTruthy();
  expect(screen.getByText('Destination: Ridge shelter')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Hide map' }));
  expect(leaflet.map.remove).toHaveBeenCalledOnce();
});
