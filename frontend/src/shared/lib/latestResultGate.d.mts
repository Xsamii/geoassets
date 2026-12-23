export function latestResultGate(): { begin(): number; isCurrent(generation: number): boolean; invalidate(): void };
