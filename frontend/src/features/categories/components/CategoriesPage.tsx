import type { Dispatch, SetStateAction } from 'react';
import type { Translate } from '../../../shared/i18n/types';
import type { Category, Lang, User } from '../../../shared/types/domain';
import type { CategoryDraft } from '../model/types';
import { Button, EmptyState } from '../../../shared/ui';
type Props = { t: Translate; user: User; lang: Lang; unknown: boolean; categories: Category[]; setError: Dispatch<SetStateAction<string>>; setCategoryForm: Dispatch<SetStateAction<CategoryDraft | null>> };
export default function CategoriesPage({ t, user, lang, unknown, categories, setError, setCategoryForm }: Props) {
  return (
    <section className="panel">
      <div className="page-heading">
        <h1>{t('categories')}</h1>
        {user.role === 'administrator' && <Button className="primary" disabled={unknown} onClick={() => {
          setError('');
          setCategoryForm({ nameAr: '', nameEn: '' });
        }}>{t('newCategory')}</Button>}
      </div>
      <ul className="category-list">
        {categories.map(category => <li key={category.id}>
          <div>
            <strong>{lang === 'ar' ? category.nameAr : category.nameEn}</strong>
            <span>{lang === 'ar' ? category.nameEn : category.nameAr}</span>
          </div>
          {user.role === 'administrator' && <Button disabled={unknown} onClick={() => {
            setError('');
            setCategoryForm(category);
          }}>{t('edit')}</Button>}
        </li>)}
      </ul>
      {!categories.length && <EmptyState>{t('noCategories')}</EmptyState>}
    </section>
  );
}
