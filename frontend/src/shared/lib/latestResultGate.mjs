export function latestResultGate() {
  let generation = 0;
  return {
    begin: () => ++generation,
    isCurrent: (candidate) => candidate === generation,
    invalidate: () => { generation += 1; }
  };
}

