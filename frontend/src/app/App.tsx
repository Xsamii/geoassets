import { Modal } from '../shared/ui';
import { LoginPanel, useSessionQuery } from '../features/auth';
import { CategoriesPage, CategoryForm, useCategoriesQuery, type CategoryDraft } from '../features/categories';
import { AssetsPage, AssetDetails, AssetRegistrationForm, useAssetQueries, validateResult, assetKeys } from '../features/assets';
import { useLanguage } from '../shared/i18n/useLanguage';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError, operation } from '../shared/api/client.mjs';
import { api } from '../shared/api';
import { latestResultGate } from '../shared/lib/latestResultGate.mjs';
import type { Operation } from '../shared/api/client.mjs';
import AppFrame from './layout/AppFrame';
import { text } from '../shared/i18n';
import type { Asset, AssetSummary, AssetWrite, Category, Nearby, OperationResult, Point, SearchResult } from '../shared/types/domain';

const emptyDraft = (): AssetWrite => ({ name: '', categoryId: 0, condition: 'good', notes: '', location: { type: 'Point', coordinates: [39.8262, 21.4225] }, photoAction: 'keep' });

export default function App() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [lang, setLang] = useLanguage();
  const t = (key: Parameters<typeof text>[1]) => text(lang, key);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [focusedAsset, setFocusedAsset] = useState<AssetSummary | null>(null);
  const view = location.pathname === '/categories' ? 'categories' : 'assets';
  const listView = location.pathname === '/assets/list';
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<AssetWrite>(emptyDraft);
  const [coordinateText, setCoordinateText] = useState({ lon: '39.8262', lat: '21.4225' });
  const [locationChosen, setLocationChosen] = useState(false);
  const [nearby, setNearby] = useState<Nearby | null>(null);
  const [pending, setPending] = useState<Operation | null>(null);
  const [pendingType, setPendingType] = useState<'asset' | 'category' | 'logout' | null>(null);
  const [unknown, setUnknown] = useState(false);
  const [categoryForm, setCategoryForm] = useState<CategoryDraft | null>(null);
  const detailGate = useRef(latestResultGate());
  const searchGate = useRef(latestResultGate());
  const prospectiveSearch = useRef<readonly unknown[] | null>(null);

  const sessionQuery = useSessionQuery();
  const user = sessionQuery.data ?? null;
  const starting = sessionQuery.isPending;
  const ready = sessionQuery.isSuccess;
  const categoryQuery = useCategoriesQuery(user?.id);
  const { assetQuery, previewQuery } = useAssetQueries(user?.id, appliedQuery, focusedAsset?.id, listView);
  const categories = user ? categoryQuery.data ?? [] : [];
  const items = user ? assetQuery.data?.items ?? [] : [];
  const searchBusy = searching || assetQuery.isFetching;
  const writeMutation = useMutation({ mutationFn: (op: Operation) => api.mutate(op), retry: false });
  const loginMutation = useMutation({ mutationFn: ({ username, password }: { username: string; password: string }) => api.login(username, password), retry: false });

  const clearProtected = useCallback(() => {
    detailGate.current.invalidate(); searchGate.current.invalidate(); prospectiveSearch.current = null; setSearching(false); setSearchFailed(false); api.reset(); void queryClient.cancelQueries();
    queryClient.setQueryData(['session'], null);
    queryClient.removeQueries({ predicate: query => query.queryKey[0] !== 'session' });
    setSelected(null); setFocusedAsset(null); setCreating(false); setCategoryForm(null); setNearby(null); setPending(null); setPendingType(null); setUnknown(false); setDraft(emptyDraft());
  }, [queryClient]);

  const describe = (caught: unknown): string => {
    if (caught instanceof ApiError) {
      if (caught.status === 401) { clearProtected(); return t('sessionExpired'); }
      if (caught.status === 403) return t('access');
      if (caught.problem.code === 'STALE_VERSION') return t('stale');
      const messages: Record<string,string> = {
        OUTSIDE_SAUDI_BOUNDARY: lang === 'ar' ? 'الموقع خارج حدود السعودية.' : 'Location is outside Saudi Arabia.',
        BOUNDARY_UNAVAILABLE: lang === 'ar' ? 'تعذر التحقق من حدود السعودية. لم يتم الحفظ.' : 'Saudi boundary check unavailable. The asset was not saved.',
        PROXIMITY_UNAVAILABLE: lang === 'ar' ? 'تعذر فحص التقارب. أعد المحاولة قبل الحفظ.' : 'Proximity check unavailable. Retry before saving.',
        INVALID_CREDENTIALS: lang === 'ar' ? 'اسم المستخدم أو كلمة المرور غير صحيحة.' : 'Invalid username or password.',
        CATEGORY_NAME_EXISTS: lang === 'ar' ? 'اسم التصنيف مستخدم بالفعل.' : 'Category name already exists.',
        CATEGORY_UNAVAILABLE: lang === 'ar' ? 'التصنيف غير متاح. حدّث التصنيفات.' : 'Category unavailable. Refresh categories.',
        INVALID_INPUT: lang === 'ar' ? 'راجع البيانات المدخلة.' : 'Check the entered values.',
        RATE_LIMITED: lang === 'ar' ? 'طلبات كثيرة. انتظر قليلًا ثم أعد المحاولة.' : 'Too many requests. Wait and retry.'
      };
      const detail = messages[caught.problem.code] || t('connection');
      return caught.problem.traceId ? `${detail} (${t('trace')}: ${caught.problem.traceId})` : detail;
    }
    return t('connection');
  };

  useEffect(() => {
    const failure = sessionQuery.error || categoryQuery.error || assetQuery.error || previewQuery.error;
    if (failure) setError(describe(failure));
  }, [sessionQuery.error, categoryQuery.error, assetQuery.error, previewQuery.error, lang]);
  useEffect(() => {
    if (!ready) return;
    if (!user) { clearProtected(); if (location.pathname !== '/login') navigate('/login', { replace: true }); }
    else if (user && location.pathname === '/login') navigate('/assets', { replace: true });
  }, [ready, user, location.pathname, navigate, clearProtected]);

  const load = async () => { setError(''); await sessionQuery.refetch(); };
  const refreshCategories = async () => { await categoryQuery.refetch({ throwOnError: true }); };
  const search = async (q: string) => {
    if (!user) return;
    const generation = searchGate.current.begin();
    if (prospectiveSearch.current) await queryClient.cancelQueries({ queryKey: prospectiveSearch.current, exact: true });
    if (!searchGate.current.isCurrent(generation)) return;
    const nextKey = assetKeys.search(user.id, q);
    prospectiveSearch.current = nextKey;
    setError(''); setSelected(null); setSearching(true); setSearchFailed(false);
    try {
      await queryClient.fetchQuery<SearchResult>({
        queryKey: nextKey, staleTime: 0,
        queryFn: async ({ signal }) => validateResult(await api.read('/asset-queries', q ? { q } : {}, signal))
      });
      // Admit the prospective query only after the entire response validates.
      // The observer reads this same fresh cache entry; no result array is copied.
      if (searchGate.current.isCurrent(generation)) { setAppliedQuery(q); setSearchFailed(false); setFocusedAsset(null); }
    } catch (caught) {
      if (searchGate.current.isCurrent(generation)) { setSearchFailed(true); setError(describe(caught)); }
    } finally {
      if (searchGate.current.isCurrent(generation)) { prospectiveSearch.current = null; setSearching(false); }
    }
  };

  const focusAsset = (asset: AssetSummary) => {
    detailGate.current.invalidate();
    setSelected(null);
    setFocusedAsset({ ...asset });
  };

  const selectAsset = async (id: number) => {
    const version = detailGate.current.begin(); setError('');
    try { const result = await queryClient.fetchQuery({ queryKey: assetKeys.detail(user?.id, id), queryFn: ({ signal }) => api.get<Asset>(`/assets/${id}`, signal), staleTime: 0 }); if (detailGate.current.isCurrent(version)) setSelected(result); }
    catch (caught) { if (detailGate.current.isCurrent(version)) setError(describe(caught)); }
  };

  const modalOpen = creating || Boolean(categoryForm) || Boolean(selected);
  const closeModal = () => {
    if (busy || unknown) return;
    setCreating(false); setCategoryForm(null); setSelected(null); setNearby(null); setPending(null);
  };
  const finishSave = async (kind: typeof pendingType) => {
    setUnknown(false); setPending(null); setPendingType(null); setNearby(null); setCreating(false); setCategoryForm(null); setNotice(t('saved'));
    if (kind === 'logout') { clearProtected(); return; }
    try { await refreshCategories(); await search(appliedQuery); }
    catch (caught) { setError(describe(caught)); } // The write is already confirmed; a refresh failure cannot make it uncertain.
  };
  const submitOperation = async (op: Operation, kind: 'asset' | 'category' | 'logout') => {
    setBusy(true); setError(''); setPending(op); setPendingType(kind);
    try { await writeMutation.mutateAsync(op); await finishSave(kind); }
    catch (caught) {
      if (caught instanceof ApiError && caught.problem.operationStatus === 'unknown' && caught.status !== 401) { setUnknown(true); setError(t('unknown')); }
      else if (caught instanceof ApiError && caught.problem.nearby && kind === 'asset') {
        setUnknown(false); setPending(null); setNearby(caught.problem.nearby); setError('');
      } else { setUnknown(false); setPending(null); setError(describe(caught)); }
    } finally { setBusy(false); }
  };
  const checkOutcome = async () => {
    if (!pending) return; setBusy(true); setError('');
    try {
      const result = await api.get<OperationResult>(`/operations/${pending.key}`);
      if (result.status === 'committed') await finishSave(pendingType);
      else if (result.status === 'rejected_no_write') { setUnknown(false); setPending(null); setError(t('rejected')); }
      else setError(t('unknownStill'));
    } catch (caught) { setError(describe(caught)); } finally { setBusy(false); }
  };

  const choosePoint = (point: Point) => {
    if (unknown || busy) return;
    setDraft(value => ({ ...value, location: point, nearbyConfirmation: null }));
    setCoordinateText({ lon: String(point.coordinates[0]), lat: String(point.coordinates[1]) }); setLocationChosen(true); setNearby(null);
  };
  const validPoint = () => {
    const lon = Number(coordinateText.lon), lat = Number(coordinateText.lat);
    if (!locationChosen || coordinateText.lon.trim() === '' || coordinateText.lat.trim() === '' || !Number.isFinite(lon) || !Number.isFinite(lat) || lon < -180 || lon > 180 || lat < -90 || lat > 90) return null;
    return { type: 'Point' as const, coordinates: [lon, lat] as [number, number] };
  };
  const register = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    const point = validPoint(); if (!point) { setError(t('validPoint')); return; }
    const payload = { ...draft, name: draft.name.trim(), location: point, nearbyConfirmation: null };
    setDraft(payload);
    // The authoritative save rechecks boundary/proximity and returns a confirmation
    // bound to the complete normalized payload; a point-only preview cannot authorize it.
    await submitOperation(operation('/assets', payload), 'asset');
  };

  const uncertain = unknown && pending && <aside className="warning" role="status"><p>{t('unknown')}</p><div className="actions"><button type="button" disabled={busy} onClick={() => void checkOutcome()}>{t('verify')}</button><button type="button" disabled={busy} onClick={() => void submitOperation(pending, pendingType!)}>{t('safeRetry')}</button></div></aside>;

  return <>
    <AppFrame user={user} lang={lang} onLanguage={() => setLang(value => value === 'ar' ? 'en' : 'ar')} onSignOut={() => void submitOperation(operation('/auth/logout'), 'logout')} signOutDisabled={busy || unknown}>

      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}<button type="button" aria-label={t('close')} onClick={() => setNotice('')}>×</button></div>}
      {!modalOpen && uncertain}
      {starting ? <p role="status">{t('loading')}</p> : !ready ? <section className="panel login"><h1>{t('bootstrap')}</h1><button onClick={() => void load()}>{t('retry')}</button></section> : !user ? <LoginPanel t={t} busy={busy} onSubmit={async event => {
        event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setError('');
        try { const loggedIn = await loginMutation.mutateAsync({ username: String(data.get('username')), password: String(data.get('password')) }); queryClient.setQueryData(['session'], loggedIn); (event.target as HTMLFormElement).reset(); navigate('/assets', { replace: true }); }
        catch (caught) { setError(describe(caught)); } finally { setBusy(false); }
      }} /> : <>
        {view === 'assets' ? <>
          <AssetsPage t={t} lang={lang} user={user} listView={listView} categories={categories} unknown={unknown} onRegister={() => { setDraft(emptyDraft()); setLocationChosen(false); setCoordinateText({ lon: '39.8262', lat: '21.4225' }); setError(''); setNotice(''); setCreating(true); }} query={query} setQuery={setQuery} search={search} searchBusy={searchBusy} assetQuery={assetQuery} searching={searching} searchFailed={searchFailed} appliedQuery={appliedQuery} items={items} selectAsset={selectAsset} focusedAsset={focusedAsset} focusAsset={focusAsset} closePreview={() => { detailGate.current.invalidate(); setFocusedAsset(null); }} previewQuery={previewQuery} />
        </> : <CategoriesPage t={t} user={user} lang={lang} unknown={unknown} categories={categories} setError={setError} setCategoryForm={setCategoryForm} />}
      </>}
    </AppFrame>
    {modalOpen && <Modal title={creating ? t('register') : categoryForm ? categoryForm.id ? t('edit') : t('newCategory') : t('details')} closeLabel={t('close')} closeDisabled={busy || unknown} onClose={closeModal} wide={creating}>
      {error && <div className="alert error" role="alert">{error}</div>}{uncertain}
      {creating && <AssetRegistrationForm t={t} lang={lang} register={register} busy={busy} unknown={unknown} nearby={nearby} draft={draft} setDraft={setDraft} categories={categories} setNearby={setNearby} coordinateText={coordinateText} setCoordinateText={setCoordinateText} setLocationChosen={setLocationChosen} setError={setError} choosePoint={choosePoint} items={items} selectAsset={selectAsset} validPoint={validPoint} submitOperation={submitOperation} closeModal={closeModal} />}
      {categoryForm && <CategoryForm t={t} categoryForm={categoryForm} busy={busy} unknown={unknown} setCategoryForm={setCategoryForm} setError={setError} describe={describe} closeModal={closeModal} submitOperation={submitOperation} />}
      {selected && !creating && !categoryForm && <AssetDetails t={t} selected={selected} categories={categories} lang={lang} />}
    </Modal>}
  </>;
}
