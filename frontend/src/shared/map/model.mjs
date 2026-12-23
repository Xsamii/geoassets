export function visibleFeatures(layers) {
  const ids = new Set();
  return layers.filter(layer => layer.visible !== false).flatMap(layer => layer.features).map(feature => {
    if (ids.has(feature.id)) throw new Error(`Duplicate map feature ID: ${feature.id}`);
    ids.add(feature.id);
    return feature;
  });
}

export function coordinateGroups(features) {
  const groups = new Map();
  for (const feature of features) {
    const key = feature.coordinates.join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(feature);
  }
  return [...groups.values()];
}
