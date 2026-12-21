import { useCallback, useEffect, useId, useRef, useState } from 'react';
import L from 'leaflet';
import { coordinateGroups } from './core.mjs';
import { text, conditionLabel } from './i18n';
import type { AssetSummary, Lang, Point } from './types';

const icons = {
  clean: <><path d="m3 17 5-6 4 3 4-7 5 4M3 21h18" /><circle cx="6" cy="5" r="2" /></>,
  zoomIn: <path d="M5 12h14M12 5v14" />,
  zoomOut: <path d="M5 12h14" />,
  fullExtent: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /><rect x="8" y="8" width="8" height="8" rx="1.5" /></>,
  zoomSelected: <><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="1.5" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /></>,
  basemap: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
  legend: <><circle cx="5" cy="6" r="1.5" /><circle cx="5" cy="12" r="1.5" /><circle cx="5" cy="18" r="1.5" /><path d="M11 6h9m-9 6h9m-9 6h9" /></>,
  mapCenter: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-10v.1" /></>,
  fullscreen: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />,
  exitFullscreen: <path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5" />,
  streets: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16" /><path d="m4 13 5-3 6 3 5-3" /></>,
  satellite: <><rect x="9" y="8" width="6" height="8" rx="1" transform="rotate(-35 12 12)" /><path d="m4 8 4-3 3 4-4 3-3-4Zm9 11 4-3 3 4-4 3-3-4ZM16 5a5 5 0 0 1 5 5m-5-2a2 2 0 0 1 2 2" /></>,
  close: <path d="m6 6 12 12M6 18 18 6" />
};
function MapIcon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{icons[name]}</svg>;
}

function navigationOptions(): L.ZoomPanOptions {
  return { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, duration: .9 };
}

