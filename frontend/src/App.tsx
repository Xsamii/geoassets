import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { createApi, ApiError, operation, latestResultGate, validateResult } from './core.mjs';
import type { Operation } from './core.mjs';
import AssetMap from './Map';
import AssetStats from './AssetStats';
import AppFrame from './AppFrame';
import { conditionLabel, dateLabel, text } from './i18n';
import type { Asset, AssetSummary, AssetWrite, Category, Condition, Lang, Nearby, OperationResult, Point, SearchResult, User } from './types';

const api = createApi();
const emptyDraft = (): AssetWrite => ({ name: '', categoryId: 0, condition: 'good', notes: '', location: { type: 'Point', coordinates: [39.8262, 21.4225] }, photoAction: 'keep' });

export default function App() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const [lang, setLang] = useState<Lang>(() => { try { return localStorage.getItem('geoassets.language') === 'en' ? 'en' : 'ar'; } catch { return 'ar'; } });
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
  const [categoryForm, setCategoryForm] = useState<{id?: number; version?: number; nameAr: string; nameEn: string} | null>(null);
  const detailGate = useRef(latestResultGate());
  const searchGate = useRef(latestResultGate());
  const prospectiveSearch = useRef<readonly unknown[] | null>(null);
  const formRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const sessionQuery = useQuery<User | null>({
    queryKey: ['session'],
    queryFn: async ({ signal }) => {
      try { return await api.get<User>('/auth/session', signal); }
      catch (caught) { if (caught instanceof ApiError && caught.status === 401) return null; throw caught; }
    }
  });
  const user = sessionQuery.data ?? null;
  const starting = sessionQuery.isPending;
  const ready = sessionQuery.isSuccess;
  const categoryQuery = useQuery<Category[]>({ queryKey: ['categories', user?.id], enabled: Boolean(user), queryFn: ({ signal }) => api.get<Category[]>('/categories', signal) });
  const assetQuery = useQuery({
    queryKey: ['asset-search', user?.id, appliedQuery], enabled: Boolean(user), staleTime: 30_000,
    queryFn: async ({ signal }) => validateResult(await api.read('/asset-queries', appliedQuery ? { q: appliedQuery } : {}, signal))
  });
  const previewQuery = useQuery<Asset>({ queryKey: ['asset-detail', user?.id, focusedAsset?.id], enabled: Boolean(user && focusedAsset && !listView), queryFn: ({ signal }) => api.get<Asset>(`/assets/${focusedAsset!.id}`, signal), staleTime: 0 });
  const categories = user ? categoryQuery.data ?? [] : [];
  const items = user ? assetQuery.data?.items ?? [] : [];
  const searchBusy = searching || assetQuery.isFetching;
  const writeMutation = useMutation({ mutationFn: (op: Operation) => api.mutate(op), retry: false });
  const loginMutation = useMutation({ mutationFn: ({ username, password }: { username: string; password: string }) => api.login(username, password), retry: false });

  useEffect(() => {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('geoassets.language', lang); } catch { /* Preference persistence is optional. */ }
  }, [lang]);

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
    const nextKey = ['asset-search', user.id, q] as const;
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
    try { const result = await queryClient.fetchQuery({ queryKey: ['asset-detail', user?.id, id], queryFn: ({ signal }) => api.get<Asset>(`/assets/${id}`, signal), staleTime: 0 }); if (detailGate.current.isCurrent(version)) setSelected(result); }
    catch (caught) { if (detailGate.current.isCurrent(version)) setError(describe(caught)); }
  };

  const modalOpen = creating || Boolean(categoryForm) || Boolean(selected);
  useEffect(() => {
    if (!modalOpen) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const first = formRef.current?.querySelector<HTMLElement>('button, input, select, textarea'); first?.focus();
    return () => previousFocus.current?.focus();
  }, [modalOpen]);
  const closeModal = () => {
    if (busy || unknown) return;
    setCreating(false); setCategoryForm(null); setSelected(null); setNearby(null); setPending(null);
  };
  const modalKeys = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') { closeModal(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...(formRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]') || [])];
    const first = focusable[0]; const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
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
      {starting ? <p role="status">{t('loading')}</p> : !ready ? <section className="panel login"><h1>{t('bootstrap')}</h1><button onClick={() => void load()}>{t('retry')}</button></section> : !user ? <section className="panel login"><h2>{t('signIn')}</h2><p className="muted">{t('authorizedUsers')}</p><form onSubmit={async event => {
        event.preventDefault(); const data = new FormData(event.currentTarget); setBusy(true); setError('');
        try { const loggedIn = await loginMutation.mutateAsync({ username: String(data.get('username')), password: String(data.get('password')) }); queryClient.setQueryData(['session'], loggedIn); (event.target as HTMLFormElement).reset(); navigate('/assets', { replace: true }); }
        catch (caught) { setError(describe(caught)); } finally { setBusy(false); }
      }}><label>{t('username')}<input name="username" autoComplete="username" maxLength={30} required dir="ltr" disabled={busy} /></label><label>{t('password')}<input type="password" name="password" autoComplete="current-password"  required disabled={busy} /></label><button className="primary" disabled={busy}>{busy ? t('loading') : t('signIn')}</button></form></section> : <>
        {view === 'assets' ? <>
          <div className="page-heading"><div><h1>{t(listView ? 'assets' : 'mapDashboard')}</h1>{!listView && <p className="page-subtitle">{t('mapDashboardHelp')}</p>}</div>{user.role === 'administrator' && <button className="primary" disabled={!categories.length || unknown} onClick={() => { setDraft(emptyDraft()); setLocationChosen(false); setCoordinateText({ lon: '39.8262', lat: '21.4225' }); setError(''); setNotice(''); setCreating(true); }}>{t('register')}</button>}</div>
          <form className="searchbar panel" onSubmit={event => { event.preventDefault(); void search(query); }}><label className="search-label">{t('search')}<input type="search" value={query}  onChange={event => setQuery(event.target.value)} /></label><button className="primary" disabled={searchBusy}>{t('apply')}</button><button type="button" disabled={searchBusy} onClick={() => void search(appliedQuery)}>{t('refresh')}</button></form>
          {assetQuery.data && (searching || searchFailed || assetQuery.isError) && <p className="warning" role="status">{t('previousResults')}{appliedQuery ? `: ${appliedQuery}` : ''}</p>}
          {listView ? <section className="panel asset-table-panel" aria-label={t('assets')} aria-busy={searchBusy}>
            <div className="results-heading"><h2>{t('results')}</h2><span className="count">{items.length}</span></div>
            {searchBusy && <p role="status">{t('loading')}</p>}
            {!items.length && !searchBusy ? <p className="empty">{t('noResults')}</p> : <div className="table-wrap"><table><thead><tr><th>{t('name')}</th><th>{t('category')}</th><th>{t('condition')}</th><th>{t('registered')}</th><th>{t('details')}</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><strong>{item.name}</strong><span className="table-asset-number">{item.assetNumber}</span></td><td>{categories.find(category => category.id === item.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || item.categoryId}</td><td><span className={`condition ${item.condition}`}>{conditionLabel(lang, item.condition)}</span></td><td>{dateLabel(lang, item.registeredAt)}</td><td><button type="button" aria-label={`${t('details')}: ${item.name}`} onClick={() => void selectAsset(item.id)}>{t('viewDetails')}</button></td></tr>)}</tbody></table></div>}
          </section> : <>
          <AssetStats items={items} lang={lang} available={Boolean(assetQuery.data)} pending={searchBusy} />
          <div className="map-section-heading"><div><h2>{t('exploreMap')}</h2><p className="muted">{t('exploreMapHelp')}</p></div><Link to="/assets/list">{t('openAssetList')}</Link></div>
          <div className="workspace map-workspace">
            <div className="map-column">
              <AssetMap items={items} lang={lang} onSelect={id => { const asset = items.find(item => item.id === id); if (asset) focusAsset(asset); }} focus={focusedAsset} />
            </div>
            <section className="panel results" aria-busy={searchBusy}>
              <div className="results-heading"><h2>{t('results')}</h2><span className="count">{items.length}</span></div>
              <section className="asset-preview" aria-label={t('assetPreview')}>
                {focusedAsset ? <article className="selected-asset">
                  <div className="preview-heading"><span className="asset-number">{focusedAsset.assetNumber}</span><button type="button" className="preview-close" aria-label={t('closePreview')} onClick={() => { detailGate.current.invalidate(); setFocusedAsset(null); }}>×</button></div>
                  <h3>{focusedAsset.name}</h3><span className={`condition ${focusedAsset.condition}`}>{conditionLabel(lang, focusedAsset.condition)}</span>
                  <p className="preview-category">{categories.find(category => category.id === focusedAsset.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || focusedAsset.categoryId}</p>
                  {previewQuery.isPending ? <p className="muted" role="status">{t('loading')}</p> : previewQuery.isError ? <button type="button" onClick={() => void previewQuery.refetch()}>{t('retry')}</button> : <p className="preview-notes">{previewQuery.data?.notes || t('noNotes')}</p>}
                  <button type="button" className="primary" onClick={() => void selectAsset(focusedAsset.id)}>{t('viewAssetDetails')}</button>
                </article> : <div className="selection-hint"><strong>{t('previewHintTitle')}</strong><p>{t('previewHint')}</p></div>}
              </section>
              {searchBusy && <p role="status">{t('loading')}</p>}
              {!items.length && !searchBusy && <p className="empty">{t('noResults')}</p>}
              <ul className="asset-list">{items.map(item => <li key={item.id}><div className="asset-list-row">
                <button type="button" className="asset-select" aria-pressed={focusedAsset?.id === item.id} onClick={() => focusAsset(item)}>
                  <span className="asset-name">{item.name}</span><span className="asset-number">{item.assetNumber}</span><span className={`condition ${item.condition}`}>{conditionLabel(lang, item.condition)}</span>
                </button>
                <button type="button" className="asset-details" aria-label={`${t('details')}: ${item.name}`} onClick={() => void selectAsset(item.id)}>{t('viewDetails')}</button>
              </div></li>)}</ul>
            </section>
          </div>
          </>}
        </> : <section className="panel"><div className="page-heading"><h1>{t('categories')}</h1>{user.role === 'administrator' && <button className="primary" disabled={unknown} onClick={() => { setError(''); setCategoryForm({ nameAr: '', nameEn: '' }); }}>{t('newCategory')}</button>}</div><ul className="category-list">{categories.map(category => <li key={category.id}><div><strong>{lang === 'ar' ? category.nameAr : category.nameEn}</strong><span>{lang === 'ar' ? category.nameEn : category.nameAr}</span></div>{user.role === 'administrator' && <button disabled={unknown} onClick={() => { setError(''); setCategoryForm(category); }}>{t('edit')}</button>}</li>)}</ul>{!categories.length && <p>{t('noCategories')}</p>}</section>}
      </>}
    </AppFrame>
    {modalOpen && <div className="modal-backdrop"><section className={`panel modal ${creating ? 'wide' : ''}`} ref={formRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" onKeyDown={modalKeys}>
      <div className="page-heading"><h2 id="modal-title">{creating ? t('register') : categoryForm ? categoryForm.id ? t('edit') : t('newCategory') : t('details')}</h2><button type="button" aria-label={t('close')} disabled={busy || unknown} onClick={closeModal}>×</button></div>
      {error && <div className="alert error" role="alert">{error}</div>}{uncertain}
      {creating && <form onSubmit={event => void register(event)}><fieldset disabled={busy || unknown || Boolean(nearby)}><div className="form-grid"><label>{t('name')}<input value={draft.name}  required onChange={event => setDraft({ ...draft, name: event.target.value })} /></label><label>{t('category')}<select value={draft.categoryId || ''} required onChange={event => { setDraft({ ...draft, categoryId: Number(event.target.value), nearbyConfirmation: null }); setNearby(null); }}><option value="" disabled>—</option>{categories.map(category => <option key={category.id} value={category.id}>{lang === 'ar' ? category.nameAr : category.nameEn}</option>)}</select></label><label>{t('condition')}<select value={draft.condition} onChange={event => setDraft({ ...draft, condition: event.target.value as Condition })}>{(['good', 'maintenance', 'out_of_service'] as const).map(value => <option key={value} value={value}>{conditionLabel(lang, value)}</option>)}</select></label><label>{t('notes')}<textarea value={draft.notes}  onChange={event => setDraft({ ...draft, notes: event.target.value })} /></label></div><h3>{t('location')}</h3><p className="muted">{t('locationHelp')}</p><div className="form-grid"><label>{t('longitude')}<input inputMode="decimal" dir="ltr" required value={coordinateText.lon} onChange={event => { setCoordinateText({ ...coordinateText, lon: event.target.value }); setLocationChosen(true); setNearby(null); }} /></label><label>{t('latitude')}<input inputMode="decimal" dir="ltr" required value={coordinateText.lat} onChange={event => { setCoordinateText({ ...coordinateText, lat: event.target.value }); setLocationChosen(true); setNearby(null); }} /></label></div><button type="button" onClick={() => {
        if (!navigator.geolocation) { setError(t('geoError')); return; }
        navigator.geolocation.getCurrentPosition(value => choosePoint({ type: 'Point', coordinates: [value.coords.longitude, value.coords.latitude] }), () => setError(t('geoError')), { timeout: 10000, enableHighAccuracy: true });
      }}>{t('useLocation')}</button><AssetMap items={items} lang={lang} onSelect={id => void selectAsset(id)} point={validPoint() || undefined} onPoint={choosePoint} /><p className="muted">{t('photoDeferred')}</p></fieldset>
        {nearby && <aside className="warning" role="alert"><h3>{t('nearby')}</h3><p>{t('nearbyHelp')}</p><ul>{nearby.candidates.map(candidate => <li key={candidate.id}>{candidate.assetNumber} · {candidate.name} · {candidate.distanceMeters.toFixed(2)} {t('distance')}</li>)}</ul><div className="actions"><button type="button" disabled={busy} onClick={() => { setNearby(null); setError(''); }}>{t('returnForm')}</button><button type="button" className="primary" disabled={busy || !nearby.confirmationToken} onClick={() => void submitOperation(operation('/assets', { ...draft, location: validPoint()!, nearbyConfirmation: nearby.confirmationToken }), 'asset')}>{t('continueSave')}</button></div></aside>}
        <div className="actions form-actions"><button type="button" disabled={busy || unknown} onClick={closeModal}>{t('cancel')}</button>{!nearby && <button className="primary" disabled={busy || unknown}>{busy ? t('validating') : t('save')}</button>}</div></form>}
      {categoryForm && <form onSubmit={event => { event.preventDefault(); void submitOperation(operation(categoryForm.id ? `/categories/${categoryForm.id}` : '/categories', { nameAr: categoryForm.nameAr.trim(), nameEn: categoryForm.nameEn.trim() }, { method: categoryForm.id ? 'PUT' : 'POST', version: categoryForm.version }), 'category'); }}><fieldset disabled={busy || unknown}><label>{t('nameAr')}<input dir="rtl" value={categoryForm.nameAr} required  onChange={event => setCategoryForm({ ...categoryForm, nameAr: event.target.value })} /></label><label>{t('nameEn')}<input dir="ltr" value={categoryForm.nameEn} required  onChange={event => setCategoryForm({ ...categoryForm, nameEn: event.target.value })} /></label></fieldset>{categoryForm.id && <button type="button" disabled={busy || unknown} onClick={async () => { try { setCategoryForm(await api.get<Category>(`/categories/${categoryForm.id}`)); setError(''); } catch (caught) { setError(describe(caught)); } }}>{t('reloadCategory')}</button>}<div className="actions form-actions"><button type="button" disabled={busy || unknown} onClick={closeModal}>{t('cancel')}</button><button className="primary" disabled={busy || unknown}>{t('saveCategory')}</button></div></form>}
      {selected && !creating && !categoryForm && <dl className="details"><dt>{t('number')}</dt><dd>{selected.assetNumber}</dd><dt>{t('name')}</dt><dd>{selected.name}</dd><dt>{t('category')}</dt><dd>{categories.find(category => category.id === selected.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || selected.categoryId}</dd><dt>{t('condition')}</dt><dd>{conditionLabel(lang, selected.condition)}</dd><dt>{t('registered')}</dt><dd>{dateLabel(lang, selected.registeredAt)}</dd><dt>{t('location')}</dt><dd dir="ltr">{selected.location.coordinates.join(', ')}</dd><dt>{t('notes')}</dt><dd>{selected.notes || '—'}</dd></dl>}
    </section></div>}
  </>;
}
