import type { MapFeature, MapLayer } from './types';
export function visibleFeatures(layers: readonly MapLayer[]): MapFeature[];
export function coordinateGroups(features: readonly MapFeature[]): MapFeature[][];