const basemaps = {
  clean: {
    url: import.meta.env.VITE_CLEAN_TILE_URL || 'https://tiles.stadiamaps.com/tiles/stamen_toner_background/{z}/{x}/{y}.png',
    attribution: import.meta.env.VITE_CLEAN_TILE_ATTRIBUTION || '&copy; <a href="https://stadiamaps.com/attribution/">Stadia Maps</a> &copy; <a href="https://stamen.com/">Stamen Design</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  },
  streets: {
    url: import.meta.env.VITE_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: import.meta.env.VITE_TILE_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  satellite: {
    url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Source: <a href="https://www.esri.com/">Esri</a>, Vantor, Earthstar Geographics, and the GIS User Community'
  }
};

export default function AssetMap({ items, lang, onSelect, focus, point, onPoint }: { items: AssetSummary[]; lang: Lang; onSelect: (id: number) => void; focus?: AssetSummary | null; point?: Point; onPoint?: (point: Point) => void }) {
  const wrapper = useRef<HTMLElement>(null);
  const tools = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>();
  const markers = useRef<L.LayerGroup>();
  const fittedLocations = useRef('');
  const markersById = useRef(new Map<number, L.CircleMarker>());
  const handledFocus = useRef<AssetSummary | null>(null);
  const pendingPopup = useRef<(() => void) | null>(null);
  const selector = useRef(onSelect); selector.current = onSelect;
  const pointSelector = useRef(onPoint); pointSelector.current = onPoint;
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [basemap, setBasemap] = useState<keyof typeof basemaps>('clean');
  const [mapReady, setMapReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenFailed, setFullscreenFailed] = useState(false);
  const [viewInfo, setViewInfo] = useState({ lat: 21.4225, lon: 39.8262, zoom: 13 });
  const [activePanel, setActivePanel] = useState<'basemap' | 'legend' | 'mapCenter' | null>(null);
  const closePanel = () => {
    const trigger = tools.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]');
    setActivePanel(null); trigger?.focus();
  };
  useEffect(() => {
    if (!activePanel) return;
    (panel.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]') || panel.current?.querySelector<HTMLButtonElement>('button'))?.focus();
    const dismiss = (event: PointerEvent) => { if (!tools.current?.contains(event.target as Node)) setActivePanel(null); };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [activePanel]);
  const cancelNavigation = useCallback(() => {
    const instance = map.current; if (!instance) return;
    if (pendingPopup.current) instance.off('moveend', pendingPopup.current);
    pendingPopup.current = null;
    instance.stop();
  }, []);
  const fitExtent = useCallback(() => {
    const instance = map.current; if (!instance) return;
    cancelNavigation();
    instance.closePopup();
    if (!items.length) { instance.flyTo([21.4225, 39.8262], 13, navigationOptions()); return; }
    const bounds = L.latLngBounds(items.map(asset => L.latLng(asset.location.coordinates[1], asset.location.coordinates[0])));
    instance.flyToBounds(bounds, { paddingTopLeft: [lang === 'ar' ? 84 : 36, 36], paddingBottomRight: [lang === 'ar' ? 36 : 84, 36], maxZoom: 16, ...navigationOptions() });
  }, [items, lang, cancelNavigation]);
  const focusOnAsset = useCallback((asset: AssetSummary) => {
    const instance = map.current; if (!instance) return;
    cancelNavigation();
    instance.closePopup();
    const marker = markersById.current.get(asset.id);
    const openPopup = () => {
      pendingPopup.current = null;
      if (map.current === instance && markersById.current.get(asset.id) === marker) marker?.openPopup();
    };
    const options = navigationOptions();
    if (options.animate) { pendingPopup.current = openPopup; instance.once('moveend', openPopup); }
    instance.flyTo([asset.location.coordinates[1], asset.location.coordinates[0]], 17, options);
    if (!options.animate) openPopup();
    const rect = container.current?.getBoundingClientRect();
    if (rect && (rect.bottom <= 0 || rect.top >= window.innerHeight)) container.current?.scrollIntoView({ block: 'center' });
  }, [cancelNavigation]);
  const zoomToSelection = () => {
    if (point) { cancelNavigation(); map.current?.flyTo([point.coordinates[1], point.coordinates[0]], 17, navigationOptions()); }
    else { const asset = items.find(item => item.id === focus?.id); if (asset) focusOnAsset(asset); }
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
      instance = L.map(container.current, { zoomControl: false }).setView([21.4225, 39.8262], 13); map.current = instance; fittedLocations.current = ''; handledFocus.current = null;
      markers.current = L.layerGroup().addTo(instance);
      L.control.scale({ imperial: false, maxWidth: 120 }).addTo(instance);
      const updateViewInfo = () => {
        const center = instance!.getCenter();
        setViewInfo({ lat: center.lat, lon: center.lng, zoom: instance!.getZoom() });
      };
      instance.on('moveend zoomend', updateViewInfo); updateViewInfo(); setMapReady(true);
      instance.on('dragstart', cancelNavigation);
      instance.on('click', (event: L.LeafletMouseEvent) => pointSelector.current?.({ type: 'Point', coordinates: [event.latlng.lng, event.latlng.lat] }));
      return () => { cancelNavigation(); instance?.remove(); map.current = undefined; markers.current = undefined; markersById.current.clear(); setMapReady(false); };
    } catch { instance?.remove(); map.current = undefined; markers.current = undefined; setMapReady(false); setFailed(true); return; }
  }, [attempt, cancelNavigation]);
  useEffect(() => {
    const instance = map.current; if (!instance) return;
    const definition = basemaps[basemap];
    setFailed(false);
    const tiles = L.tileLayer(definition.url, { attribution: definition.attribution, maxZoom: 19, opacity: basemap === 'clean' ? .45 : 1 });
    const tileError = () => setFailed(true);
    tiles.on('tileerror', tileError);
    tiles.addTo(instance);
    return () => { tiles.off('tileerror', tileError); tiles.remove(); };
  }, [basemap, attempt]);
  useEffect(() => {
    const layer = markers.current; if (!layer || !map.current) return;
    layer.clearLayers();
    markersById.current.clear();
    for (const group of coordinateGroups(items)) {
      const first = group[0]; const [lon, lat] = first.location.coordinates;
      const popup = document.createElement('div');
      popup.dir = lang === 'ar' ? 'rtl' : 'ltr';
      for (const asset of group) {
        const button = document.createElement('button'); button.type = 'button';
        button.textContent = `${asset.assetNumber} · ${asset.name} · ${conditionLabel(lang, asset.condition)}`;
        button.addEventListener('click', () => selector.current(asset.id)); popup.append(button);
      }
      const color = first.condition === 'good' ? '#12694e' : first.condition === 'maintenance' ? '#a66910' : '#a02c2c';
      const isFocused = group.some(asset => asset.id === focus?.id);
      const marker = L.circleMarker([lat, lon], { radius: isFocused || group.length > 1 ? 11 : 7, color: isFocused ? '#235cbd' : color, weight: isFocused ? 4 : 3, fillColor: color, fillOpacity: .8 }).bindPopup(popup, { autoPanPaddingTopLeft: [lang === 'ar' ? 84 : 16, 16], autoPanPaddingBottomRight: [lang === 'ar' ? 16 : 84, 16] }).addTo(layer);
      for (const asset of group) markersById.current.set(asset.id, marker);
    }
    if (point) {
      L.circleMarker([point.coordinates[1], point.coordinates[0]], { radius: 9, color: '#235cbd', dashArray: '4 3' }).bindTooltip(text(lang, 'selectedPoint')).addTo(layer);
      map.current.panTo([point.coordinates[1], point.coordinates[0]]);
    }
  }, [items, lang, point, attempt, focus?.id]);
  useEffect(() => {
    const instance = map.current;
    if (!instance || point) return;
    const locations = items.map(asset => asset.location.coordinates.join(',')).sort().join(';');
    if (locations === fittedLocations.current) return;
    fittedLocations.current = locations;
    if (!items.length) return;
    fitExtent();
  }, [items, point, attempt, fitExtent]);
  useEffect(() => {
    const instance = map.current;
    if (!instance || !focus || focus === handledFocus.current) return;
    const asset = items.find(item => item.id === focus.id);
    if (!asset) return;
    handledFocus.current = focus;
    focusOnAsset(asset);
  }, [focus, items, attempt, focusOnAsset]);
  const toolButton = (name: keyof typeof icons, action: () => void, disabled = false) => {
    const expandable = name === 'basemap' || name === 'legend' || name === 'mapCenter';
    const active = (expandable && activePanel === name) || name === 'exitFullscreen';
    return <button type="button" className={`map-tool${active ? ' is-active' : ''}${name === 'fullscreen' || name === 'exitFullscreen' ? ' map-tool--fullscreen' : ''}`} disabled={disabled} aria-label={text(lang, name)} title={text(lang, name)} aria-expanded={expandable ? activePanel === name : undefined} aria-controls={expandable ? panelId : undefined} onClick={action}><MapIcon name={name} /></button>;
  };
  return <section ref={wrapper} className="map-wrap" aria-label={text(lang, 'location')}>
    <div className="map-layout">
      <div ref={container} className={`map${basemap === 'clean' ? ' map--clean' : ''}`} role="region" aria-label={text(lang, 'location')} />
      <aside ref={tools} className="map-widgets" aria-label={text(lang, 'mapTools')} onKeyDown={event => { if (event.key === 'Escape' && activePanel) { event.stopPropagation(); closePanel(); } }}>
        <div className="map-tool-rail">
          {toolButton('zoomIn', () => map.current?.zoomIn(undefined, { animate: false }), !mapReady)}
          {toolButton('zoomOut', () => map.current?.zoomOut(undefined, { animate: false }), !mapReady)}
          <span className="map-tools-separator" role="separator" />
          {toolButton('fullExtent', fitExtent, !mapReady)}
          {toolButton('zoomSelected', zoomToSelection, !mapReady || (!point && !items.some(item => item.id === focus?.id)))}
          <span className="map-tools-separator" role="separator" />
          {toolButton('basemap', () => setActivePanel(value => value === 'basemap' ? null : 'basemap'))}
          {toolButton('legend', () => setActivePanel(value => value === 'legend' ? null : 'legend'))}
          {toolButton('mapCenter', () => setActivePanel(value => value === 'mapCenter' ? null : 'mapCenter'))}
          {toolButton(fullscreen ? 'exitFullscreen' : 'fullscreen', () => void toggleFullscreen(), !mapReady || !document.fullscreenEnabled)}
        </div>
        {activePanel && <div ref={panel} id={panelId} className="map-tool-popover" role="region" aria-label={text(lang, activePanel)}>
          <div className="map-popover-heading"><h3>{text(lang, activePanel)}</h3><button type="button" className="map-tool" aria-label={text(lang, 'close')} title={text(lang, 'close')} onClick={closePanel}><MapIcon name="close" /></button></div>
          {activePanel === 'basemap' && <div className="basemap-options">{(Object.keys(basemaps) as Array<keyof typeof basemaps>).map(value => <button key={value} type="button" className={`basemap-choice basemap-choice--${value}`} aria-label={text(lang, value)} title={text(lang, value)} aria-pressed={basemap === value} onClick={() => { setBasemap(value); closePanel(); }}><MapIcon name={value} /></button>)}</div>}
          {activePanel === 'legend' && <div className="legend">{(['good', 'maintenance', 'out_of_service'] as const).map(value => <span key={value} className={`condition ${value}`}>{conditionLabel(lang, value)}</span>)}{focus && <span className="condition selected-asset-key">{text(lang, 'zoomSelected')}</span>}</div>}
          {activePanel === 'mapCenter' && <><p className="map-status" dir="ltr">{viewInfo.lat.toFixed(5)}, {viewInfo.lon.toFixed(5)}</p><p className="map-status">{text(lang, 'zoomLevel')}: {viewInfo.zoom}</p><p className="map-status">{text(lang, 'mappedAssets')}: {items.length}</p></>}
        </div>}
      </aside>
    </div>
    {fullscreenFailed && <p className="map-warning" role="status">{text(lang, 'fullscreenUnavailable')}</p>}
    {failed && <div className="map-warning" role="status">{text(lang, 'mapUnavailable')} <button type="button" onClick={() => { setFailed(false); setAttempt(x => x + 1); }}>{text(lang, 'mapRetry')}</button></div>}
  </section>;
}
