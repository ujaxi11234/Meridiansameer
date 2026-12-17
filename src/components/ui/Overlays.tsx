import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { cn } from '../../utils/format';
import { Button, EASE_EXPO } from './GlassPrimitives';
import { AuroraBackdropWaves } from './NeonArtwork';

export function AmbientBackground() {
  const { state } = useCRM();
  const isLight = state.appearance.colorMode === 'light';

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      {state.appearance.ambientGlow && (
        <>
          <div
            className={cn(
              'ambient-orb-1 absolute -top-56 left-1/4 w-[740px] h-[560px] rounded-full blur-3xl',
              isLight ? 'opacity-28' : 'opacity-85'
            )}
          />
          <div
            className={cn(
              'ambient-orb-2 absolute -top-24 -right-32 w-[660px] h-[620px] rounded-full blur-3xl',
              isLight ? 'opacity-24' : 'opacity-90'
            )}
          />
          <div
            className={cn(
              'ambient-orb-3 absolute top-1/2 -left-36 w-[560px] h-[560px] rounded-full blur-3xl',
              isLight ? 'opacity-20' : 'opacity-70'
            )}
          />
          <div
            className={cn(
              'ambient-orb-1 absolute -bottom-52 right-1/4 w-[620px] h-[520px] rounded-full blur-3xl',
              isLight ? 'opacity-18' : 'opacity-75'
            )}
          />
        </>
      )}
      <AuroraBackdropWaves isLight={isLight} />
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'md',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const widths = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#030210]/76 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: EASE_EXPO }}
            className={cn(
              'relative w-full glass-strong rounded-2xl max-h-[90vh] flex flex-col overflow-hidden',
              widths[maxWidth]
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b neo-divider shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-bold ink-1 truncate">{title}</h2>
                {description && <p className="text-sm ink-3 mt-0.5">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface SlideOverProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  width?: 'md' | 'lg';
}

export function SlideOver({
  open,
  onClose,
  title,
  subtitle,
  headerAction,
  children,
  width = 'md',
}: SlideOverProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#030210]/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: EASE_EXPO }}
            className={cn(
              'relative w-full h-full glass-strong rounded-none rounded-l-2xl flex flex-col overflow-hidden',
              width === 'lg' ? 'max-w-xl' : 'max-w-md'
            )}
          >
            <div className="flex items-start justify-between gap-3 px-6 py-5 border-b neo-divider shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-bold ink-1 truncate">{title}</h2>
                {subtitle && <p className="text-xs ink-3 mt-0.5 truncate">{subtitle}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {headerAction}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="w-9 h-9 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  tone = 'danger',
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="sm">
      <div className="space-y-5">
        <p className="text-sm ink-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useCRM();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'warning'
              ? AlertTriangle
              : Info;
          const iconTone =
            toast.tone === 'success'
              ? 'text-emerald-400'
              : toast.tone === 'warning'
              ? 'text-amber-400'
              : 'text-violet-400';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 36, scale: 0.96 }}
              transition={{ duration: 0.24, ease: EASE_EXPO }}
              className="pointer-events-auto glass-strong rounded-2xl px-4 py-3 flex items-start gap-3"
            >
              <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', iconTone)} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold ink-1">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs ink-3 mt-0.5 truncate">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="ink-4 hover:ink-1 transition-colors cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
