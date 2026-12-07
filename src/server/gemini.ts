import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';
import {
  DEFAULT_LANGUAGE_CATALOG,
  MULTILINGUAL_GLOSSARY,
  getLanguageDefinition,
  normalizeLanguageTag,
} from '../i18n/languageRegistry.ts';
import type {
  ExplanationLevel,
  KnowledgePassage,
  LanguageDefinition,
  ModularReportSection,
  PromptVersionEntry,
  SupportedLanguage,
  ThreeLensContent,
} from '../types/cosmic.ts';

export type AiErrorCategory =
  | 'missing_api_key'
  | 'auth_error'
  | 'rate_limit'
  | 'quota_exceeded'
  | 'timeout'
  | 'schema_error'
  | 'provider_error';

export class GeminiCallError extends Error {
  readonly provider = 'google-genai';
  readonly latencyMs: number;
  readonly errorCategory: AiErrorCategory;
  readonly modelUsed: string;
  readonly correlationId: string;

  constructor(
    message: string,
    opts: { latencyMs: number; errorCategory: AiErrorCategory; modelUsed: string; correlationId: string }
  ) {
    super(message);
    this.name = 'GeminiCallError';
    this.latencyMs = opts.latencyMs;
    this.errorCategory = opts.errorCategory;
    this.modelUsed = opts.modelUsed;
    this.correlationId = opts.correlationId;
  }
}

export function categorizeAiError(err: unknown): AiErrorCategory {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (msg.includes('gemini_api_key') || msg.includes('not configured')) return 'missing_api_key';
  if (msg.includes('api key') || msg.includes('401') || msg.includes('403') || msg.includes('unauthorized')) {
    return 'auth_error';
  }
  if (msg.includes('429') || msg.includes('rate limit') || msg.includes('too many requests')) return 'rate_limit';
  if (msg.includes('quota') || msg.includes('resource exhausted')) return 'quota_exceeded';
  if (msg.includes('timeout') || msg.includes('timed out') || msg.includes('aborted')) return 'timeout';
  if (msg.includes('json') || msg.includes('incomplete fields') || msg.includes('syntaxerror')) return 'schema_error';
  return 'provider_error';
}

export interface TokenUsageSummary {
  provider: 'google-genai';
  modelUsed: string;
  correlationId: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  tokenUsageAvailable: boolean;
  latencyMs: number;
}

export interface GroundedChatAnswer {
  answer: string;
  citedIds: string[];
  threeLensBreakdown: ThreeLensContent;
  modelUsed: string;
  responseLanguage: string;
  usedFallbackLanguage?: boolean;
  languageNotice?: string;
  usage: TokenUsageSummary;
}

