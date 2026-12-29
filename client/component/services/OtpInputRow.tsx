'use client';

import React, { useEffect, useRef } from 'react';

interface OtpInputRowProps {
  id: string;
  label: string;
  value: string;
  isVerified: boolean;
  isVerifying?: boolean;
  isResending?: boolean;
  cooldown: number;
  statusMessage?: string;
  previewMode?: boolean;
  previewOtp?: string | null;
  error?: string;
  onChange: (digits: string) => void;
  onVerify: () => void;
  onResend: () => void;
}

const ALLOWED_CONTROL_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
]);

export default function OtpInputRow({
  id,
  label,
  value,
  isVerified,
  isVerifying = false,
  isResending = false,
  cooldown,
  statusMessage,
  previewMode = false,
  previewOtp = null,
  error,
  onChange,
  onVerify,
  onResend,
}: OtpInputRowProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isVerified) {
      inputRef.current?.focus();
    }
  }, [isVerified]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || ALLOWED_CONTROL_KEYS.has(e.key)) {
      if (e.key === 'Enter') {
        e.preventDefault();
        onVerify();
      }
      return;
    }

    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    onChange(digitsOnly);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    const digitsOnly = pasted.replace(/\D/g, '').slice(0, 6);
    e.preventDefault();
    if (digitsOnly) {
      onChange(digitsOnly);
    }
  };

  return (
    <div className="mt-2.5">
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-md bg-[#F8FAFC] border border-[#CBD5E1] px-3 py-2 focus-within:border-[#1E88E5] focus-within:ring-2 focus-within:ring-[#1E88E5]/20 transition-colors">
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={6}
          disabled={isVerified || isVerifying}
          aria-label={label}
          placeholder="Enter 6-digit OTP"
          value={value}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          onPaste={handlePaste}
          className="min-w-0 flex-1 bg-transparent px-1 py-1 text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm tracking-widest outline-none disabled:opacity-70"
        />

        {isVerified ? (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EBF5FF] border border-[#1E88E5]/30 text-[#1565C0] text-xs font-semibold whitespace-nowrap flex-shrink-0"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Verified</span>
          </span>
        ) : (
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              disabled={isVerifying || isResending}
              onClick={onVerify}
              className="px-3 py-1 rounded bg-gradient-to-r from-[#1E88E5] to-[#4FC3F7] hover:from-[#6A286E] hover:to-[#6A286E] disabled:opacity-60 text-white text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isVerifying ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || isResending || isVerifying}
              onClick={onResend}
              className="px-2 py-1 text-xs font-medium text-[#1E88E5] hover:text-[#6A286E] disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {isResending
                ? 'Sending...'
                : cooldown > 0
                ? `Resend (${cooldown}s)`
                : 'Resend'}
            </button>
          </div>
        )}
      </div>

      {!isVerified && previewMode && previewOtp && (
        <div
          aria-live="polite"
          className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#EBF5FF] border border-[#4FC3F7]/40 text-xs text-[#1E293B]"
        >
          <span>
            Preview OTP:{' '}
            <strong className="font-mono tracking-wider text-[#6A286E]">
              {previewOtp}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => onChange(previewOtp)}
            className="px-2 py-0.5 rounded bg-white hover:bg-[#6A286E] text-[#1E88E5] hover:text-white border border-[#1E88E5]/20 font-semibold transition-colors cursor-pointer"
          >
            Fill OTP
          </button>
        </div>
      )}

      {statusMessage && !error && !isVerified && (
        <p aria-live="polite" className="text-xs text-[#64748B] mt-1.5">
          {statusMessage}
        </p>
      )}

      {error && (
        <p role="alert" aria-live="polite" className="text-xs text-red-600 mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
}
