import { useEffect, useId, useRef, useState } from 'react';
import type { MapBasemap, MapLabels, MapLegendItem } from './types';
import { MapIcon, type MapIconName } from './MapIcon';

type Panel = 'basemap' | 'legend' | 'mapCenter';
interface Props {
  labels: MapLabels; basemaps: readonly MapBasemap[]; basemapId: string;
  onBasemapChange: (id: string) => void; legend: readonly MapLegendItem[];
  ready: boolean; selectionAvailable: boolean; fullscreen: boolean;
  fullscreenAvailable: boolean; view: { lat: number; lon: number; zoom: number }; count: number;
  onZoomIn: () => void; onZoomOut: () => void; onExtent: () => void;
  onSelection: () => void; onFullscreen: () => void;
}
export function MapControls(props: Props) {
  const { labels, basemaps, basemapId, legend, ready, view } = props;
  const tools = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const [activePanel, setActivePanel] = useState<Panel | null>(null);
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
  const toolButton = (name: MapIconName & keyof MapLabels, action: () => void, disabled = false) => {
    const expandable = name === 'basemap' || name === 'legend' || name === 'mapCenter';
    const active = (expandable && activePanel === name) || name === 'exitFullscreen';
    return <button type="button" className={`map-tool${active ? ' is-active' : ''}${name === 'fullscreen' || name === 'exitFullscreen' ? ' map-tool--fullscreen' : ''}`} disabled={disabled} aria-label={labels[name]} title={labels[name]} aria-expanded={expandable ? activePanel === name : undefined} aria-controls={expandable ? panelId : undefined} onClick={action}><MapIcon name={name} /></button>;
  };
  return <aside ref={tools} className="map-widgets" aria-label={labels.mapTools} onKeyDown={event => { if (event.key === 'Escape' && activePanel) { event.stopPropagation(); closePanel(); } }}>
    <div className="map-tool-rail">
      {toolButton('zoomIn', props.onZoomIn, !ready)}
      {toolButton('zoomOut', props.onZoomOut, !ready)}
      <span className="map-tools-separator" role="separator" />
      {toolButton('fullExtent', props.onExtent, !ready)}
      {toolButton('zoomSelected', props.onSelection, !ready || !props.selectionAvailable)}
      <span className="map-tools-separator" role="separator" />
      {toolButton('basemap', () => setActivePanel(value => value === 'basemap' ? null : 'basemap'))}
      {toolButton('legend', () => setActivePanel(value => value === 'legend' ? null : 'legend'))}
      {toolButton('mapCenter', () => setActivePanel(value => value === 'mapCenter' ? null : 'mapCenter'))}
      {toolButton(props.fullscreen ? 'exitFullscreen' : 'fullscreen', props.onFullscreen, !ready || !props.fullscreenAvailable)}
    </div>
    {activePanel && <div ref={panel} id={panelId} className="map-tool-popover" role="region" aria-label={labels[activePanel]}>
      <div className="map-popover-heading"><h3>{labels[activePanel]}</h3><button type="button" className="map-tool" aria-label={labels.close} title={labels.close} onClick={closePanel}><MapIcon name="close" /></button></div>
      {activePanel === 'basemap' && <div className="basemap-options">{basemaps.map(value => <button key={value.id} type="button" className={`basemap-choice basemap-choice--${value.icon ?? 'streets'}`} aria-label={value.label} title={value.label} aria-pressed={basemapId === value.id} onClick={() => { props.onBasemapChange(value.id); closePanel(); }}><MapIcon name={value.icon ?? 'basemap'} /></button>)}</div>}
      {activePanel === 'legend' && <div className="legend">{legend.map((value, index) => <span key={index} className={value.className ?? 'map-legend-item'}>{value.label}</span>)}</div>}
      {activePanel === 'mapCenter' && <><p className="map-status" dir="ltr">{view.lat.toFixed(5)}, {view.lon.toFixed(5)}</p><p className="map-status">{labels.zoomLevel}: {view.zoom}</p><p className="map-status">{labels.mappedFeatures}: {props.count}</p></>}
    </div>}
  </aside>;
}