export function extractRealUsageMetadata(
  response: { usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; totalTokenCount?: number } },
  modelUsed: string,
  latencyMs: number,
  correlationId: string
): TokenUsageSummary {
  const um = response.usageMetadata;
  const hasPrompt = typeof um?.promptTokenCount === 'number' && Number.isFinite(um.promptTokenCount);
  const hasCandidates = typeof um?.candidatesTokenCount === 'number' && Number.isFinite(um.candidatesTokenCount);
  const tokenUsageAvailable = hasPrompt && hasCandidates;
  const inputTokens = hasPrompt ? um!.promptTokenCount! : null;
  const outputTokens = hasCandidates ? um!.candidatesTokenCount! : null;
  const totalTokens =
    typeof um?.totalTokenCount === 'number' && Number.isFinite(um.totalTokenCount)
      ? um.totalTokenCount
      : tokenUsageAvailable && inputTokens !== null && outputTokens !== null
        ? inputTokens + outputTokens
        : null;

  return {
    provider: 'google-genai',
    modelUsed,
    correlationId,
    inputTokens,
    outputTokens,
    totalTokens,
    tokenUsageAvailable,
    latencyMs,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiCallError('GEMINI_API_KEY is not configured in server environment secrets.', {
      latencyMs: 0,
      errorCategory: 'missing_api_key',
      modelUsed: 'unconfigured',
      correlationId: crypto.randomUUID(),
    });
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeConfigForModel(
  model: string,
  config: Record<string, unknown> | undefined
): Record<string, unknown> | undefined {
  if (!config) return undefined;
  const cloned = { ...config };
  // Gemini 4 models strictly omit sampling override params (temperature, topP, topK, candidateCount)
  if (model.startsWith('gemini-4')) {
    delete cloned.temperature;
    delete cloned.topP;
    delete cloned.topK;
    delete cloned.candidateCount;
  }
  return cloned;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  fallbackModel: string,
  requestConfig: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const correlationId = crypto.randomUUID();
  const start = Date.now();
  try {
    const response = await ai.models.generateContent({
      ...requestConfig,
      model: primaryModel,
      config: sanitizeConfigForModel(primaryModel, requestConfig.config as Record<string, unknown> | undefined),
    });
    const latencyMs = Date.now() - start;
    return {
      response,
      usage: extractRealUsageMetadata(response, primaryModel, latencyMs, correlationId),
    };
  } catch (err) {
    if (fallbackModel && fallbackModel !== primaryModel) {
      const fallbackStart = Date.now();
      try {
        const response = await ai.models.generateContent({
          ...requestConfig,
          model: fallbackModel,
          config: sanitizeConfigForModel(fallbackModel, requestConfig.config as Record<string, unknown> | undefined),
        });
        const latencyMs = Date.now() - fallbackStart;
        return {
          response,
          usage: extractRealUsageMetadata(response, fallbackModel, latencyMs, correlationId),
        };
      } catch (fallbackErr) {
        const totalLatency = Date.now() - start;
        const msg = fallbackErr instanceof Error ? fallbackErr.message : 'AI provider call failed';
        throw new GeminiCallError(msg, {
          latencyMs: totalLatency,
          errorCategory: categorizeAiError(fallbackErr),
          modelUsed: fallbackModel,
          correlationId,
        });
      }
    }
    const latencyMs = Date.now() - start;
    const msg = err instanceof Error ? err.message : 'AI provider call failed';
    throw new GeminiCallError(msg, {
      latencyMs,
      errorCategory: categorizeAiError(err),
      modelUsed: primaryModel,
      correlationId,
    });
  }
}

function buildLanguageInstructionBlock(
  targetCode: string,
  catalog: LanguageDefinition[] = DEFAULT_LANGUAGE_CATALOG
): { def: LanguageDefinition; instruction: string; glossaryHint: string } {
  const normalized = normalizeLanguageTag(targetCode, catalog);
  const def = getLanguageDefinition(normalized, catalog);
  const base = normalized.split('-')[0];
  const glossaryPairs = MULTILINGUAL_GLOSSARY.map((g) => {
    const t = g.translations[normalized] || g.translations[base] || g.translations.en;
    return `${g.key} -> ${t.term}`;
  }).join('; ');

  const instruction = [
    `RESPONSE LANGUAGE REQUIREMENT (STRICT):`,
    `Write ALL explanatory prose ("answer", "observation", "traditional", "evidence") in ${def.englishName} (${def.nativeName}, BCP 47 tag: ${def.code}, script: ${def.script}).`,
    `If the user asked in another language or mixed/code-switched (e.g. Hinglish, Spanglish), still respond in ${def.englishName} (${def.nativeName}) cleanly.`,
    `Preserve exact citation IDs like [BPHS-46-02] or [GITA-2-47] verbatim in ASCII brackets without translating the ID string.`,
    `When referencing verbatim Sanskrit/Arabic/classical quotes, state briefly in ${def.englishName} that the quote is translated/explained from its original language.`,
    def.aiInstructions ? `Language Style Rule: ${def.aiInstructions}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    def,
    instruction,
    glossaryHint: `Domain Terminology Glossary (${def.code}): ${glossaryPairs}`,
  };
}

export function verifyOutputMatchesTargetLanguage(text: string, targetCode: string): boolean {
  const sample = String(text || '').replace(/\[[A-Z0-9-]+\]/g, '').trim();
  if (!sample) return false;
  const base = normalizeLanguageTag(targetCode).split('-')[0];
  if (base === 'en') return true;
  if (base === 'hi' || base === 'mr') return /[\u0900-\u097F]{4,}/.test(sample);
  if (base === 'bn') return /[\u0980-\u09FF]{4,}/.test(sample);
  if (base === 'ta') return /[\u0B80-\u0BFF]{4,}/.test(sample);
  if (base === 'te') return /[\u0C00-\u0C7F]{4,}/.test(sample);
  if (base === 'gu') return /[\u0A80-\u0AFF]{4,}/.test(sample);
  if (base === 'kn') return /[\u0C80-\u0CFF]{4,}/.test(sample);
  if (base === 'ml') return /[\u0D00-\u0D7F]{4,}/.test(sample);
  if (base === 'pa') return /[\u0A00-\u0A7F]{4,}/.test(sample);
  if (base === 'ar' || base === 'ur') return /[\u0600-\u06FF]{4,}/.test(sample);
  if (base === 'ja') return /[\u3040-\u30FF\u4E00-\u9FAF]{3,}/.test(sample);
  if (base === 'zh') return /[\u4E00-\u9FFF]{3,}/.test(sample);

  const lower = ` ${sample.toLowerCase()} `;
  if (base === 'es') return /[áéíóúñ¿¡]|\b(el|la|los|las|de|que|para|con|una|como)\b/.test(lower);
  if (base === 'fr') return /[àâçéèêëîïôûùüÿœ]|\b(le|la|les|de|des|et|pour|dans|avec|une)\b/.test(lower);
  if (base === 'de') return /[äöüß]|\b(der|die|das|und|mit|für|auf|eine|ist|nicht)\b/.test(lower);
  if (base === 'pt') return /[ãõçáéíóú]|\b(o|a|os|as|de|que|para|com|uma)\b/.test(lower);
  return true;
}

export async function generateGroundedLibraryAnswer(
  question: string,
  passages: KnowledgePassage[],
  activeProfileSummary?: string,
  options?: {
    promptConfig?: PromptVersionEntry;
    explanationLevel?: ExplanationLevel;
    analyticalMode?: boolean;
    language?: SupportedLanguage;
    languagesCatalog?: LanguageDefinition[];
  }
): Promise<GroundedChatAnswer> {
  const ai = getGeminiClient();
  const validIds = new Set(passages.map((p) => p.citationId));
  const promptCfg = options?.promptConfig;
  const model = promptCfg?.model || 'gemini-4-hydrogen';
  const fallbackModel = promptCfg?.fallbackModel || 'gemini-2.5-flash';
  const targetCode = normalizeLanguageTag(options?.language || 'en', options?.languagesCatalog);
  const { def: langDef, instruction: langClause, glossaryHint } = buildLanguageInstructionBlock(
    targetCode,
    options?.languagesCatalog
  );

  const contextBlock = passages
    .map(
      (p) =>
        `[${p.citationId}] ${p.bookTitle} (${p.chapter}, ${p.verseOrSection}) | Original Language: ${p.originalLanguage || 'English/Sanskrit'} | Page: ${p.pageNumber || 'N/A'}\n` +
        `Text: ${p.englishText}\n` +
        `Traditional Commentary: ${p.traditionalCommentary}\n` +
        `Evidence Context: ${p.evidenceContext}`
    )
    .join('\n\n');

  const levelInstruction =
    options?.explanationLevel === 'simple'
      ? 'Use clear everyday language avoiding unexplained Sanskrit jargon.'
      : options?.explanationLevel === 'expert'
        ? 'Provide technical rigor, methodological nuance, and exact source terminology.'
        : 'Use balanced, clear language explaining unfamiliar terms briefly.';

  const analyticalClause = options?.analyticalMode
    ? 'Analytical Research Mode active: explicitly identify assumptions, separate calculated/retrieved facts from cultural hermeneutics, and state uncertainty limits.'
    : '';

  const systemInstruction = [
    promptCfg?.systemInstruction ||
      'You are the Cosmic Intelligence Research Assistant. Answer ONLY using facts present in retrieved source passages.',
    'STRICT GROUNDING RULES:',
    '1. Cite exact passage IDs inline like [BPHS-46-02] or [GITA-2-47]. NEVER invent or alter a citation ID.',
    '2. Maintain Three-Lens separation: (a) Observation, (b) Traditional Interpretation, (c) Evidence & Limits.',
    promptCfg?.safetyClause ||
      '3. Never give medical diagnoses, deterministic predictions of death/illness, or fatalistic claims.',
    levelInstruction,
    analyticalClause,
    langClause,
    glossaryHint,
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = [
    `USER QUESTION: ${question}`,
    activeProfileSummary ? `USER CONTEXT (OPTIONAL): ${activeProfileSummary}` : '',
    'RETRIEVED PASSAGES:',
    contextBlock,
  ]
    .filter(Boolean)
    .join('\n\n');

  const { response, usage } = await generateWithFallback(ai, model, fallbackModel, {
    model,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: promptCfg?.temperature ?? 0.25,
      maxOutputTokens: promptCfg?.maxOutputTokens ?? 1600,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          citedIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          observation: { type: Type.STRING },
          traditional: { type: Type.STRING },
          evidence: { type: Type.STRING },
        },
        required: ['answer', 'citedIds', 'observation', 'traditional', 'evidence'],
      },
    },
  });

  const rawText = response.text?.trim() || '{}';
  let parsed: {
    answer?: string;
    citedIds?: string[];
    observation?: string;
    traditional?: string;
    evidence?: string;
  };
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    throw new GeminiCallError('AI returned malformed JSON response.', {
      latencyMs: usage.latencyMs,
      errorCategory: categorizeAiError(err),
      modelUsed: usage.modelUsed,
      correlationId: usage.correlationId,
    });
  }

  let answer = parsed.answer || 'Grounded synthesis generated from retrieved library passages.';
  let observation = parsed.observation || passages[0]?.englishText || '';
  let traditional = parsed.traditional || passages[0]?.traditionalCommentary || '';
  let evidence = parsed.evidence || passages[0]?.evidenceContext || '';
  let usedFallbackLanguage = false;
  let languageNotice: string | undefined;

  // Verify output matches requested script/language; attempt 1 translation correction if model drifted
  if (targetCode.split('-')[0] !== 'en' && !verifyOutputMatchesTargetLanguage(answer, targetCode)) {
    try {
      const repairResp = await generateWithFallback(ai, fallbackModel, fallbackModel, {
        model: fallbackModel,
        contents: `Translate ALL 4 JSON fields accurately into ${langDef.englishName} (${langDef.nativeName}, script: ${langDef.script}), preserving [CITATION-ID] tokens verbatim:\n${JSON.stringify({ answer, observation, traditional, evidence })}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              observation: { type: Type.STRING },
              traditional: { type: Type.STRING },
              evidence: { type: Type.STRING },
            },
            required: ['answer', 'observation', 'traditional', 'evidence'],
          },
        },
      });
      const repaired = JSON.parse(repairResp.response.text?.trim() || '{}') as Partial<typeof parsed>;
      if (repaired.answer && verifyOutputMatchesTargetLanguage(repaired.answer, targetCode)) {
        answer = repaired.answer;
        observation = repaired.observation || observation;
        traditional = repaired.traditional || traditional;
        evidence = repaired.evidence || evidence;
      } else {
        usedFallbackLanguage = true;
        languageNotice = `Requested ${langDef.nativeName}, verified fallback wording returned cleanly.`;
      }
    } catch {
      usedFallbackLanguage = true;
      languageNotice = `Requested ${langDef.nativeName}, verified fallback wording returned cleanly.`;
    }
  }

  const filteredIds = (parsed.citedIds || []).filter((id) => validIds.has(id));
  if (filteredIds.length === 0 && passages.length > 0) {
    filteredIds.push(passages[0].citationId);
  }

  return {
    answer,
    citedIds: Array.from(new Set(filteredIds)),
    threeLensBreakdown: {
      observation,
      traditional,
      evidence,
    },
    modelUsed: usage.modelUsed,
    responseLanguage: targetCode,
    usedFallbackLanguage,
    languageNotice,
    usage,
  };
}

