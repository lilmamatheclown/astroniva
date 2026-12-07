import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { type SemanticTone, TONE_CLASSES } from './SemanticIndicators';

export interface CosmicSelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  tone?: SemanticTone;
}

export function CosmicSelect({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder = 'Select option…',
  disabled = false,
  size = 'md',
  className = '',
  leadingIcon,
  fullWidth = true,
}: {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: CosmicSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  leadingIcon?: React.ReactNode;
  fullWidth?: boolean;
}) {
  const autoId = useId();
  const controlId = id || `cosmic-select-${autoId}`;
  const labelId = `${controlId}-label`;
  const listboxId = `${controlId}-listbox`;

  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(() => {
    const idx = options.findIndex((o) => o.value === value);
    return idx >= 0 ? idx : 0;
  });
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
    maxHeight: number;
  }>({ top: 0, left: 0, width: 220, openUpward: false, maxHeight: 280 });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.value === value);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedMenuHeight = Math.min(options.length * 46 + 14, 288);
    const openUpward = spaceBelow < Math.min(estimatedMenuHeight, 180) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(300, openUpward ? spaceAbove : spaceBelow));
    const desiredWidth = Math.max(rect.width, 200);
    const clampedLeft = Math.max(8, Math.min(rect.left, window.innerWidth - desiredWidth - 8));

    setMenuPos({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      width: Math.min(desiredWidth, window.innerWidth - 16),
      openUpward,
      maxHeight,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIdx(idx >= 0 ? idx : 0);
  }, [open, options.length, value]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleScrollOrResize = () => updatePosition();

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open]);

  const commitSelection = (val: string) => {
    onChange(val);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlightedIdx((prev) => (prev + 1) % Math.max(options.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setHighlightedIdx((prev) => (prev - 1 + Math.max(options.length, 1)) % Math.max(options.length, 1));
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setHighlightedIdx(Math.max(options.length - 1, 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (options[highlightedIdx]) {
        commitSelection(options[highlightedIdx].value);
      }
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  const heightClass =
    size === 'sm' ? 'h-8 px-2.5 text-xs rounded-lg' : size === 'lg' ? 'h-11 px-3.5 text-xs rounded-xl' : 'h-10 px-3 text-xs rounded-xl';

  const triggerInner = (
    <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}>
      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel || selected?.label || placeholder : undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`${fullWidth ? 'w-full' : 'min-w-[140px]'} ${heightClass} flex items-center justify-between gap-2 border transition-all text-left select-none ${
          disabled
            ? 'opacity-55 cursor-not-allowed bg-[#EEE8DC]/60 dark:bg-[#161B34]/60 border-[#DDD6C7] dark:border-[#2C345E]'
            : open
              ? 'cursor-pointer bg-white dark:bg-[#1E2448] border-[#6957A5] dark:border-[#C5A46D] ring-2 ring-[#6957A5]/18 dark:ring-[#C5A46D]/22 shadow-sm'
              : 'cursor-pointer bg-[#F8F6F0] dark:bg-[#161B34] border-[#DDD6C7] dark:border-[#2C345E] hover:border-[#6957A5]/65 dark:hover:border-[#C5A46D]/65 hover:bg-white dark:hover:bg-[#1D2240]'
        } text-[#171B35] dark:text-[#F8F6F0] font-semibold`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selected?.tone && (
            <span className={`w-2 h-2 rounded-full shrink-0 ${TONE_CLASSES[selected.tone].dot}`} />
          )}
          {(selected?.icon || leadingIcon) && (
            <span className="text-[#6957A5] dark:text-[#C5A46D] shrink-0 flex items-center">
              {selected?.icon || leadingIcon}
            </span>
          )}
          <span className="truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-[#5A5C6E] dark:text-[#C5A46D] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#6957A5] dark:text-[#E5C996]' : ''
          }`}
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={label ? labelId : undefined}
            style={{
              position: 'fixed',
              top: menuPos.openUpward ? undefined : menuPos.top,
              bottom: menuPos.openUpward ? window.innerHeight - menuPos.top : undefined,
              left: menuPos.left,
              width: menuPos.width,
              maxHeight: menuPos.maxHeight,
              zIndex: 90,
            }}
            className="animate-cosmic-dropdown overflow-y-auto rounded-xl border border-[#DDD6C7] dark:border-[#343E70] bg-white dark:bg-[#171B35] shadow-2xl shadow-[#171B35]/15 dark:shadow-black/55 p-1.5 space-y-0.5"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIdx;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIdx(idx)}
                  onClick={() => commitSelection(opt.value)}
                  className={`w-full px-2.5 py-2 rounded-lg text-left flex items-start justify-between gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#6957A5]/12 dark:bg-[#C5A46D]/18 text-[#171B35] dark:text-[#F8F6F0]'
                      : isHighlighted
                        ? 'bg-[#F8F6F0] dark:bg-[#222A4A] text-[#171B35] dark:text-white'
                        : 'text-[#252633] dark:text-[#D5D2E3] hover:bg-[#F8F6F0] dark:hover:bg-[#222A4A]'
                  }`}
                >
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    {opt.tone && (
                      <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${TONE_CLASSES[opt.tone].dot}`} />
                    )}
                    {opt.icon && (
                      <span
                        className={`shrink-0 mt-0.5 ${
                          isSelected
                            ? 'text-[#6957A5] dark:text-[#C5A46D]'
                            : 'text-[#5A5C6E] dark:text-[#9E9AB6]'
                        }`}
                      >
                        {opt.icon}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className={`text-xs leading-snug truncate ${isSelected ? 'font-bold' : 'font-semibold'}`}>
                        {opt.label}
                      </div>
                      {opt.description && (
                        <div className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6] leading-snug mt-0.5">
                          {opt.description}
                        </div>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6957A5] dark:text-[#C5A46D]" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );

  if (!label) return triggerInner;

  return (
    <div className={`space-y-1 text-xs ${fullWidth ? 'w-full' : ''}`}>
      <label id={labelId} htmlFor={controlId} className="block font-semibold text-[#171B35] dark:text-[#E2DFEC]">
        {label}
      </label>
      {triggerInner}
    </div>
  );
}
