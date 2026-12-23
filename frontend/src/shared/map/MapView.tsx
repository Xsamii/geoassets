import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './map.css';
import { coordinateGroups, visibleFeatures } from './model.mjs';
import { defaultBasemaps } from './basemaps';
import { defaultMapLabels } from './labels';
import { MapControls } from './MapControls';
import type { MapFeature, MapFeatureId, MapFocus, MapLegendItem, MapViewProps, MapViewState } from './types';

const worldView: MapViewState = { center: [0, 0], zoom: 2 };
const noLegend: readonly MapLegendItem[] = [];
function navigationOptions(): L.ZoomPanOptions {
  return { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, duration: .9 };
}

/** Generic point-layer map. Data fetching, authorization and business rules belong to callers. */
export function MapView({ layers, labels: overrides, direction = 'ltr', initialView = worldView, basemaps = defaultBasemaps, initialBasemapId, legend = noLegend, focus, point, onFeatureClick, onMapClick }: MapViewProps) {
  const labels = { ...defaultMapLabels, ...overrides };
  const items = useMemo(() => visibleFeatures(layers), [layers]);
  const wrapper = useRef<HTMLElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const markers = useRef<L.LayerGroup>();
  const fittedLocations = useRef('');
  const markersById = useRef(new Map<MapFeatureId, L.CircleMarker>());
  const handledFocus = useRef<MapFocus | null>(null);
  const pendingPopup = useRef<(() => void) | null>(null);
  const selector = useRef(onFeatureClick); selector.current = onFeatureClick;
  const pointSelector = useRef(onMapClick); pointSelector.current = onMapClick;
  // Initial view is a mount/reset default; subsequent navigation uses focus, point or controls.
  const home = useRef(initialView);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [basemapId, setBasemapId] = useState(initialBasemapId ?? basemaps[0]?.id ?? '');
  const definition = basemaps.find(value => value.id === basemapId) ?? basemaps[0];
  const [mapReady, setMapReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenFailed, setFullscreenFailed] = useState(false);
  const [viewInfo, setViewInfo] = useState({ lat: initialView.center[1], lon: initialView.center[0], zoom: initialView.zoom });

  const cancelNavigation = useCallback(() => {
    const instance = map.current; if (!instance) return;
    if (pendingPopup.current) instance.off('moveend', pendingPopup.current);
    pendingPopup.current = null;
    instance.stop();
  }, []);
  const fitExtent = useCallback(() => {
    const instance = map.current; if (!instance) return;
    cancelNavigation(); instance.closePopup();
    if (!items.length) { instance.flyTo([home.current.center[1], home.current.center[0]], home.current.zoom, navigationOptions()); return; }
    const bounds = L.latLngBounds(items.map(item => L.latLng(item.coordinates[1], item.coordinates[0])));
    instance.flyToBounds(bounds, { paddingTopLeft: [direction === 'rtl' ? 84 : 36, 36], paddingBottomRight: [direction === 'rtl' ? 36 : 84, 36], maxZoom: 16, ...navigationOptions() });
  }, [items, direction, cancelNavigation]);
  const focusOnFeature = useCallback((feature: MapFeature) => {
    const instance = map.current; if (!instance) return;
    cancelNavigation(); instance.closePopup();
    const marker = markersById.current.get(feature.id);
    const openPopup = () => {
      pendingPopup.current = null;
      if (map.current === instance && markersById.current.get(feature.id) === marker) marker?.openPopup();
    };
    const options = navigationOptions();
    if (options.animate) { pendingPopup.current = openPopup; instance.once('moveend', openPopup); }
    instance.flyTo([feature.coordinates[1], feature.coordinates[0]], 17, options);
    if (!options.animate) openPopup();
    const rect = container.current?.getBoundingClientRect();
    if (rect && (rect.bottom <= 0 || rect.top >= window.innerHeight)) container.current?.scrollIntoView({ block: 'center' });
  }, [cancelNavigation]);
  const zoomToSelection = () => {
    if (point) { cancelNavigation(); map.current?.flyTo([point.coordinates[1], point.coordinates[0]], 17, navigationOptions()); }
    else { const feature = items.find(item => item.id === focus?.id); if (feature) focusOnFeature(feature); }
  };
  const toggleFullscreen = async () => {
    setFullscreenFailed(false);
    try {
      if (document.fullscreenElement === wrapper.current) await document.exitFullscreen();
      else await wrapper.current?.requestFullscreen();
    } catch { setFullscreenFailed(true); }
  };
  useEffect(() => {
    const changed = () => {
      setFullscreen(document.fullscreenElement === wrapper.current);
      requestAnimationFrame(() => map.current?.invalidateSize({ pan: false }));
    };
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  useEffect(() => {
    if (!container.current) return;
    let instance: L.Map | undefined;
    try {
      instance = L.map(container.current, { zoomControl: false }).setView([home.current.center[1], home.current.center[0]], home.current.zoom);
      map.current = instance; fittedLocations.current = ''; handledFocus.current = null;
      markers.current = L.layerGroup().addTo(instance);
      L.control.scale({ imperial: false, maxWidth: 120 }).addTo(instance);
      const updateViewInfo = () => {
        const center = instance!.getCenter();
        setViewInfo({ lat: center.lat, lon: center.lng, zoom: instance!.getZoom() });
      };
      instance.on('moveend zoomend', updateViewInfo); updateViewInfo(); setMapReady(true);
      instance.on('dragstart', cancelNavigation);
      instance.on('click', (event: L.LeafletMouseEvent) => pointSelector.current?.({ type: 'Point', coordinates: [event.latlng.lng, event.latlng.lat] }));
      const resize = new ResizeObserver(() => instance?.invalidateSize({ pan: false }));
      resize.observe(container.current);
      return () => { resize.disconnect(); cancelNavigation(); instance?.remove(); map.current = undefined; markers.current = undefined; markersById.current.clear(); setMapReady(false); };
    } catch { instance?.remove(); map.current = undefined; markers.current = undefined; setMapReady(false); setFailed(true); return; }
  }, [attempt, cancelNavigation]);
  useEffect(() => {
    const instance = map.current; if (!instance) return;
    setFailed(false);
    if (!definition) return; // An empty basemap list is valid for a point-only view.
    const tiles = L.tileLayer(definition.url, { attribution: definition.attribution, maxZoom: definition.maxZoom ?? 19, opacity: definition.opacity ?? 1 });
    const tileError = () => setFailed(true);
    tiles.on('tileerror', tileError); tiles.addTo(instance);
    return () => { tiles.off('tileerror', tileError); tiles.remove(); };
  }, [definition, attempt]);
  useEffect(() => {
    const layer = markers.current; if (!layer || !map.current) return;
    layer.clearLayers(); markersById.current.clear();
    for (const group of coordinateGroups(items)) {
      const first = group[0]; const [lon, lat] = first.coordinates;
      const popup = document.createElement('div'); popup.dir = direction;
      for (const feature of group) {
        const button = document.createElement('button'); button.type = 'button'; button.textContent = feature.label;
        button.addEventListener('click', () => selector.current?.(feature.id)); popup.append(button);
      }
      const isFocused = group.some(feature => feature.id === focus?.id);
      const marker = L.circleMarker([lat, lon], { radius: isFocused || group.length > 1 ? 11 : 7, className: `map-feature ${first.className ?? ''}${isFocused ? ' map-feature--selected' : ''}`, weight: isFocused ? 4 : 3, fillOpacity: .8 }).bindPopup(popup, { autoPanPaddingTopLeft: [direction === 'rtl' ? 84 : 16, 16], autoPanPaddingBottomRight: [direction === 'rtl' ? 16 : 84, 16] }).addTo(layer);
      for (const feature of group) markersById.current.set(feature.id, marker);
    }
    if (point) {
      L.circleMarker([point.coordinates[1], point.coordinates[0]], { radius: 9, className: 'map-feature map-feature--point', dashArray: '4 3' }).bindTooltip(labels.selectedPoint).addTo(layer);
      map.current.panTo([point.coordinates[1], point.coordinates[0]]);
    }
  }, [items, direction, point, attempt, focus?.id, labels.selectedPoint]);
  useEffect(() => {
    const instance = map.current; if (!instance || point) return;
    const locations = items.map(feature => feature.coordinates.join(',')).sort().join(';');
    if (locations === fittedLocations.current) return;
    fittedLocations.current = locations;
    if (items.length) fitExtent();
  }, [items, point, attempt, fitExtent]);
  useEffect(() => {
    if (!map.current || !focus || focus === handledFocus.current) return;
    const feature = items.find(item => item.id === focus.id); if (!feature) return;
    handledFocus.current = focus; focusOnFeature(feature);
  }, [focus, items, attempt, focusOnFeature]);

  return <section ref={wrapper} dir={direction} className="map-wrap" aria-label={labels.location}>
    <div className="map-layout">
      <div ref={container} className={`map${definition?.id === 'clean' ? ' map--clean' : ''}`} role="region" aria-label={labels.location} />
      <MapControls labels={labels} basemaps={basemaps} basemapId={definition?.id ?? ''} onBasemapChange={setBasemapId} legend={legend} ready={mapReady} selectionAvailable={Boolean(point || items.some(item => item.id === focus?.id))} fullscreen={fullscreen} fullscreenAvailable={Boolean(document.fullscreenEnabled)} view={viewInfo} count={items.length} onZoomIn={() => map.current?.zoomIn(undefined, { animate: false })} onZoomOut={() => map.current?.zoomOut(undefined, { animate: false })} onExtent={fitExtent} onSelection={zoomToSelection} onFullscreen={() => void toggleFullscreen()} />
    </div>
    {fullscreenFailed && <p className="map-warning" role="status">{labels.fullscreenUnavailable}</p>}
    {failed && <div className="map-warning" role="status">{labels.mapUnavailable} <button type="button" onClick={() => { setFailed(false); setAttempt(x => x + 1); }}>{labels.mapRetry}</button></div>}
  </section>;
}
