/** WGS84 [longitude, latitude]; independent of any business API model. */
export type MapCoordinates = readonly [number, number];
export type MapFeatureId = string | number;
export interface MapPoint { type: 'Point'; coordinates: [number, number] }
export interface MapFeature {
  /** Unique across all visible layers in this map instance. */
  id: MapFeatureId;
  coordinates: MapCoordinates;
  /** Plain text, never interpreted as HTML. */
  label: string;
  className?: string;
}
export interface MapLayer { id: string; features: readonly MapFeature[]; visible?: boolean }
export interface MapFocus { id: MapFeatureId }
export interface MapLegendItem { label: string; className?: string }
export interface MapBasemap {
  id: string;
  label: string;
  url: string;
  /** Trusted provider attribution HTML, supplied by the application developer. */
  attribution: string;
  opacity?: number;
  maxZoom?: number;
  icon?: 'clean' | 'streets' | 'satellite';
}
export interface MapViewState { center: MapCoordinates; zoom: number }
export interface MapLabels {
  location: string; mapTools: string; zoomIn: string; zoomOut: string;
  fullExtent: string; zoomSelected: string; basemap: string; legend: string;
  mapCenter: string; fullscreen: string; exitFullscreen: string; close: string;
  selectedPoint: string; zoomLevel: string; mappedFeatures: string;
  fullscreenUnavailable: string; mapUnavailable: string; mapRetry: string;
}
export interface MapViewProps {
  layers: readonly MapLayer[];
  labels?: Partial<MapLabels>;
  direction?: 'rtl' | 'ltr';
  initialView?: MapViewState;
  basemaps?: readonly MapBasemap[];
  initialBasemapId?: string;
  legend?: readonly MapLegendItem[];
  focus?: MapFocus | null;
  point?: MapPoint;
  onFeatureClick?: (id: MapFeatureId) => void;
  onMapClick?: (point: MapPoint) => void;
}
