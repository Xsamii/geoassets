import type { Dispatch, SetStateAction } from 'react';
import type { Translate } from '../../../shared/i18n/types';
import type { Category } from '../../../shared/types/domain';
import { operation } from '../../../shared/api/client.mjs';
import type { Operation } from '../../../shared/api/client.mjs';
import { api } from '../../../shared/api';
import type { CategoryDraft } from '../model/types';
import { Button, TextInput } from '../../../shared/ui';
type Props = { t: Translate; categoryForm: CategoryDraft; busy: boolean; unknown: boolean; setCategoryForm: Dispatch<SetStateAction<CategoryDraft | null>>; setError: Dispatch<SetStateAction<string>>; describe: (error: unknown) => string; closeModal: () => void; submitOperation: (op: Operation, kind: 'category') => Promise<void> };
export default function CategoryForm({ t, categoryForm, busy, unknown, setCategoryForm, setError, describe, closeModal, submitOperation }: Props) {
  return (
    <form onSubmit={event => {
      event.preventDefault();
      void submitOperation(operation(
        categoryForm.id ? `/categories/${categoryForm.id}` : '/categories',
        { nameAr: categoryForm.nameAr.trim(), nameEn: categoryForm.nameEn.trim() },
        { method: categoryForm.id ? 'PUT' : 'POST', version: categoryForm.version },
      ), 'category');
    }}>
      <fieldset disabled={busy || unknown}>
        <label>{t('nameAr')}<TextInput dir="rtl" value={categoryForm.nameAr} required onChange={event => setCategoryForm({ ...categoryForm, nameAr: event.target.value })} /></label>
        <label>{t('nameEn')}<TextInput dir="ltr" value={categoryForm.nameEn} required onChange={event => setCategoryForm({ ...categoryForm, nameEn: event.target.value })} /></label>
      </fieldset>
      {categoryForm.id && <Button disabled={busy || unknown} onClick={async () => {
        try {
          setCategoryForm(await api.get<Category>(`/categories/${categoryForm.id}`));
          setError('');
        } catch (caught) {
          setError(describe(caught));
        }
      }}>{t('reloadCategory')}</Button>}
      <div className="actions form-actions">
        <Button disabled={busy || unknown} onClick={closeModal}>{t('cancel')}</Button>
        <Button type="submit" className="primary" disabled={busy || unknown}>{t('saveCategory')}</Button>
      </div>
    </form>
  );
}
