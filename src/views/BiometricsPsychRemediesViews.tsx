import React, { useState } from 'react';
import { Brain, CheckCircle2, Eye, Gem, Hand, ShieldAlert, Sparkles } from 'lucide-react';
import {
  GlossaryTerm,
  PagePurposeHeader,
} from '../components/AccessiblePrimitives';
import { PalmDiagramSvg, SamudrikaFaceSvg } from '../components/ObservatoryVisualizers';
import { PLANET_VISUALS, PolarityBadge, TONE_CLASSES } from '../components/SemanticIndicators';
import { ThreeLensCard } from '../components/ThreeLensCard';
import { BIG_FIVE_ITEMS } from '../engines/psychologyEngine';
import type { BigFiveResult, HabitLogEntry } from '../types/cosmic';

const PALM_FEATURES: Record<string, { title: string; obs: string; trad: string; ev: string }> = {
  'jupiter-mount': {
    title: 'Mount of Jupiter (Guru Parvata)',
    obs: 'Located below the index finger; tactile contour reflects flexor tendon and palmar pad musculature.',
    trad: 'Classical Hastarekha links a balanced mount with aspiration, mentorship, and principled stewardship.',
    ev: 'Hand topography has zero empirical correlation with leadership capability, morality, or life outcomes.',
  },
  'saturn-mount': {
    title: 'Mount of Saturn (Shani Parvata)',
    obs: 'Positioned beneath the middle finger along the central palmar axis.',
    trad: 'Traditional lore associates this region with patience, solitary contemplation, and responsibility.',
    ev: 'Dermatoglyphics form prenatally; they serve cultural symbolism only and cannot predict career or hardship.',
  },
  'apollo-mount': {
    title: 'Mount of Apollo / Sun (Surya Parvata)',
    obs: 'Sub-ring-finger palmar cushion shaped by anatomical hand use.',
    trad: 'Symbolizes creative expression, recognition, and aesthetic refinement in Samudrika manuals.',
    ev: 'No anatomical evidence connects palmar ridges with artistic skill or public acclaim.',
  },
  'mercury-mount': {
    title: 'Mount of Mercury (Budha Parvata)',
    obs: 'Lateral hypothenar pad below the little finger.',
    trad: 'Classical motif for articulate speech, diplomacy, and practical trade.',
    ev: 'Communication proficiency is learned behavior, not encoded in palmar anatomy.',
  },
  'heart-line': {
    title: 'Heart Line (Hridaya Rekha)',
    obs: 'Distal transverse palmar flexion crease supporting finger-grip folding.',
    trad: 'Symbolic motif representing emotional expression, loyalty, and relational warmth.',
    ev: 'Flexion creases accommodate joint mechanics; they do NOT measure cardiac health or emotional capacity.',
  },
  'head-line': {
    title: 'Head Line (Mastishka Rekha)',
    obs: 'Proximal transverse palmar crease running across mid-palm.',
    trad: 'Interpreted culturally as a prompt to reflect on analytical vs. imaginative thinking styles.',
    ev: 'Palmar creases have no relationship with intelligence, cognition, or neurological traits.',
  },
  'life-line': {
    title: 'Life Line (Jeevan Rekha)',
    obs: 'Thenar crease surrounding the thumb muscle (thenar eminence) for thumb opposition.',
    trad: 'Traditional texts frame this arc as vitality and life-stage rhythm, explicitly warning against lifespan fear.',
    ev: 'CRITICAL BOUNDARY: Palm crease length has zero correlation with longevity, health, or mortality.',
  },
};

const SAMUDRIKA_ZONES: Record<string, { title: string; obs: string; trad: string; ev: string }> = {
  forehead: {
    title: 'Lalata (Forehead Proportion)',
    obs: 'Upper facial third between hairline and supraorbital ridge.',
    trad: 'Brihat Samhita Ch. 68 catalogs balanced proportions as contemplative symbolism of foresight and composure.',
    ev: 'Facial geometry reflects polygenic bone structure; it never determines intellect, character, or worth.',
  },
  brows: {
    title: 'Bhru-Madhya (Brow Axis)',
    obs: 'Inter-brow region governed by corrugator facial expressions.',
    trad: 'Classical Samudrika reads softened brow lines as equanimity and attentive listening.',
    ev: 'Habitual expression affects temporary lines; craniofacial proportions carry zero predictive validity.',
  },
  nasal: {
    title: 'Nasika (Nasal Bridge)',
    obs: 'Mid-facial sagittal contour.',
    trad: 'Traditional iconography links balanced symmetry with steadiness and disciplined energy.',
    ev: 'Modern psychology and anthropology decisively reject physiognomy for inferring personality or trustworthiness.',
  },
  jaw: {
    title: 'Hanuka (Jaw & Chin Contour)',
    obs: 'Lower facial mandibular contour.',
    trad: 'Cultural motif associated in Samudrika Tilaka with persistence and grounded follow-through.',
    ev: 'Self-reported persistence (Conscientiousness) is measured via behavior, never facial bone angles.',
  },
};

