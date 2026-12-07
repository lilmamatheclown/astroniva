import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  ExplanationLevel,
  KnowledgePassage,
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

async function generateWithFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  fallbackModel: string,
  requestConfig: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const correlationId = crypto.randomUUID();
  const start = Date.now();
  try {
    const response = await ai.models.generateContent({ ...requestConfig, model: primaryModel });
    const latencyMs = Date.now() - start;
    return {
      response,
      usage: extractRealUsageMetadata(response, primaryModel, latencyMs, correlationId),
    };
  } catch (err) {
    if (fallbackModel && fallbackModel !== primaryModel) {
      const fallbackStart = Date.now();
      try {
        const response = await ai.models.generateContent({ ...requestConfig, model: fallbackModel });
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

export async function generateGroundedLibraryAnswer(
  question: string,
  passages: KnowledgePassage[],
  activeProfileSummary?: string,
  options?: {
    promptConfig?: PromptVersionEntry;
    explanationLevel?: ExplanationLevel;
    analyticalMode?: boolean;
    language?: SupportedLanguage;
  }
): Promise<GroundedChatAnswer> {
  const ai = getGeminiClient();
  const validIds = new Set(passages.map((p) => p.citationId));
  const promptCfg = options?.promptConfig;
  const model = promptCfg?.model || 'gemini-4-hydrogen';
  const fallbackModel = promptCfg?.fallbackModel || 'gemini-2.5-flash';

  const contextBlock = passages
    .map(
      (p) =>
        `[${p.citationId}] ${p.bookTitle} (${p.chapter}, ${p.verseOrSection}) | Tradition: ${p.tradition}\n` +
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

  const langClause =
    options?.language === 'Hindi'
      ? 'Write the main prose primarily in clear Hindi (Devanagari) while keeping citation IDs like [BPHS-46-02] intact.'
      : options?.language === 'Bilingual'
        ? 'Write clear English enriched with brief Hindi/Sanskrit conceptual terms where helpful.'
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

  const filteredIds = (parsed.citedIds || []).filter((id) => validIds.has(id));
  if (filteredIds.length === 0 && passages.length > 0) {
    filteredIds.push(passages[0].citationId);
  }

  return {
    answer: parsed.answer || 'Grounded synthesis generated from retrieved library passages.',
    citedIds: Array.from(new Set(filteredIds)),
    threeLensBreakdown: {
      observation: parsed.observation || passages[0]?.englishText || '',
      traditional: parsed.traditional || passages[0]?.traditionalCommentary || '',
      evidence: parsed.evidence || passages[0]?.evidenceContext || '',
    },
    modelUsed: usage.modelUsed,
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
  }
): Promise<{ threeLens: ThreeLensContent; usage: TokenUsageSummary }> {
  const ai = getGeminiClient();
  const promptCfg = options?.promptConfig;
  const model = promptCfg?.model || 'gemini-4-hydrogen';
  const fallbackModel = promptCfg?.fallbackModel || 'gemini-2.5-flash';
  const citationsList = passages.map((p) => `[${p.citationId}] ${p.bookTitle}: ${p.englishText}`).join('\n');

  const systemInstruction = [
    promptCfg?.systemInstruction ||
      'Keep Observation strictly factual/computed, Traditional strictly attributed to classical texts with [CITATION-ID], and Evidence strictly bounded by behavioral psychology and non-determinism.',
    promptCfg?.safetyClause || '',
    `Reading level: ${options?.explanationLevel || 'standard'}. Language: ${options?.language || 'English'}. Analytical mode: ${options?.analyticalMode ? 'ON' : 'OFF'}.`,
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

  return {
    threeLens: {
      observation: parsed.observation,
      traditional: parsed.traditional,
      evidence: parsed.evidence,
    },
    usage,
  };
}
