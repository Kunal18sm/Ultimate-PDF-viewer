import React, { useRef, useState } from 'react';

interface PageNumberInputProps {
  page: number;
  numPages: number;
  onChangePage: (page: number) => void;
  className?: string;
  title?: string;
  ariaLabel?: string;
}

/**
 * Numeric page jump input that avoids native number spin buttons (which clip digits)
 * and dynamically sizes itself to the document's page-count width.
 */
export const PageNumberInput: React.FC<PageNumberInputProps> = ({
  page,
  numPages,
  onChangePage,
  className = '',
  title = 'Enter page number',
  ariaLabel = 'Current page number',
}) => {
  const [draft, setDraft] = useState(String(page));
  const [isFocused, setIsFocused] = useState(false);
  const cancelledRef = useRef(false);

  const displayValue = isFocused ? draft : String(page);

  const commitPage = (rawValue: string) => {
    const parsed = parseInt(rawValue, 10);
    if (!isNaN(parsed) && numPages > 0) {
      const clamped = Math.max(1, Math.min(numPages, parsed));
      setDraft(String(clamped));
      if (clamped !== page) {
        onChangePage(clamped);
      }
    } else {
      setDraft(String(page));
    }
  };

  const charCount = Math.max(2, String(numPages || 1).length, displayValue.length);

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={ariaLabel}
      title={title}
      value={displayValue}
      onFocus={(e) => {
        cancelledRef.current = false;
        setDraft(String(page));
        setIsFocused(true);
        e.currentTarget.select();
      }}
      onBlur={() => {
        setIsFocused(false);
        if (cancelledRef.current) {
          cancelledRef.current = false;
          setDraft(String(page));
          return;
        }
        commitPage(draft);
      }}
      onChange={(e) => {
        const digitsOnly = e.target.value.replace(/\D/g, '');
        setDraft(digitsOnly);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          cancelledRef.current = true;
          setDraft(String(page));
          setIsFocused(false);
          e.currentTarget.blur();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const next = Math.min(numPages, page + 1);
          setDraft(String(next));
          onChangePage(next);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const prev = Math.max(1, page - 1);
          setDraft(String(prev));
          onChangePage(prev);
        }
      }}
      style={{ width: `calc(${charCount}ch + 18px)` }}
      className={`min-w-9 shrink-0 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono tabular-nums leading-normal text-white focus:outline-hidden focus:border-blue-500 no-spinner ${className}`}
    />
  );
};
