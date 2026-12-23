import type { MapBasemap } from './types';
const definitions = {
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


export const defaultBasemaps: readonly MapBasemap[] = Object.entries(definitions).map(([id, value]) => ({ id, label: id === 'clean' ? 'Clean map' : id === 'streets' ? 'Streets' : 'Satellite', icon: id as 'clean' | 'streets' | 'satellite', opacity: id === 'clean' ? .45 : 1, ...value }));
