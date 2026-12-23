import { useId } from 'react';
import type { ReactNode } from 'react';
import { useModalFocus } from '../hooks/useModalFocus';
import { Button } from './Button';

interface Props { title: ReactNode; closeLabel: string; onClose: () => void; closeDisabled?: boolean; wide?: boolean; children: ReactNode }
export function Modal({ title, closeLabel, onClose, closeDisabled = false, wide = false, children }: Props) {
  const titleId = useId();
  const focus = useModalFocus(onClose, closeDisabled);
  return <div className="modal-backdrop"><section className={`panel modal${wide ? ' wide' : ''}`} ref={focus.ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={focus.onKeyDown}>
    <div className="page-heading"><h2 id={titleId}>{title}</h2><Button aria-label={closeLabel} disabled={closeDisabled} onClick={onClose}>x</Button></div>
    {children}
  </section></div>;
}