export function PalmistrySamudrikaView({
  mode,
  biometricsOptIn,
  onToggleBiometricsConsent,
  onOpenCitation,
}: {
  mode: 'palmistry' | 'samudrika';
  biometricsOptIn: boolean;
  onToggleBiometricsConsent: (val: boolean) => void;
  onOpenCitation: (cid: string) => void;
}) {
  const [selectedPalm, setSelectedPalm] = useState('life-line');
  const [selectedFace, setSelectedFace] = useState('forehead');
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const activeData =
    mode === 'palmistry' ? PALM_FEATURES[selectedPalm] : SAMUDRIKA_ZONES[selectedFace];

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Cultural Reflection"
        title={mode === 'palmistry' ? 'Palm Self-Check (Cultural Guide)' : 'Posture & Feature Guide'}
        whatYouCanDo="Explore traditional symbols for self-reflection only. Palm lines and facial features never decide health, lifespan, or destiny."
        nextStepHint="Tap any highlighted part of the diagram to read its cultural meaning and scientific reality side-by-side."
      />
      {/* Explicit Ethical Boundary & Consent Banner */}
      <div className="rounded-2xl border border-[#0F766E]/45 bg-[#0F766E]/8 dark:bg-[#0F766E]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#34D399]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Explicit Consent & Scientific Non-Determinism Boundary</span>
          </div>
          <p className="text-xs text-[#252633] dark:text-[#E2DFEC] max-w-3xl leading-relaxed">
            Brihat Samhita & Samudrika Tilaka features are explored strictly as cultural iconography and reflective lore. Modern genetics and psychology confirm palm creases and facial geometry do NOT determine lifespan, health, morality, or personality.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer shrink-0 bg-white dark:bg-[#171B35] px-3.5 py-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E]">
          <input
            type="checkbox"
            checked={biometricsOptIn}
            onChange={(e) => onToggleBiometricsConsent(e.target.checked)}
            className="w-4 h-4 accent-[#6957A5]"
          />
          <span>Opt-in to image inspection</span>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              {mode === 'palmistry' ? 'Interactive Hastarekha Atlas' : 'Samudrika Proportion Guide'}
            </h2>
            <button
              type="button"
              onClick={() => onOpenCitation('SAM-68-01')}
              className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
            >
              [SAM-68-01]
            </button>
          </div>

          {mode === 'palmistry' ? (
            <PalmDiagramSvg selectedFeature={selectedPalm} onSelectFeature={setSelectedPalm} />
          ) : (
            <SamudrikaFaceSvg selectedZone={selectedFace} onSelectZone={setSelectedFace} />
          )}

          {/* Optional Consent-Gated Image Upload Slot */}
          <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] border border-[#E5DFD2] dark:border-[#2C345E] p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-[#171B35] dark:text-white">
              Optional Reference Photo (Local Session Only)
            </div>
            {biometricsOptIn ? (
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setUploadedName(e.target.files?.[0]?.name || null)}
                  className="block w-full text-xs"
                />
                {uploadedName && (
                  <div className="text-[#0F766E] dark:text-[#34D399] font-semibold">
                    Loaded locally: {uploadedName} (never uploaded to biometric profiling servers)
                  </div>
                )}
              </div>
            ) : (
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">
                Enable the consent toggle above to attach a local reference photo for side-by-side manual study.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {Object.entries(mode === 'palmistry' ? PALM_FEATURES : SAMUDRIKA_ZONES).map(([id, item]) => {
              const active = (mode === 'palmistry' ? selectedPalm : selectedFace) === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => (mode === 'palmistry' ? setSelectedPalm(id) : setSelectedFace(id))}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#6957A5] border-[#6957A5] text-white'
                      : 'bg-white dark:bg-[#1D2240] border-[#DDD6C7] dark:border-[#2C345E] text-[#252633] dark:text-[#D5D2E3] hover:border-[#6957A5]'
                  }`}
                >
                  {mode === 'palmistry' ? <Hand className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{item.title.split(' (')[0]}</span>
                </button>
              );
            })}
          </div>

          <ThreeLensCard
            title={activeData.title}
            lens={{
              observation: activeData.obs,
              traditional: activeData.trad,
              evidence: activeData.ev,
            }}
            citationIds={['SAM-68-01']}
            onOpenCitation={onOpenCitation}
          />
        </div>
      </div>
    </div>
  );
}

export function PsychologyView({
  habitLogs,
  onAddHabitLog,
  onOpenCitation,
}: {
  habitLogs: HabitLogEntry[];
  onAddHabitLog: (entry: { cue: string; routine: string; reflection: string }) => Promise<void>;
  onOpenCitation: (cid: string) => void;
}) {
  const [responses, setResponses] = useState<Record<string, number>>({
    bf1: 4, bf2: 2, bf3: 4, bf4: 2, bf5: 3, bf6: 3, bf7: 4, bf8: 2, bf9: 4, bf10: 2,
  });
  const [result, setResult] = useState<BigFiveResult | null>(null);
  const [reflectionNote, setReflectionNote] = useState('');
  const [savingHabit, setSavingHabit] = useState(false);

  const scoreTest = async (resp: Record<string, number>) => {
    const res = await fetch('/api/v1/calculations/psychology', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responses: resp }),
    });
    if (res.ok) setResult(await res.json());
  };

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Mind & Habits"
        title="Personality Style & Daily Habits"
        whatYouCanDo="Answer 10 quick self-reflection questions to see your everyday work and communication style, then save one small daily habit step."
        nextStepHint="Adjust the 1–5 sliders below and tap Score Reflection to see your summary."
      />
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              <GlossaryTerm term="Big Five" lookup="big_five" /> Reflection & Daily Habit Log
            </h2>
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
              10-item self-check (1 = Strongly Disagree, 5 = Strongly Agree). For everyday insight, not medical care.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOpenCitation('PSY-IPIP-1999')}
              className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
            >
              [PSY-IPIP-1999]
            </button>
            <button
              type="button"
              onClick={() => onOpenCitation('PSY-GOLL-1999')}
              className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
            >
              [PSY-GOLL-1999]
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BIG_FIVE_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] bg-[#F8F6F0] dark:bg-[#161B34] p-3.5 space-y-2"
            >
              <div className="text-xs font-medium text-[#171B35] dark:text-[#F2EFE9]">
                {idx + 1}. {item.prompt}
              </div>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setResponses({ ...responses, [item.id]: val })}
                    className={`flex-1 h-8 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                      responses[item.id] === val
                        ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                        : 'bg-white dark:bg-[#222A4A] border border-[#DDD6C7] dark:border-[#2C345E]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scoreTest(responses)}
          className="h-11 px-6 rounded-xl bg-[#0F766E] text-white text-sm font-bold cursor-pointer hover:opacity-95"
        >
          Compute Big Five & Implementation Plan
        </button>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Trait Profile
            </h3>
            <div className="space-y-3">
              {result.scores.map((s) => {
                const bandTone = s.band === 'High' ? 'positive' : s.band === 'Balanced' ? 'cosmic' : 'caution';
                return (
                  <div key={s.trait} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#171B35] dark:text-white inline-flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-[#6957A5] dark:text-[#C5A46D]" />
                        <span>{s.trait}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <PolarityBadge tone={bandTone} label={s.band} compact />
                        <span className="font-mono-tabular font-bold">{s.score}/100</span>
                      </div>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EEE8DC] dark:bg-[#222A4A] overflow-hidden">
                      <div
                        className={`h-full ${TONE_CLASSES[bandTone].bar}`}
                        style={{ width: `${s.score}%` }}
                      />
                    </div>
                    <p className="text-[#5A5C6E] dark:text-[#B8B5C8]">{s.strength}</p>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6] border-t border-[#EEE8DC] dark:border-[#262E54] pt-3">
              {result.limitationsNotice}
            </p>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Gollwitzer Implementation Intention & Habit Log
            </h3>
            <div className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 border border-[#E5DFD2] dark:border-[#2C345E] text-xs space-y-2">
              <div className="font-bold text-[#0F766E] dark:text-[#34D399]">Suggested Anchor</div>
              <p className="text-sm font-medium text-[#171B35] dark:text-white">
                {result.habitPlan.implementationIntention}
              </p>
              <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">Reward: {result.habitPlan.reward}</div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingHabit(true);
                try {
                  await onAddHabitLog({
                    cue: result.habitPlan.cue,
                    routine: result.habitPlan.routine,
                    reflection: reflectionNote || 'Completed scheduled anchor.',
                  });
                  setReflectionNote('');
                } finally {
                  setSavingHabit(false);
                }
              }}
              className="space-y-2.5"
            >
              <input
                type="text"
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
                placeholder="Log today's observation or friction note..."
                className="w-full h-10 px-3 rounded-lg border border-[#DDD6C7] dark:border-[#2C345E] bg-[#F8F6F0] dark:bg-[#161B34] text-xs"
              />
              <button
                type="submit"
                disabled={savingHabit}
                className="h-10 px-4 rounded-xl bg-[#171B35] dark:bg-[#6957A5] text-white text-xs font-bold cursor-pointer"
              >
                {savingHabit ? 'Logging...' : 'Log Habit Completion to Workspace'}
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {habitLogs.slice(0, 3).map((h) => (
                <div
                  key={h.id}
                  className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3 text-xs flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#171B35] dark:text-white">
                      {h.date} · {h.cue}
                    </div>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{h.reflection}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function GemstonesRemediesView({ onOpenCitation }: { onOpenCitation: (cid: string) => void }) {
  const [zeroCostOnly, setZeroCostOnly] = useState(true);

  const gems = [
    { id: 'sun', planet: 'Sun (Surya)', ratna: 'Ruby (Manikya)', mineral: 'Corundum Al2O3 · Mohs 9', zeroCost: 'Morning sunlight walk + truthful speech + offering water to plants' },
    { id: 'moon', planet: 'Moon (Chandra)', ratna: 'Pearl (Moti)', mineral: 'Organic CaCO3 · Mohs 2.5–4.5', zeroCost: 'Calm evening hydration + journaling + caring for elders' },
    { id: 'jupiter', planet: 'Jupiter (Guru)', ratna: 'Yellow Sapphire (Pukhraj)', mineral: 'Corundum Al2O3 · Mohs 9', zeroCost: 'Mentoring younger learners + donating books + ethical study' },
    { id: 'saturn', planet: 'Saturn (Shani)', ratna: 'Blue Sapphire (Neelam)', mineral: 'Corundum Al2O3 · Mohs 9', zeroCost: 'Punctual discipline + service to laborers + humility' },
    { id: 'mercury', planet: 'Mercury (Budha)', ratna: 'Emerald (Panna)', mineral: 'Beryl Be3Al2(SiO3)6 · Mohs 7.5–8', zeroCost: 'Listening carefully before speaking + mindful writing' },
  ];

  return (
    <div className="space-y-6">
      <PagePurposeHeader
        eyebrow="Calm Practices"
        title="Gemstones & Zero-Cost Everyday Remedies"
        whatYouCanDo="See honest mineral facts alongside free, practical habits of kindness and focus — with zero pressure to buy anything."
        nextStepHint="Keep 'Highlight Zero-Cost Practices' checked for simple daily actions, or uncheck it to compare gemstone minerals."
      />
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
            <Gem className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
              Gemstone Facts & Kind Habits (<GlossaryTerm term="Upaya" lookup="upaya" />)
            </h2>
            <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
              Always prioritizes free, ethical daily habits and generosity over buying expensive stones.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={zeroCostOnly}
              onChange={(e) => setZeroCostOnly(e.target.checked)}
              className="w-4 h-4 accent-[#059669]"
            />
            <span>Highlight Zero-Cost Practices</span>
          </label>
          <button
            type="button"
            onClick={() => onOpenCitation('RATNA-02-05')}
            className="font-mono text-xs text-[#6957A5] dark:text-[#C5A46D] hover:underline cursor-pointer"
          >
            [RATNA-02-05]
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#DDD6C7] dark:border-[#2C345E] text-[#5A5C6E] dark:text-[#9E9AB6]">
              <th className="py-2 pr-3">Planetary Archetype</th>
              {!zeroCostOnly && <th className="py-2 pr-3">Traditional Ratna</th>}
              {!zeroCostOnly && <th className="py-2 pr-3">Mineralogy (Verified)</th>}
              <th className="py-2">Zero-Cost Behavioral / Dana Practice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEE8DC] dark:divide-[#262E54]">
            {gems.map((g) => {
              const pv = PLANET_VISUALS[g.id];
              return (
                <tr key={g.planet} className="h-12">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-md border flex items-center justify-center text-sm font-bold shrink-0 ${pv?.accentClass || ''}`}
                      >
                        {pv?.glyph}
                      </span>
                      <span className="font-bold text-[#171B35] dark:text-white">{g.planet}</span>
                    </div>
                  </td>
                  {!zeroCostOnly && <td className="py-2.5 pr-3 font-medium">{g.ratna}</td>}
                  {!zeroCostOnly && <td className="py-2.5 pr-3 font-mono">{g.mineral}</td>}
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{g.zeroCost}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ThreeLensCard
        title="Mineralogy vs. Traditional Ratna Symbolism"
        lens={{
          observation: 'Gemstones such as Ruby and Sapphire are crystalline Aluminum Oxide (Al2O3, Mohs 9) colored by trace Cr, Fe, or Ti ions.',
          traditional: 'Ratna Pariksha pairs stones with planetary archetypes, yet warns that ungrounded purchase cannot substitute for character.',
          evidence: 'Gemstones carry zero empirically verified biophysical effect on career, health, or planetary events.',
        }}
        citationIds={['RATNA-02-05']}
        onOpenCitation={onOpenCitation}
      />
    </div>
  );
}
