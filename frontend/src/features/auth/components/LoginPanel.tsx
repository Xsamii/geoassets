import type { FormEventHandler } from 'react';
import type { Translate } from '../../../shared/i18n/types';
import { Button, TextInput } from '../../../shared/ui';
type Props = { t: Translate; busy: boolean; onSubmit: FormEventHandler<HTMLFormElement> };
export default function LoginPanel({ t, busy, onSubmit }: Props) {
  return (
    <section className="panel login">
      <h2>{t('signIn')}</h2>
      <p className="muted">{t('authorizedUsers')}</p>
      <form onSubmit={onSubmit}>
        <label>{t('username')}<TextInput name="username" autoComplete="username" maxLength={30} required dir="ltr" disabled={busy} /></label>
        <label>{t('password')}<TextInput type="password" name="password" autoComplete="current-password" required disabled={busy} /></label>
        <Button type="submit" className="primary" disabled={busy}>{busy ? t('loading') : t('signIn')}</Button>
      </form>
    </section>
  );
}