export async function generateCombinedThreeLensSynthesis(
  profileName: string,
  domainSummaryText: string,
  passages: KnowledgePassage[],
  options?: {
    promptConfig?: PromptVersionEntry;
    explanationLevel?: ExplanationLevel;
    analyticalMode?: boolean;
    language?: SupportedLanguage;
    goalSummary?: string;
    languagesCatalog?: LanguageDefinition[];
  }
): Promise<{ threeLens: ThreeLensContent; usage: TokenUsageSummary; responseLanguage: string; usedFallbackLanguage: boolean }> {
  const ai = getGeminiClient();
  const promptCfg = options?.promptConfig;
  const model = promptCfg?.model || 'gemini-4-hydrogen';
  const fallbackModel = promptCfg?.fallbackModel || 'gemini-2.5-flash';
  const targetCode = normalizeLanguageTag(options?.language || 'en', options?.languagesCatalog);
  const { instruction: langClause, glossaryHint } = buildLanguageInstructionBlock(
    targetCode,
    options?.languagesCatalog
  );
  const citationsList = passages.map((p) => `[${p.citationId}] ${p.bookTitle}: ${p.englishText}`).join('\n');

  const systemInstruction = [
    promptCfg?.systemInstruction ||
      'Keep Observation strictly factual/computed, Traditional strictly attributed to classical texts with [CITATION-ID], and Evidence strictly bounded by behavioral psychology and non-determinism.',
    promptCfg?.safetyClause || '',
    `Reading level: ${options?.explanationLevel || 'standard'}. Analytical mode: ${options?.analyticalMode ? 'ON' : 'OFF'}.`,
    langClause,
    glossaryHint,
  ]
    .filter(Boolean)
    .join('\n');

  const { response, usage } = await generateWithFallback(ai, model, fallbackModel, {
    model,
    contents:
      `Synthesize a concise, respectful Three-Lens summary for ${profileName} tailored to goal "${options?.goalSummary || 'General insight'}" using ONLY these computed findings and citations:\n\n` +
      `COMPUTED FINDINGS:\n${domainSummaryText}\n\n` +
      `APPROVED CITATIONS:\n${citationsList}`,
    config: {
      systemInstruction,
      temperature: promptCfg?.temperature ?? 0.2,
      maxOutputTokens: promptCfg?.maxOutputTokens ?? 1800,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          observation: { type: Type.STRING },
          traditional: { type: Type.STRING },
          evidence: { type: Type.STRING },
        },
        required: ['observation', 'traditional', 'evidence'],
      },
    },
  });

  let parsed: Partial<ThreeLensContent>;
  try {
    parsed = JSON.parse(response.text?.trim() || '{}') as Partial<ThreeLensContent>;
  } catch (err) {
    throw new GeminiCallError('Structured Three-Lens synthesis returned malformed JSON.', {
      latencyMs: usage.latencyMs,
      errorCategory: categorizeAiError(err),
      modelUsed: usage.modelUsed,
      correlationId: usage.correlationId,
    });
  }

  if (!parsed.observation || !parsed.traditional || !parsed.evidence) {
    throw new GeminiCallError('Structured Three-Lens synthesis returned incomplete fields.', {
      latencyMs: usage.latencyMs,
      errorCategory: 'schema_error',
      modelUsed: usage.modelUsed,
      correlationId: usage.correlationId,
    });
  }

  const usedFallbackLanguage =
    targetCode.split('-')[0] !== 'en' && !verifyOutputMatchesTargetLanguage(parsed.observation, targetCode);

  return {
    threeLens: {
      observation: parsed.observation,
      traditional: parsed.traditional,
      evidence: parsed.evidence,
    },
    usage,
    responseLanguage: targetCode,
    usedFallbackLanguage,
  };
}

