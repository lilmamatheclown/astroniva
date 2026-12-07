import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  HelpCircle,
  Mic,
  MicOff,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MULTILINGUAL_GLOSSARY, normalizeLanguageTag } from '../i18n/languageRegistry';
import { findGlossaryEntry, formatFriendlyError, type GlossaryEntry } from '../utils/glossary';

/**
 * Clickable plain-language glossary inline term that reveals a calm explanation popover
 * without losing scroll position or leaving the current screen.
 */
export function GlossaryTerm({
  term,
  lookup,
  className = '',
}: {
  term: string;
  lookup?: string;
  className?: string;
}) {
  const { t, i18n } = useTranslation(['knowledge']);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const entry: GlossaryEntry | undefined = findGlossaryEntry(lookup || term);

  const langBase = normalizeLanguageTag(i18n.language).split('-')[0];
  const multiEntry = entry
    ? MULTILINGUAL_GLOSSARY.find(
        (m) =>
          m.key.toLowerCase() === entry.id.toLowerCase() ||
          entry.alsoKnownAs?.some((a) => a.toLowerCase() === m.key.toLowerCase())
      )
    : undefined;
  const localizedTerm = multiEntry?.translations[langBase]?.term || entry?.term || term;
  const localizedExplanation = multiEntry?.translations[langBase]?.explanation || entry?.shortMeaning || '';

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!entry) {
    return <span className={className}>{term}</span>;
  }

  return (
    <span ref={wrapRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 border-b border-dashed border-[#6957A5]/60 dark:border-[#C5A46D]/70 font-medium text-[#4F3E86] dark:text-[#EAD8B0] hover:text-[#6957A5] dark:hover:text-[#F6EBD0] transition-colors cursor-pointer px-0.5 rounded"
        title={localizedTerm}
      >
        <span>{term}</span>
        <HelpCircle className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
      </button>

      {open && (
        <span
          role="dialog"
          aria-label={localizedTerm}
          className="animate-cosmic-dropdown absolute start-0 top-full mt-2 z-50 w-72 sm:w-80 rounded-2xl border border-[#6957A5]/30 dark:border-[#C5A46D]/35 bg-[#FFFFFF] dark:bg-[#171B35] p-4 shadow-xl text-start block"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {t('knowledge:plainMeaning')}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('knowledge:closeDefinition')}
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#5A5C6E] dark:text-[#98A0BE] hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </span>
          <span className="block font-display text-lg font-semibold text-[#171B35] dark:text-[#F2EFE9] mt-1">
            {localizedTerm}
          </span>
          <span className="block text-sm text-[#252633] dark:text-[#E2E4F0] mt-1 leading-relaxed">
            {localizedExplanation}
          </span>
          <span className="block text-xs text-[#5A5C6E] dark:text-[#B4BAD2] mt-2 pt-2 border-t border-black/8 dark:border-white/10 leading-relaxed">
            <strong className="text-[#171B35] dark:text-[#F2EFE9]">{t('knowledge:everydayExample')}</strong>{' '}
            {entry.everydayExample}
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Small contextual "?" tip button that explains a form field or choice clearly.
 */
export function ContextualHelpTip({
  label,
  explanation,
}: {
  label: string;
  explanation: string;
}) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <span ref={ref} className="relative inline-flex items-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={tipId}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#5A5C6E] dark:text-[#B4BAD2] hover:text-[#6957A5] dark:hover:text-[#C5A46D] hover:bg-[#6957A5]/10 dark:hover:bg-white/10 transition-colors"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      {open && (
        <span
          id={tipId}
          role="note"
          className="animate-cosmic-dropdown absolute start-0 sm:start-auto sm:end-0 top-full mt-2 z-50 w-72 rounded-xl border border-[#6957A5]/25 dark:border-[#C5A46D]/30 bg-white dark:bg-[#171B35] p-3.5 shadow-xl text-start block"
        >
          <span className="block text-xs font-semibold text-[#171B35] dark:text-[#F2EFE9]">{label}</span>
          <span className="block text-xs text-[#5A5C6E] dark:text-[#C5CAE0] mt-1 leading-relaxed">
            {explanation}
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Browser Web Speech API Read-Aloud control honoring speechLocale cleanly.
 */
export function ReadAloudBar({
  text,
  label,
  compact = false,
  speechLocale,
}: {
  text: string;
  label?: string;
  compact?: boolean;
  speechLocale?: string;
}) {
  const { t, i18n } = useTranslation(['common']);
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const [status, setStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [rate, setRate] = useState<number>(1);
  const buttonLabel = label || t('common:readAloud');

  useEffect(() => {
    return () => {
      if (supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore cleanup failures
        }
      }
    };
  }, [supported, text]);

  const speak = (selectedRate = rate) => {
    if (!supported || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 3500));
      utterance.lang = speechLocale || i18n.language || 'en-US';
      utterance.rate = selectedRate;
      utterance.onend = () => setStatus('idle');
      utterance.onerror = () => setStatus('idle');
      window.speechSynthesis.speak(utterance);
      setStatus('speaking');
    } catch {
      setStatus('idle');
    }
  };

  const togglePauseResume = () => {
    if (!supported) return;
    try {
      if (status === 'speaking') {
        window.speechSynthesis.pause();
        setStatus('paused');
      } else if (status === 'paused') {
        window.speechSynthesis.resume();
        setStatus('speaking');
      } else {
        speak();
      }
    } catch {
      setStatus('idle');
    }
  };

  const stop = () => {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setStatus('idle');
  };

  if (!supported) {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs text-[#5A5C6E] dark:text-[#98A0BE] px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10"
        title={t('common:audioUnavailable')}
      >
        <Volume2 className="w-3.5 h-3.5 opacity-60" />
        {t('common:audioUnavailable')}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1.5 ${
        compact ? '' : 'rounded-xl border border-black/10 dark:border-white/15 bg-white/80 dark:bg-[#171B35]/70 px-2.5 py-1.5'
      }`}
    >
      {status === 'idle' ? (
        <button
          type="button"
          onClick={() => speak()}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#6957A5]/10 dark:bg-[#C5A46D]/15 text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/20 dark:hover:bg-[#C5A46D]/25 transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>{buttonLabel}</span>
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={togglePauseResume}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#6957A5] text-white dark:bg-[#C5A46D] dark:text-[#171B35] cursor-pointer"
          >
            {status === 'speaking' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{status === 'speaking' ? t('common:pause') : t('common:resume')}</span>
          </button>
          <button
            type="button"
            onClick={stop}
            aria-label={t('common:stop')}
            className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-black/10 dark:border-white/15 text-[#252633] dark:text-[#E2E4F0] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>{t('common:stop')}</span>
          </button>
        </>
      )}

      {!compact && (
        <div
          className="inline-flex items-center gap-1 ps-1 border-s border-black/10 dark:border-white/10"
          aria-label={t('common:speed')}
        >
          {[0.85, 1, 1.15].map((speed) => (
            <button
              key={speed}
              type="button"
              onClick={() => {
                setRate(speed);
                if (status !== 'idle') speak(speed);
              }}
              className={`min-h-[32px] px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                rate === speed
                  ? 'bg-[#171B35] text-white dark:bg-[#F2EFE9] dark:text-[#171B35]'
                  : 'text-[#5A5C6E] dark:text-[#B4BAD2] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Optional speech-to-text microphone input button honoring input speechLocale.
 */
export function VoiceMicButton({
  onTranscript,
  disabled = false,
  speechLocale,
}: {
  onTranscript: (spokenText: string) => void;
  disabled?: boolean;
  speechLocale?: string;
}) {
  const { t, i18n } = useTranslation(['common']);
  const [listening, setListening] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const SpeechRec =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
    };
  }, []);

  if (!SpeechRec) {
    return (
      <span
        className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-black/10 dark:border-white/15 text-xs text-[#5A5C6E] dark:text-[#98A0BE]"
        title={t('common:voiceUnavailable')}
      >
        <MicOff className="w-4 h-4 opacity-60" />
        <span className="hidden sm:inline">{t('common:voiceUnavailable')}</span>
      </span>
    );
  }

  const toggleListen = () => {
    if (disabled) return;
    if (listening) {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = speechLocale || i18n.language || 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          onTranscript(transcript.trim());
          setStatusNote(t('common:voiceAdded'));
          setTimeout(() => setStatusNote(null), 2500);
        }
      };
      rec.onerror = () => {
        setListening(false);
        setStatusNote(t('common:voiceError'));
        setTimeout(() => setStatusNote(null), 3500);
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
      setStatusNote(null);
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={toggleListen}
        disabled={disabled}
        aria-pressed={listening}
        aria-label={listening ? t('common:voiceListening') : t('common:voiceSpeak')}
        className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
          listening
            ? 'bg-rose-600 text-white shadow-md animate-pulse'
            : 'border border-[#6957A5]/30 dark:border-[#C5A46D]/35 bg-white dark:bg-[#171B35] text-[#4E3C86] dark:text-[#EAD8B0] hover:bg-[#6957A5]/10'
        }`}
      >
        <Mic className="w-4 h-4" />
        <span>{listening ? t('common:voiceListening') : t('common:voiceSpeak')}</span>
      </button>
      {statusNote && (
        <span className="text-xs text-[#5A5C6E] dark:text-[#B4BAD2]">{statusNote}</span>
      )}
    </div>
  );
}

/**
 * Unified top banner for every screen.
 */
export function PagePurposeHeader({
  eyebrow,
  title,
  whatYouCanDo,
  nextStepHint,
  readAloudText,
  speechLocale,
  rightSlot,
}: {
  eyebrow?: string;
  title: string;
  whatYouCanDo: string;
  nextStepHint?: string;
  readAloudText?: string;
  speechLocale?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/85 dark:bg-[#222A4A]/75 px-5 py-4 sm:px-6 sm:py-5 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
              {eyebrow}
            </p>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171B35] dark:text-[#F2EFE9] mt-0.5 leading-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#353749] dark:text-[#D9DCEF] mt-1.5 leading-relaxed max-w-3xl">
            {whatYouCanDo}
          </p>
          {nextStepHint && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#0F766E] dark:text-[#5EEAD4]">
              <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              <span>{nextStepHint}</span>
            </p>
          )}
        </div>
        {(readAloudText || rightSlot) && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {readAloudText && <ReadAloudBar text={readAloudText} compact speechLocale={speechLocale} />}
            {rightSlot}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Calm, plain-language error notice explaining What happened, What it means, and What to do next.
 */
export function FriendlyErrorCard({
  error,
  onRetry,
  onDismiss,
}: {
  error: unknown;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  const { t } = useTranslation(['common', 'errors']);
  if (!error) return null;
  const parsed = formatFriendlyError(error);

  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/35 p-4 sm:p-5 text-start"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-semibold text-rose-900 dark:text-rose-100">
            {parsed.title}
          </h3>
          <dl className="mt-2 space-y-1 text-xs sm:text-sm text-rose-900/90 dark:text-rose-100/90">
            <div>
              <dt className="inline font-semibold">{t('errors:whatHappened')} </dt>
              <dd className="inline">{parsed.whatHappened}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">{t('errors:whatItMeans')} </dt>
              <dd className="inline">{parsed.whatItMeans}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">{t('errors:whatYouCanDo')} </dt>
              <dd className="inline">{parsed.whatYouCanDo}</dd>
            </div>
          </dl>
          {(onRetry || onDismiss) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 transition-colors cursor-pointer"
                >
                  {t('common:tryAgain')}
                </button>
              )}
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-400/30 text-xs font-semibold text-rose-900 dark:text-rose-100 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer"
                >
                  {t('common:dismiss')}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Accessible confirmation dialog before destructive or irreversible actions.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation(['common']);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#171B35] p-6 shadow-2xl text-start">
        <h3
          id="confirm-dialog-title"
          className="font-display text-2xl font-semibold text-[#171B35] dark:text-[#F2EFE9]"
        >
          {title}
        </h3>
        <p className="text-sm text-[#353749] dark:text-[#D9DCEF] mt-2 leading-relaxed">
          {message}
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-black/15 dark:border-white/20 text-sm font-medium text-[#252633] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            {cancelLabel || t('common:cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#171B35] hover:bg-[#222A4A] dark:bg-[#C5A46D] dark:text-[#171B35]'
            }`}
          >
            {confirmLabel || t('common:yesContinue')}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Optional, calm, non-blocking 1-tip-at-a-time tour banner.
 */
export function GuidedTourBanner({
  visible,
  onDismiss,
}: {
  visible: boolean;
  onDismiss: () => void;
}) {
  const { t } = useTranslation(['home']);
  const [stepIndex, setStepIndex] = useState(0);
  if (!visible) return null;

  const tourSteps = [
    { title: t('home:tour1Title'), body: t('home:tour1Body') },
    { title: t('home:tour2Title'), body: t('home:tour2Body') },
    { title: t('home:tour3Title'), body: t('home:tour3Body') },
    { title: t('home:tour4Title'), body: t('home:tour4Body') },
  ];

  const step = tourSteps[stepIndex];
  const isLast = stepIndex === tourSteps.length - 1;

  return (
    <div className="rounded-2xl border border-[#6957A5]/25 dark:border-[#C5A46D]/30 bg-linear-to-r from-[#6957A5]/8 via-[#FFFFFF] to-[#C5A46D]/10 dark:from-[#222A4A] dark:via-[#1B213D] dark:to-[#222A4A] px-5 py-4 shadow-xs text-start">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#6957A5]/15 dark:bg-[#C5A46D]/20 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4 text-[#6957A5] dark:text-[#C5A46D]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6957A5] dark:text-[#C5A46D]">
              {t('home:tourStepBadge', { current: stepIndex + 1, total: tourSteps.length })}
            </p>
            <h3 className="text-sm sm:text-base font-semibold text-[#171B35] dark:text-[#F2EFE9] mt-0.5">
              {step.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#353749] dark:text-[#D9DCEF] mt-1 leading-relaxed">
              {step.body}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-black/15 dark:border-white/15 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              {t('home:tourPrev')}
            </button>
          )}
          <button
            type="button"
            onClick={() => (isLast ? onDismiss() : setStepIndex((i) => i + 1))}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#171B35] text-white dark:bg-[#C5A46D] dark:text-[#171B35] text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {isLast ? t('home:tourDone') : t('home:tourNext')}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#5A5C6E] dark:text-[#B4BAD2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            {t('home:tourSkip')}
          </button>
        </div>
      </div>
    </div>
  );
}
