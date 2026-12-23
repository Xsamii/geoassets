import { conditionLabel, text } from '../../../shared/i18n';
import type { AssetSummary, Condition, Lang } from '../../../shared/types/domain';

const icons = {
  total: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  good: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  maintenance: <><path d="M14 5a5 5 0 0 0-6 6L3 16a3 3 0 0 0 5 5l5-5a5 5 0 0 0 6-6l-4 3-4-4 3-4Z" /></>,
  out_of_service: <><circle cx="12" cy="12" r="9" /><path d="m6 6 12 12" /></>
};

export default function AssetStats({ items, lang, available, pending }: { items: AssetSummary[]; lang: Lang; available: boolean; pending: boolean }) {
  const counts: Record<Condition, number> = { good: 0, maintenance: 0, out_of_service: 0 };
  for (const asset of items) counts[asset.condition] += 1;
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB');
  return <section className="asset-summary" aria-label={text(lang, 'assetSummary')} aria-busy={pending}>
    <p className="summary-caption">{text(lang, 'currentResults')}</p>
    <dl className="stat-grid">{(['total', 'good', 'maintenance', 'out_of_service'] as const).map(kind => <div key={kind} className={`stat-card stat-card--${kind}`}>
      <dt><span>{kind === 'total' ? text(lang, 'totalAssets') : conditionLabel(lang, kind)}</span><span className="stat-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{icons[kind]}</svg></span></dt>
      <dd>{available ? number.format(kind === 'total' ? items.length : counts[kind]) : '\u2014'}</dd>
    </div>)}</dl>
  </section>;
}
