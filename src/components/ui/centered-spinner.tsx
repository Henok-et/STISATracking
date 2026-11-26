'use client';

import { useFormStatus } from 'react-dom';
import Slide from '@/components/ui/slide';

export interface CenteredSpinnerProps {
  /** Whether the full-screen centered spinner overlay is visible. */
  show: boolean;
  /** Accessible label for screen readers. Defaults to "Loading". */
  label?: string;
}

/**
 * Full-screen centered overlay with the Loadsv Slide spinner.
 * Blocks interaction while an async action is in progress.
 */
export function CenteredSpinner({ show, label = 'Loading' }: CenteredSpinnerProps) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-busy="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-xs"
    >
      <div className="glass flex items-center justify-center rounded-2xl border px-7 py-6 shadow-lg">
        <Slide size={44} className="text-primary" />
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}

/**
 * CenteredSpinner wired to the nearest parent `<form>`'s submission status.
 */
export function FormCenteredSpinner({ label = 'Loading' }: { label?: string }) {
  const { pending } = useFormStatus();
  return <CenteredSpinner show={pending} label={label} />;
}
