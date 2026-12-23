export type Lang = 'ar' | 'en';
export type Condition = 'good' | 'maintenance' | 'out_of_service';
export interface Point { type: 'Point'; coordinates: [number, number] }
export interface User { id: string; username: string; fullName: string; role: 'administrator' | 'viewer'; isActive: boolean; version: number }
export interface Category { id: number; nameAr: string; nameEn: string; version: number }
export interface AssetSummary { id: number; assetNumber: string; name: string; categoryId: number; condition: Condition; location: Point; registeredAt: string; version: number }
export interface Asset extends AssetSummary { notes: string; hasPhoto: boolean }
export interface AssetWrite { name: string; categoryId: number; condition: Condition; location: Point; notes: string; photoAction: 'keep'; nearbyConfirmation?: string | null }
export interface SearchResult { queryId: string; asOf: string; totalMatches: number; filter: {q?: string}; items: AssetSummary[] }
export interface Nearby { candidates: Array<{id: number; name: string; assetNumber: string; condition: Condition; distanceMeters: number; version: number}>; confirmationToken: string | null; expiresAt: string | null }
export interface Problem { code: string; title?: string; detail?: string; status?: number; operationStatus: 'not_applied' | 'unknown'; nearby?: Nearby; latestVersion?: number; fieldErrors?: Record<string, string[]>; traceId?: string }
export interface OperationResult { key: string; status: 'committed' | 'rejected_no_write' | 'unknown'; resourceType: string | null; resourceId: string | null; resultVersion: number | null; httpStatus: number | null; code: string | null }
