import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  FlaskConical,
  Printer,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { ThreeLensCard } from '../components/ThreeLensCard';
import type {
  CombinedAnalysisResponse,
  DomainId,
  InputCertainty,
  ProvenanceLabel,
  SavedReport,
} from '../types/cosmic';

const CERTAINTY_BADGE: Record<InputCertainty, string> = {
  verified: 'bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399] border-[#0F766E]/30',
  user_assumption: 'bg-[#6957A5]/15 text-[#6957A5] dark:text-[#C5A46D] border-[#6957A5]/30',
  estimated: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  missing: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

const CERTAINTY_LABEL: Record<InputCertainty, string> = {
  verified: 'Verified',
  user_assumption: 'User Assumption',
  estimated: 'Estimated / Provisional',
  missing: 'Missing / Skipped',
};

const PROVENANCE_COLOR: Record<ProvenanceLabel, string> = {
  'Calculated result': 'bg-[#0E7490]/15 text-[#0E7490] dark:text-[#38BDF8]',
  'Retrieved source information': 'bg-[#755A2A]/15 text-[#755A2A] dark:text-[#C5A46D]',
  'Traditional interpretation': 'bg-[#6957A5]/15 text-[#6957A5] dark:text-[#C5A46D]',
  'Psychological reflection': 'bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399]',
  'User-provided information': 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  'Evidence-based information': 'bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399]',
  'Hypothetical scenario': 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  'Uncertain or approximate result': 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toMarkdownExport(report: CombinedAnalysisResponse): string {
  const mod = report.modularReport;
  const lines: string[] = [
    `# Cosmic Intelligence Report — ${report.profileName}`,
    `- Generated: ${report.createdAt}`,
    `- Systems: ${report.selectedSystems.join(', ')}`,
  ];
  if (mod) {
    lines.push(`- Goal: ${mod.goalPlan.goalCategory}`);
    lines.push(`- Preset: ${mod.presetId} | Depth: ${mod.explanationLevel} | Analytical: ${mod.analyticalMode ? 'Yes' : 'No'} | Language: ${mod.language}`);
    lines.push(`- Pinned Methodology: v${mod.methodologySnapshot.methodologyVersion} (${mod.methodologySnapshot.ayanamsa} / ${mod.methodologySnapshot.numerologyRulePack})`);
    lines.push(`- Model Used: ${mod.methodologySnapshot.modelUsed}`);
    lines.push('');
    for (const sec of mod.sections) {
      lines.push(`## ${sec.title} _(${sec.provenance})_`);
      lines.push(sec.summary);
      for (const b of sec.bullets) lines.push(`- ${b}`);
      if (sec.analyticalDetails) lines.push(`> **Analytical Note:** ${sec.analyticalDetails}`);
      if (sec.citationIds?.length) lines.push(`Sources: ${sec.citationIds.map((c) => `[${c}]`).join(' ')}`);
      lines.push('');
    }
  } else {
    lines.push('');
    lines.push(`## Executive Observation\n${report.threeLensSummary.observation}\n`);
    lines.push(`## Traditional Citations\n${report.threeLensSummary.traditional}\n`);
    lines.push(`## Evidence & Limits\n${report.threeLensSummary.evidence}\n`);
  }
  return lines.join('\n');
}

export function ModularReportView({
  report,
  savedNotice,
  parentReportId,
  onSaveReport,
  onOpenCitation,
}: {
  report: CombinedAnalysisResponse;
  savedNotice: boolean;
  parentReportId?: string;
  onSaveReport: (rep: {
    parentReportId?: string;
    title: string;
    type: SavedReport['type'];
    summary: string;
    systems: DomainId[];
    citationIds: string[];
    payload?: unknown;
  }) => Promise<void>;
  onOpenCitation: (cid: string) => void;
}) {
  const [viewTab, setViewTab] = useState<'sections' | 'three_lens' | 'certainty'>('sections');
  const mod = report.modularReport;

  return (
    <div className="space-y-6">
      {/* Report Header & Export Bar */}
      <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span className="px-2.5 py-0.5 rounded bg-[#171B35] text-white">
              {mod ? mod.presetId.replace('_', ' ') : 'Combined Report'}
            </span>
            {mod && (
              <>
                <span className="px-2.5 py-0.5 rounded bg-[#6957A5]/15 text-[#6957A5] dark:text-[#C5A46D]">
                  Depth: {mod.explanationLevel}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#755A2A]/15 text-[#755A2A] dark:text-[#C5A46D]">
                  {mod.language}
                </span>
                {mod.analyticalMode && (
                  <span className="px-2.5 py-0.5 rounded bg-[#0F766E]/15 text-[#0F766E] dark:text-[#34D399] inline-flex items-center gap-1">
                    <FlaskConical className="w-3 h-3" />
                    <span>Analytical Perspective</span>
                  </span>
                )}
              </>
            )}
          </div>
          <h3 className="font-display text-2xl font-bold text-[#171B35] dark:text-white">
            {mod ? `${report.profileName} · ${mod.goalPlan.goalCategory}` : `Unified Report · ${report.profileName}`}
          </h3>
          <p className="text-xs text-[#5A5C6E] dark:text-[#B8B5C8]">
            {report.selectedSystems.length} systems synthesized · {report.citations.length} verified citations
            {mod ? ` · Methodology v${mod.methodologySnapshot.methodologyVersion} (${mod.methodologySnapshot.ayanamsa})` : ''}
            {report.aiSynthesisUsed ? ` · AI: ${mod?.methodologySnapshot.modelUsed || 'gemini'}` : ' · Deterministic Engine'}
            {mod?.tokensUsed ? ` · ${mod.tokensUsed} tokens ($${(mod.telemetryCostUsd || 0).toFixed(4)})` : ''}
          </p>
          {report.aiSynthesisError && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              AI enhancement note: {report.aiSynthesisError}. Deterministic synthesis rendered safely.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 no-print shrink-0">
          <button
            type="button"
            onClick={() =>
              onSaveReport({
                parentReportId,
                title: `${report.profileName} — ${mod?.goalPlan.goalCategory || 'Combined Analysis'}`,
                type: 'Combined Analysis',
                summary: report.threeLensSummary.observation,
                systems: report.selectedSystems,
                citationIds: report.citations.map((c) => c.citationId),
                payload: report,
              })
            }
            className="h-9 px-3.5 rounded-xl bg-[#0F766E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savedNotice ? 'Saved Snapshot' : parentReportId ? 'Save New Version' : 'Save Report'}</span>
          </button>
          <button
            type="button"
            onClick={() => triggerDownload(`${report.profileName.replace(/\s+/g, '_')}_report.md`, toMarkdownExport(report), 'text/markdown')}
            className="h-9 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
          <button
            type="button"
            onClick={() => triggerDownload(`${report.profileName.replace(/\s+/g, '_')}_report.json`, JSON.stringify(report, null, 2), 'application/json')}
            className="h-9 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3 rounded-xl border border-[#DDD6C7] dark:border-[#2C345E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-wrap gap-2 no-print">
        {[
          { id: 'sections', label: `Modular Sections (${mod?.sections.length || 0})` },
          { id: 'three_lens', label: `Three-Lens & Domain Cards (${report.perDomainInsights.length})` },
          { id: 'certainty', label: 'Input Certainty & Validation Checks' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setViewTab(t.id as typeof viewTab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
              viewTab === t.id
                ? 'bg-[#171B35] dark:bg-[#6957A5] text-white'
                : 'bg-[#EEE8DC] dark:bg-[#222A4A] text-[#252633] dark:text-[#D5D2E3]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MODULAR REPORT SECTIONS */}
      {viewTab === 'sections' && mod && (
        <div className="space-y-4">
          {mod.sections.map((sec, idx) => (
            <article
              key={sec.id}
              className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#6957A5] dark:text-[#C5A46D]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                    {sec.title}
                  </h4>
                </div>
                <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${PROVENANCE_COLOR[sec.provenance]}`}>
                  {sec.provenance}
                </span>
              </div>

              <p className="text-sm text-[#252633] dark:text-[#E2DFEC] leading-relaxed">{sec.summary}</p>

              {sec.bullets.length > 0 && (
                <ul className="space-y-1.5 text-xs text-[#252633] dark:text-[#D5D2E3] list-disc pl-5">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {sec.analyticalDetails && (
                <div className="rounded-xl bg-[#0F766E]/8 dark:bg-[#0F766E]/15 border border-[#0F766E]/30 p-3 text-xs text-[#252633] dark:text-[#E2DFEC]">
                  <span className="font-bold text-[#0F766E] dark:text-[#34D399]">Analytical / Research Perspective: </span>
                  {sec.analyticalDetails}
                </div>
              )}

              {sec.citationIds && sec.citationIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sec.citationIds.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onOpenCitation(cid)}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[#EEE8DC] dark:bg-[#222A4A] text-[#755A2A] dark:text-[#C5A46D] hover:bg-[#6957A5] hover:text-white cursor-pointer"
                    >
                      [{cid}]
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: THREE-LENS EXECUTIVE & PER-DOMAIN */}
      {(viewTab === 'three_lens' || !mod) && (
        <div className="space-y-6">
          <ThreeLensCard
            title="Executive Three-Lens Summary"
            lens={report.threeLensSummary}
            citationIds={report.citations.map((c) => c.citationId)}
            onOpenCitation={onOpenCitation}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#0F766E] dark:text-[#34D399]">
                Cross-System Convergences
              </h4>
              {report.convergences.map((conv) => (
                <div key={conv.theme} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-1.5 text-xs">
                  <div className="font-bold text-sm text-[#171B35] dark:text-white">{conv.theme}</div>
                  <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{conv.summary}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#755A2A] dark:text-[#C5A46D]">
                Methodological Tensions (Preserved Transparently)
              </h4>
              {report.methodologicalTensions.map((ten) => (
                <div key={ten.topic} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-4 space-y-1.5 text-xs">
                  <div className="font-bold text-sm text-[#171B35] dark:text-white">{ten.topic}</div>
                  <div className="text-[#6957A5] dark:text-[#C5A46D] font-semibold">
                    {ten.systemA} vs. {ten.systemB}
                  </div>
                  <p className="text-[#252633] dark:text-[#D9D6E6] leading-relaxed">{ten.explanation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {report.perDomainInsights.map((d) => (
              <ThreeLensCard
                key={d.domain}
                title={d.title}
                lens={{ observation: d.observation, traditional: d.traditional, evidence: d.evidence }}
                citationIds={d.citationIds}
                onOpenCitation={onOpenCitation}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INPUT CERTAINTY & LAYER 6 VALIDATION CHECKS */}
      {viewTab === 'certainty' && mod && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
            <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
              Input Certainty Audit (Honest Provenance)
            </h4>
            <div className="divide-y divide-[#EEE8DC] dark:divide-[#262E54] text-xs">
              {mod.goalPlan.requiredInputsStatus.map((item) => (
                <div key={item.field} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#171B35] dark:text-white">{item.label}</div>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">{item.value}</div>
                    <div className="text-[11px] text-[#5A5C6E] dark:text-[#9E9AB6]">{item.impactNote}</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${CERTAINTY_BADGE[item.certainty]}`}
                  >
                    {CERTAINTY_LABEL[item.certainty]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
                <span>Layer 6 Output Validation</span>
              </h4>
              <div className="space-y-2 text-xs">
                {mod.validationChecks.map((vc) => (
                  <div key={vc.check} className="rounded-xl bg-[#F8F6F0] dark:bg-[#161B34] p-3 flex items-start gap-2.5">
                    {vc.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold text-[#171B35] dark:text-white">{vc.check}</div>
                      <div className="text-[#5A5C6E] dark:text-[#B8B5C8]">{vc.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDD6C7] dark:border-[#2C345E] bg-white dark:bg-[#1D2240] p-5 space-y-3">
              <h4 className="font-display text-xl font-bold text-[#171B35] dark:text-white">
                Excluded Systems (Noise Reduction)
              </h4>
              <div className="space-y-2 text-xs">
                {mod.goalPlan.excludedSystems.map((ex) => (
                  <div key={ex.domain} className="rounded-xl border border-[#EEE8DC] dark:border-[#262E54] p-3">
                    <span className="font-mono font-bold uppercase text-[#6957A5] dark:text-[#C5A46D]">
                      {ex.domain}
                    </span>
                    <div className="text-[#5A5C6E] dark:text-[#B8B5C8] mt-0.5">{ex.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
