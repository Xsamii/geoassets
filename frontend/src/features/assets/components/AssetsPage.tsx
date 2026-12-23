import type { Dispatch, SetStateAction } from 'react';
import { Link } from 'react-router-dom';
import type { Translate } from '../../../shared/i18n/types';
import { conditionLabel, dateLabel } from '../../../shared/i18n';
import type { Asset, AssetSummary, Category, Lang, SearchResult, User } from '../../../shared/types/domain';
import AssetMap from './AssetMap';
import AssetStats from './AssetStats';
import { Button, DataTable, EmptyState, Loading, TextInput, type DataTableColumn } from '../../../shared/ui';

type Props = { t: Translate; lang: Lang; user: User; listView: boolean; categories: Category[]; unknown: boolean; onRegister: () => void; query: string; setQuery: Dispatch<SetStateAction<string>>; search: (q: string) => Promise<void>; searchBusy: boolean; assetQuery: { data?: SearchResult; isError: boolean }; searching: boolean; searchFailed: boolean; appliedQuery: string; items: AssetSummary[]; selectAsset: (id: number) => Promise<void>; focusedAsset: AssetSummary | null; focusAsset: (asset: AssetSummary) => void; closePreview: () => void; previewQuery: { data?: Asset; isPending: boolean; isError: boolean; refetch: () => Promise<unknown> } };
export default function AssetsPage({ t, lang, user, listView, categories, unknown, onRegister, query, setQuery, search, searchBusy, assetQuery, searching, searchFailed, appliedQuery, items, selectAsset, focusedAsset, focusAsset, closePreview, previewQuery }: Props) {
  const columns: DataTableColumn<AssetSummary>[] = [
    { key: 'name', header: t('name'), render: item => <><strong>{item.name}</strong><span className="table-asset-number">{item.assetNumber}</span></> },
    { key: 'category', header: t('category'), render: item => categories.find(category => category.id === item.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || item.categoryId },
    { key: 'condition', header: t('condition'), render: item => <span className={`condition ${item.condition}`}>{conditionLabel(lang, item.condition)}</span> },
    { key: 'registered', header: t('registered'), render: item => dateLabel(lang, item.registeredAt) },
    { key: 'details', header: t('details'), render: item => <Button aria-label={`${t('details')}: ${item.name}`} onClick={() => void selectAsset(item.id)}>{t('viewDetails')}</Button> },
  ];
  return <>
          <div className="page-heading"><div><h1>{t(listView ? 'assets' : 'mapDashboard')}</h1>{!listView && <p className="page-subtitle">{t('mapDashboardHelp')}</p>}</div>{user.role === 'administrator' && <button className="primary" disabled={!categories.length || unknown} onClick={onRegister}>{t('register')}</button>}</div>
          <form className="searchbar panel" onSubmit={event => { event.preventDefault(); void search(query); }}><label className="search-label">{t('search')}<TextInput type="search" value={query} onChange={event => setQuery(event.target.value)} /></label><Button type="submit" className="primary" disabled={searchBusy}>{t('apply')}</Button><Button disabled={searchBusy} onClick={() => void search(appliedQuery)}>{t('refresh')}</Button></form>
          {assetQuery.data && (searching || searchFailed || assetQuery.isError) && <Loading className="warning">{t('previousResults')}{appliedQuery ? `: ${appliedQuery}` : ''}</Loading>}
          {listView ? <section className="panel asset-table-panel" aria-label={t('assets')} aria-busy={searchBusy}>
            <div className="results-heading"><h2>{t('results')}</h2><span className="count">{items.length}</span></div>
            {searchBusy && <Loading>{t('loading')}</Loading>}
            {!items.length && !searchBusy ? <EmptyState className="empty">{t('noResults')}</EmptyState> : <DataTable columns={columns} rows={items} getRowKey={item => item.id} />}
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
                  <div className="preview-heading"><span className="asset-number">{focusedAsset.assetNumber}</span><button type="button" className="preview-close" aria-label={t('closePreview')} onClick={closePreview}>×</button></div>
                  <h3>{focusedAsset.name}</h3><span className={`condition ${focusedAsset.condition}`}>{conditionLabel(lang, focusedAsset.condition)}</span>
                  <p className="preview-category">{categories.find(category => category.id === focusedAsset.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || focusedAsset.categoryId}</p>
                  {previewQuery.isPending ? <Loading className="muted">{t('loading')}</Loading> : previewQuery.isError ? <button type="button" onClick={() => void previewQuery.refetch()}>{t('retry')}</button> : <p className="preview-notes">{previewQuery.data?.notes || t('noNotes')}</p>}
                  <button type="button" className="primary" onClick={() => void selectAsset(focusedAsset.id)}>{t('viewAssetDetails')}</button>
                </article> : <div className="selection-hint"><strong>{t('previewHintTitle')}</strong><p>{t('previewHint')}</p></div>}
              </section>
              {searchBusy && <Loading>{t('loading')}</Loading>}
              {!items.length && !searchBusy && <EmptyState className="empty">{t('noResults')}</EmptyState>}
              <ul className="asset-list">{items.map(item => <li key={item.id}><div className="asset-list-row">
                <button type="button" className="asset-select" aria-pressed={focusedAsset?.id === item.id} onClick={() => focusAsset(item)}>
                  <span className="asset-name">{item.name}</span><span className="asset-number">{item.assetNumber}</span><span className={`condition ${item.condition}`}>{conditionLabel(lang, item.condition)}</span>
                </button>
                <button type="button" className="asset-details" aria-label={`${t('details')}: ${item.name}`} onClick={() => void selectAsset(item.id)}>{t('viewDetails')}</button>
              </div></li>)}</ul>
            </section>
          </div>
          </>}
  </>;
}
