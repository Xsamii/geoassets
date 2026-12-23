# Reusing MapView

Import `MapView` and its types from this module's `index.ts`. It renders WGS84 point layers; it does not load business data or import asset types. Each instance owns its Leaflet map, markers, event handlers, controls and cleanup.

```tsx
const layers: readonly MapLayer[] = [{
  id: 'offices',
  features: [{ id: 'office-1', label: 'Office', coordinates: [31.2357, 30.0444] }]
}];

<MapView
  layers={layers}
  labels={{ location: 'Office locations', mappedFeatures: 'Offices' }}
  onFeatureClick={id => selectOffice(id)}
  onMapClick={point => chooseLocation(point)}
/>
```

Keep layer definitions stable when source data has not changed (module constants or `useMemo` for derived data). IDs may be strings or numbers and must be unique across all visible layers in one map. Multiple records at the same coordinates share a marker but every record has its own selectable popup button. Labels render as text, never as HTML.

Optional inputs: `direction`, localized `labels`, `initialView`, custom `basemaps`, `initialBasemapId`, caller-owned `legend`, `focus` and selected `point`. A new `focus` object can refocus the same ID after panning. Initial view is the mount/reset fallback; populated layers fit their extent. Custom basemaps supply URL and trusted provider attribution HTML. An empty basemap array supports a point-only view. Provider availability/authentication/licensing remain caller responsibilities; diagnostic fixtures use local tiles.

`AssetMap` is the reference business adapter under `features/assets/components`: it supplies asset text/colors/legend, language and selected ID. Other features can supply entirely different records and callbacks. Point geometry is the implemented contract; additional geometry renderers are explicit future extensions.

Component-only regression fixture: `frontend/tests/fixtures/map.html`. From the repository, `node tests/browser/run-components-local.mjs` starts a dedicated HTTP fixture server with no auth/API routes, runs isolated Playwright component cases and stops its own server. It uses the already installed reviewed dependencies/browsers; it performs no installation. The ordinary authenticated app's HTTPS setup is separate.
