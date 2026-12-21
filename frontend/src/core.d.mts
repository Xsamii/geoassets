import type { AssetSummary, Problem, SearchResult, User } from './types';
export class ApiError extends Error { constructor(problem: Problem, status?: number); problem: Problem; status: number }
export interface Operation { readonly path: string; readonly method: string; readonly key: string; readonly version?: number; readonly payload?: string }
export function operation(path: string, body?: unknown, options?: {method?: string; version?: number; key?: string}): Operation;
export function validateResult(result: unknown): SearchResult;
export function latestResultGate(): { begin(): number; isCurrent(generation: number): boolean; invalidate(): void };
export function coordinateGroups(items: AssetSummary[]): AssetSummary[][];
export interface Api {
  get<T = unknown>(path: string, signal?: AbortSignal): Promise<T>;
  read<T = unknown>(path: string, body: unknown, signal?: AbortSignal): Promise<T>;
  mutate<T = unknown>(op: Operation): Promise<T>;
  login(username: string, password: string): Promise<User>;
  reset(): void;
}
export function createApi(fetcher?: typeof fetch): Api;
