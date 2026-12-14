'use client';

import { ReactNode, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
  onConfirm: () => void | Promise<void>;
  children: (onOpen: () => void) => ReactNode;
}

export default function ConfirmDialog({
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const [isOpen, setIsOpen]       = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted]     = useState(false);

  // Wait for client mount so createPortal has access to document.body
  useEffect(() => { setMounted(true); }, []);

  // Freeze page scroll while open, restore exact position on close
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const body    = document.body;

    body.style.position = 'fixed';
    body.style.top      = `-${scrollY}px`;
    body.style.left     = '0';
    body.style.right    = '0';
    body.style.overflow = 'hidden';

    return () => {
      body.style.position = '';
      body.style.top      = '';
      body.style.left     = '';
      body.style.right    = '';
      body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  // Escape key closes
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isLoading]);

  const close = useCallback(() => setIsOpen(false), []);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const modal = isOpen && mounted
    ? createPortal(
        // Overlay — rendered on document.body, never clipped by any parent
        <div
          style={{
            position:        'fixed',
            inset:           0,
            zIndex:          99999,
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            padding:         '1rem',
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter:  'blur(3px)',
          }}
          onClick={() => !isLoading && close()}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cdlg-title"
            aria-describedby="cdlg-desc"
            style={{
              background:   '#fff',
              borderRadius: '1rem',
              boxShadow:    '0 25px 60px rgba(0,0,0,0.25)',
              width:        '100%',
              maxWidth:     '400px',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem 1.5rem 1rem' }}>
              {isDangerous && (
                <div style={{
                  width: '2.5rem', height: '2.5rem', borderRadius: '50%',
                  background: '#fee2e2', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                }}>
                  <AlertCircle style={{ width: '1.25rem', height: '1.25rem', color: '#dc2626' }} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 id="cdlg-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#111827' }}>
                  {title}
                </h2>
                <p id="cdlg-desc" style={{ margin: '0.35rem 0 0', fontSize: '0.875rem', color: '#6b7280', lineHeight: 1.5 }}>
                  {description}
                </p>
              </div>
              <button
                onClick={() => !isLoading && close()}
                disabled={isLoading}
                aria-label="Close"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#9ca3af', flexShrink: 0, padding: '2px',
                  opacity: isLoading ? 0.4 : 1,
                }}
              >
                <X style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', padding: '0 1.5rem 1.5rem' }}>
              <button
                onClick={close}
                disabled={isLoading}
                style={{
                  padding: '0.5rem 1rem', borderRadius: '0.75rem', border: 'none',
                  background: '#f3f4f6', color: '#374151', fontSize: '0.875rem',
                  fontWeight: 600, cursor: 'pointer', opacity: isLoading ? 0.5 : 1,
                }}
              >
                {cancelText}
              </button>
              <button
                onClick={handleConfirm}
                disabled={isLoading}
                style={{
                  padding: '0.5rem 1rem', borderRadius: '0.75rem', border: 'none',
                  background: isDangerous ? '#dc2626' : '#2563eb',
                  color: '#fff', fontSize: '0.875rem', fontWeight: 600,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.7 : 1,
                }}
              >
                {isLoading ? 'Deleting…' : confirmText}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {children(() => setIsOpen(true))}
      {modal}
    </>
  );
}
