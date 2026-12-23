import assert from 'node:assert/strict';
import test from 'node:test';
import { visibleFeatures, coordinateGroups } from '../src/shared/map/model.mjs';

test('Generic map layers retain every colocated record and support unrelated identifiers', () => {
  const features = visibleFeatures([
    { id: 'sites', features: [{ id: 'site-a', coordinates: [31, 30], label: 'A' }, { id: 'site-b', coordinates: [31, 30], label: 'B' }] },
    { id: 'inspections', features: [{ id: 7, coordinates: [32, 29], label: 'Inspection' }] },
    { id: 'hidden', visible: false, features: [{ id: 'hidden', coordinates: [33, 28], label: 'Hidden' }] },
  ]);
  assert.deepEqual(coordinateGroups(features).map(group => group.map(item => item.id)), [['site-a', 'site-b'], [7]]);
});

test('Generic map rejects ambiguous IDs across visible layers without silently losing selection', () => {
  assert.throws(() => visibleFeatures([
    { id: 'one', features: [{ id: 'same', coordinates: [31, 30], label: 'One' }] },
    { id: 'two', features: [{ id: 'same', coordinates: [32, 30], label: 'Two' }] },
  ]), /Duplicate map feature/);
});
