'use client';

import React, { useEffect } from 'react';

interface SuccessModalProps {
  isOpen: boolean;
  titleId: string;
  title: string;
  message: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  onClose?: () => void;
}

export default function SuccessModal({
  isOpen,
  titleId,
  title,
  message,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  onClose,
}: SuccessModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onClose) {
          onClose();
        } else {
          onPrimary();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onPrimary]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 backdrop-blur-md p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] w-full max-w-md max-h-[90vh] overflow-y-auto px-8 py-9 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-center">
          <svg
            className="w-7 h-7 text-[#0B3B8C]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        <h2 id={titleId} className="text-2xl font-bold text-black mb-2">
          {title}
        </h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">{message}</p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrimary}
            className="px-6 py-2.5 rounded-lg bg-[#F73C5C] text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-md"
          >
            {primaryLabel}
          </button>

          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="px-5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
