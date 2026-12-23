import type { Translate } from '../../../shared/i18n/types';
import { conditionLabel, dateLabel } from '../../../shared/i18n';
import type { Asset, Category, Lang } from '../../../shared/types/domain';

type Props = { t: Translate; selected: Asset; categories: Category[]; lang: Lang };
export default function AssetDetails({ t, selected, categories, lang }: Props) {
  return <dl className="details"><dt>{t('number')}</dt><dd>{selected.assetNumber}</dd><dt>{t('name')}</dt><dd>{selected.name}</dd><dt>{t('category')}</dt><dd>{categories.find(category => category.id === selected.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || selected.categoryId}</dd><dt>{t('condition')}</dt><dd>{conditionLabel(lang, selected.condition)}</dd><dt>{t('registered')}</dt><dd>{dateLabel(lang, selected.registeredAt)}</dd><dt>{t('location')}</dt><dd dir="ltr">{selected.location.coordinates.join(', ')}</dd><dt>{t('notes')}</dt><dd>{selected.notes || '—'}</dd></dl>;
}
