import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function ConfirmDialog({ open, title, description, confirmLabel='Тийм', cancelLabel='Цуцлах', onConfirm, onCancel, danger=false }) {
  const confirmRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const closeOnEscape = (event) => event.key === 'Escape' && onCancel();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onCancel]);
  if (!open) return null;
  return <div className="modal-backdrop" role="presentation"><section className="modal confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><div className="panel-header"><h3 id="confirm-title">{title}</h3><button className="icon-button" onClick={onCancel} aria-label="Хаах"><X /></button></div>{description&&<p>{description}</p>}<div className="button-row"><button className="secondary-button" onClick={onCancel}>{cancelLabel}</button><button ref={confirmRef} className={danger?'danger-button':'primary-button'} onClick={onConfirm}>{confirmLabel}</button></div></section></div>;
}
