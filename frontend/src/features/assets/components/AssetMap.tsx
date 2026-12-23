import { useMemo } from 'react';
import { MapView, defaultBasemaps, type MapLabels, type MapLayer } from '../../../shared/map';
import { text, conditionLabel } from '../../../shared/i18n';
import type { AssetSummary, Lang, Point } from '../../../shared/types/domain';

const assetView = { center: [39.8262, 21.4225] as const, zoom: 13 };
interface Props {
  items: AssetSummary[]; lang: Lang; onSelect: (id: number) => void;
  focus?: AssetSummary | null; point?: Point; onPoint?: (point: Point) => void;
}

/** Business adapter: asset labels/conditions stay here; Leaflet belongs to shared/map. */
export default function AssetMap({ items, lang, onSelect, focus, point, onPoint }: Props) {
  const layers = useMemo<readonly MapLayer[]>(() => [{ id: 'assets', features: items.map(asset => ({
    id: asset.id, coordinates: asset.location.coordinates,
    label: `${asset.assetNumber} · ${asset.name} · ${conditionLabel(lang, asset.condition)}`,
    className: `asset-marker asset-marker--${asset.condition}`
  })) }], [items, lang]);
  const selected = useMemo(() => focus ? { id: focus.id } : null, [focus]);
  const basemaps = useMemo(() => defaultBasemaps.map(value => ({ ...value, label: text(lang, value.id as 'clean' | 'streets' | 'satellite') })), [lang]);
  const labels: MapLabels = {
    location: text(lang, 'location'), mapTools: text(lang, 'mapTools'),
    zoomIn: text(lang, 'zoomIn'), zoomOut: text(lang, 'zoomOut'),
    fullExtent: text(lang, 'fullExtent'), zoomSelected: text(lang, 'zoomSelected'),
    basemap: text(lang, 'basemap'), legend: text(lang, 'legend'), mapCenter: text(lang, 'mapCenter'),
    fullscreen: text(lang, 'fullscreen'), exitFullscreen: text(lang, 'exitFullscreen'), close: text(lang, 'close'),
    selectedPoint: text(lang, 'selectedPoint'), zoomLevel: text(lang, 'zoomLevel'), mappedFeatures: text(lang, 'mappedAssets'),
    fullscreenUnavailable: text(lang, 'fullscreenUnavailable'), mapUnavailable: text(lang, 'mapUnavailable'), mapRetry: text(lang, 'mapRetry')
  };
  const legend = [
    ...(['good', 'maintenance', 'out_of_service'] as const).map(value => ({ label: conditionLabel(lang, value), className: `condition ${value}` })),
    ...(focus ? [{ label: text(lang, 'zoomSelected'), className: 'condition selected-asset-key' }] : [])
  ];
  return <MapView layers={layers} labels={labels} direction={lang === 'ar' ? 'rtl' : 'ltr'} initialView={assetView} basemaps={basemaps} legend={legend} focus={selected} point={point} onMapClick={onPoint} onFeatureClick={id => { if (typeof id === 'number') onSelect(id); }} />;
}