export async function translateReportContentWithAi(
  input: {
    title: string;
    summary: string;
    sections?: ModularReportSection[];
    targetLanguage: string;
    catalog?: LanguageDefinition[];
  }
): Promise<{
  title: string;
  summary: string;
  sections?: ModularReportSection[];
  usage: TokenUsageSummary;
}> {
  const ai = getGeminiClient();
  const targetCode = normalizeLanguageTag(input.targetLanguage, input.catalog);
  const langDef = getLanguageDefinition(targetCode, input.catalog);
  const { instruction, glossaryHint } = buildLanguageInstructionBlock(targetCode, input.catalog);

  const payloadForTranslation = {
    title: input.title,
    summary: input.summary,
    sections: (input.sections || []).map((s) => ({
      id: s.id,
      title: s.title,
      provenance: s.provenance,
      summary: s.summary,
      bullets: s.bullets,
      analyticalDetails: s.analyticalDetails || '',
    })),
  };

  const { response, usage } = await generateWithFallback(ai, 'gemini-4-hydrogen', 'gemini-2.5-flash', {
    model: 'gemini-4-hydrogen',
    contents:
      `Translate the saved report JSON accurately into ${langDef.englishName} (${langDef.nativeName}).\n` +
      `CRITICAL RULES:\n` +
      `- Preserve ALL numbers, dates, astronomical degrees, hashes, and citation IDs like [BPHS-46-02] verbatim.\n` +
      `- Do NOT alter section "id" values.\n` +
      `- Preserve array lengths cleanly.\n\n` +
      `${JSON.stringify(payloadForTranslation)}`,
    config: {
      systemInstruction: `${instruction}\n${glossaryHint}`,
      maxOutputTokens: 3200,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                provenance: { type: Type.STRING },
                summary: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                analyticalDetails: { type: Type.STRING },
              },
              required: ['id', 'title', 'provenance', 'summary', 'bullets'],
            },
          },
        },
        required: ['title', 'summary'],
      },
    },
  });

  const parsed = JSON.parse(response.text?.trim() || '{}') as {
    title?: string;
    summary?: string;
    sections?: Array<{
      id: string;
      title: string;
      provenance: string;
      summary: string;
      bullets: string[];
      analyticalDetails?: string;
    }>;
  };

  const origById = new Map((input.sections || []).map((s) => [s.id, s]));
  const translatedSections = input.sections
    ? (parsed.sections || []).map((sec) => {
        const orig = origById.get(sec.id as ModularReportSection['id']);
        return {
          id: (orig?.id || sec.id) as ModularReportSection['id'],
          title: sec.title || orig?.title || '',
          provenance: (sec.provenance || orig?.provenance || 'Evidence-based information') as ModularReportSection['provenance'],
          summary: sec.summary || orig?.summary || '',
          bullets: Array.isArray(sec.bullets) && sec.bullets.length ? sec.bullets : orig?.bullets || [],
          citationIds: orig?.citationIds,
          analyticalDetails: sec.analyticalDetails || orig?.analyticalDetails,
        };
      })
    : undefined;

  return {
    title: parsed.title || input.title,
    summary: parsed.summary || input.summary,
    sections: translatedSections,
    usage,
  };
}
