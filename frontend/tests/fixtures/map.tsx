// Component-only fixture: no routes, sessions, API client or application data.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapView, type MapBasemap, type MapFocus, type MapLayer, type MapPoint } from '../../src/shared/map';
import { Button, TextInput, Modal, DataTable, Loading, EmptyState } from '../../src/shared/ui';
import '../../src/shared/styles/global.css';

function diagnosticBasemaps(instance: string): readonly MapBasemap[] {
  return [
    { id: 'streets', label: 'Streets', url: `/__component_tiles/${instance}/streets/{z}/{x}/{y}.svg`, attribution: 'Local diagnostic tiles', icon: 'streets' },
    { id: 'satellite', label: 'Satellite', url: `/__component_tiles/${instance}/satellite/{z}/{x}/{y}.svg`, attribution: 'Local diagnostic tiles', icon: 'satellite' }
  ];
}
const firstBasemaps = diagnosticBasemaps('first');
const secondBasemaps = diagnosticBasemaps('second');
const firstLayers: readonly MapLayer[] = [{ id: 'sites', features: [
  { id: 'first-a', label: 'Pump <img src=x onerror=alert(1)>', coordinates: [31.2357, 30.0444] },
  { id: 'first-b', label: 'Valve', coordinates: [31.2357, 30.0444] }
] }];
const secondLayers: readonly MapLayer[] = [{ id: 'inspections', features: [
  { id: 'second-a', label: 'Inspection', coordinates: [55.2708, 25.2048] }
] }];
function Fixture() {
  const [firstKey, setFirstKey] = useState(0);
  const [selectedOne, setSelectedOne] = useState('none');
  const [selectedTwo, setSelectedTwo] = useState('none');
  const [pickedPoint, setPickedPoint] = useState<MapPoint | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [submits, setSubmits] = useState(0);
  const [modal, setModal] = useState(false);
  const [locked, setLocked] = useState(false);
  return <main>
    <h1>Reusable components fixture</h1>
    <Button onClick={() => { setFirstKey(value => value + 1); setFocus(null); }}>Remount first map</Button>
    <Button onClick={() => setFocus({ id: 'first-a' })}>Move first selection</Button>
    <div className="fixture-grid">
      <section data-testid="map-one"><h2>Site locations</h2><MapView key={firstKey} layers={firstLayers} labels={{ location: 'First map' }} basemaps={firstBasemaps} focus={focus} onFeatureClick={id => setSelectedOne(String(id))} onMapClick={setPickedPoint} /><output data-testid="selected-one">{selectedOne}</output><output data-testid="picked-point-one">{pickedPoint ? JSON.stringify(pickedPoint) : 'none'}</output></section>
      <section data-testid="map-two"><h2>Inspections</h2><MapView layers={secondLayers} labels={{ location: 'Second map' }} basemaps={secondBasemaps} onFeatureClick={id => setSelectedTwo(String(id))} /><output data-testid="selected-two">{selectedTwo}</output></section>
    </div>
    <form data-testid="shared-form" onSubmit={event => { event.preventDefault(); setSubmits(value => value + 1); }}>
      <label>Reusable input<TextInput name="reusable" required /></label>
      <Button>Ordinary action</Button><Button type="submit">Submit form</Button>
      <output data-testid="submit-count">{submits}</output>
    </form>
    <Button onClick={() => { setLocked(false); setModal(true); }}>Open reusable modal</Button>
    <DataTable aria-label="Inspection readings" columns={[
      { key: 'device', header: 'Device', render: row => row.device },
      { key: 'reading', header: 'Reading', render: row => <strong>{row.reading}</strong> }
    ]} rows={[{ id: 'sensor-7', device: 'Sensor <script>', reading: 42 }, { id: 'sensor-9', device: 'Sensor B', reading: 17 }]} getRowKey={row => row.id} />
    <Loading>Loading diagnostics</Loading><EmptyState>No archived readings</EmptyState>
    {modal && <Modal title="Reusable dialog" closeLabel="Close dialog" closeDisabled={locked} onClose={() => setModal(false)}>
      <label>Dialog input<TextInput /></label>
      <Button onClick={() => setLocked(value => !value)}>{locked ? 'Unlock closing' : 'Lock closing'}</Button>
      <Button>Last modal action</Button>
    </Modal>}
  </main>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Fixture /></React.StrictMode>);
