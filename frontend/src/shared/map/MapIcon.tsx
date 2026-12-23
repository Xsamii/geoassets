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
export type MapIconName = keyof typeof icons;
export function MapIcon({ name }: { name: MapIconName }) {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{icons[name]}</svg>;
}

