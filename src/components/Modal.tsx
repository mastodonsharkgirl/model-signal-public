import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, title, id, onClose, children, wide = false }: {open: boolean; title: string; id: string; onClose(): void; children: ReactNode; wide?: boolean}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = oldOverflow;
      if (previous?.isConnected && !previous.hasAttribute('disabled')) previous.focus({ preventScroll: true });
      else document.getElementById('rankings-heading')?.focus({ preventScroll: true });
    };
  }, [open]);
  return <dialog ref={ref} className={'modal ' + (wide ? 'modal-wide' : '')} aria-labelledby={id} onCancel={onClose} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')].filter(item => item.getClientRects().length > 0);
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <header className="modal-head"><h2 id={id}>{title}</h2><button className="icon-button" aria-label={'Close ' + title.toLowerCase()} onClick={onClose} autoFocus><X size={20} aria-hidden="true" /></button></header>
    {open && children}
  </dialog>;
}
