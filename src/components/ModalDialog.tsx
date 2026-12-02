import React, { useEffect, useRef } from 'react';
import { X } from './GameIcons';

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  preventDismiss?: boolean;
  maxWidth?: string;
  children: React.ReactNode;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  title,
  onClose,
  preventDismiss = false,
  maxWidth = '640px',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useRef(`dialog-title-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || preventDismiss) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [preventDismiss]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="rpg-dialog"
      style={{ maxWidth }}
      {...({ closedby: preventDismiss ? 'none' : 'any' } as Record<string, string>)}
      onCancel={(e) => {
        if (preventDismiss) {
          e.preventDefault();
        }
      }}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
    >
      <div className="rpg-dialog-header">
        <h1 id={titleId} className="rpg-dialog-title">
          {title}
        </h1>
        {!preventDismiss && (
          <button
            type="button"
            className="rpg-dialog-close"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div className="rpg-dialog-body">{children}</div>
    </dialog>
  );
};
