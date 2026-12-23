import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { text } from '../../shared/i18n';
import type { Lang, User } from '../../shared/types/domain';

export default function AppFrame({ user, lang, onLanguage, onSignOut, signOutDisabled, children }: { user: User | null; lang: Lang; onLanguage: () => void; onSignOut: () => void; signOutDisabled: boolean; children: ReactNode }) {
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand" dir="ltr"><span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg></span><span><strong>{text(lang, 'product')}</strong><small>{text(lang, 'productDescription')}</small></span></div>
      <div className="actions"><button type="button" className="language-button" onClick={onLanguage}>{text(lang, 'language')}</button>{user && <><span className="user-label">{user.fullName} · {text(lang, user.role === 'administrator' ? 'admin' : 'readonly')}</span><button type="button" disabled={signOutDisabled} onClick={onSignOut}>{text(lang, 'signOut')}</button></>}</div>
    </header>
    {user ? <div className="app-layout">
      <aside className="app-sidebar"><p className="nav-caption">{text(lang, 'workspace')}</p><nav className="app-nav" aria-label={text(lang, 'mainNavigation')}>
        <NavLink to="/assets" end><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16" /></svg>{text(lang, 'mapDashboard')}</NavLink>
        <NavLink to="/assets/list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1" /></svg>{text(lang, 'assets')}</NavLink>
        {user.role === 'administrator' && <NavLink to="/categories"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>{text(lang, 'categories')}</NavLink>}
      </nav></aside>
      <main className="app-main">{children}</main>
    </div> : <main className="login-layout"><section className="login-copy"><p className="eyebrow">{text(lang, 'clearerAssets')}</p><h1>{text(lang, 'loginHeadline')}</h1><p>{text(lang, 'loginIntroduction')}</p><div className="login-map-motif" aria-hidden="true"><span /><span /><span /></div></section><div className="login-content">{children}</div></main>}
  </div>;
}
