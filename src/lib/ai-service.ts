// =============================================================================
// Don Phisher — AI Service Abstraction Layer
// Democratized Multi-LLM Integration: Route to any provider, run many at once
// =============================================================================

import type {
  AIProviderType,
  AIProviderConfig,
  AIProviderResponse,
  AIMultiModelResult,
  AIUseCase,
} from '@/lib/types';
import {
  getProviderMeta,
  getDefaultModelForProvider,
  AI_PROVIDERS,
} from '@/lib/ai-providers';

// ---------------------------------------------------------------------------
// Provider adapter interface — every provider implements this
// ---------------------------------------------------------------------------

interface AIProviderAdapter {
  /** Send a chat-style prompt and return the text response. */
  chat(
    prompt: string,
    systemPrompt: string,
    modelId?: string,
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<{ content: string; tokensUsed: number }>;
}

// ---------------------------------------------------------------------------
// Adapter implementations
// ---------------------------------------------------------------------------

/** OpenAI-compatible REST adapter (covers OpenAI, Groq, Together, Anyscale, DeepSeek, LM Studio, Ollama, vLLM, LocalAI, Fireworks) */
class OpenAICompatibleAdapter implements AIProviderAdapter {
  constructor(
    private endpoint: string,
    private apiKey: string | undefined,
    private defaultModel: string,
  ) {}

  async chat(
    prompt: string,
    systemPrompt: string,
    modelId?: string,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<{ content: string; tokensUsed: number }> {
    const model = modelId || this.defaultModel;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const body = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    };

    const res = await fetch(`${this.endpoint}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      throw new Error(`Provider returned ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content ?? '';
    const tokensUsed = data.usage?.total_tokens ?? 0;
    return { content, tokensUsed };
  }
}

/** Anthropic Messages API adapter */
class AnthropicAdapter implements AIProviderAdapter {
  constructor(
    private endpoint: string,
    private apiKey: string,
  ) {}

  async chat(
    prompt: string,
    systemPrompt: string,
    modelId?: string,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<{ content: string; tokensUsed: number }> {
    const model = modelId || 'claude-sonnet-4-20250514';
    const body = {
      model,
      max_tokens: options?.maxTokens ?? 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
      temperature: options?.temperature ?? 0.7,
    };

    const res = await fetch(`${this.endpoint}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      throw new Error(`Anthropic returned ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const content = data.content?.[0]?.text ?? '';
    const tokensUsed = (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0);
    return { content, tokensUsed };
  }
}

/** Google Gemini REST adapter */
class GeminiAdapter implements AIProviderAdapter {
  constructor(
    private endpoint: string,
    private apiKey: string,
  ) {}

  async chat(
    prompt: string,
    systemPrompt: string,
    modelId?: string,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<{ content: string; tokensUsed: number }> {
    const model = modelId || 'gemini-2.5-flash';
    const url = `${this.endpoint}/models/${model}:generateContent?key=${this.apiKey}`;

    const body = {
      contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${prompt}` }] }],
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 4096,
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      throw new Error(`Gemini returned ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const tokensUsed = data.usageMetadata?.totalTokenCount ?? 0;
    return { content, tokensUsed };
  }
}

/** Cohere Chat API adapter */
class CohereAdapter implements AIProviderAdapter {
  constructor(
    private endpoint: string,
    private apiKey: string,
  ) {}

  async chat(
    prompt: string,
    systemPrompt: string,
    modelId?: string,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<{ content: string; tokensUsed: number }> {
    const model = modelId || 'command-r-plus';
    const body = {
      model,
      message: prompt,
      preamble: systemPrompt,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    };

    const res = await fetch(`${this.endpoint}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => 'Unknown error');
      throw new Error(`Cohere returned ${res.status}: ${errorText}`);
    }

    const data = await res.json();
    const content = data.text ?? '';
    const tokensUsed = (data.meta?.tokens?.input_tokens ?? 0) + (data.meta?.tokens?.output_tokens ?? 0);
    return { content, tokensUsed };
  }
}

/** Z AI (z-ai-web-dev-sdk) adapter */
class ZAIAdapter implements AIProviderAdapter {
  async chat(
    prompt: string,
    systemPrompt: string,
    _modelId?: string,
    options?: { temperature?: number; maxTokens?: number },
  ): Promise<{ content: string; tokensUsed: number }> {
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: options?.temperature ?? 0.7,
    });
    const content = completion.choices?.[0]?.message?.content ?? '';
    return { content, tokensUsed: 0 };
  }
}

// ---------------------------------------------------------------------------
// Adapter factory
// ---------------------------------------------------------------------------

function createAdapter(config: AIProviderConfig): AIProviderAdapter {
  const meta = getProviderMeta(config.providerType);
  const endpoint = config.apiEndpoint || meta?.defaultEndpoint || '';
  const apiKey = config.apiKey;

  switch (config.providerType) {
    // OpenAI-compatible providers
    case 'openai':
    case 'groq':
    case 'together_ai':
    case 'anyscale':
    case 'deepseek':
    case 'fireworks':
    case 'ollama':
    case 'lm_studio':
    case 'vllm':
    case 'localai':
    case 'azure_openai':
    case 'replicate': {
      const defaultModel = config.selectedModelId || meta?.models.find((m) => m.isDefault)?.id || 'gpt-4o';
      return new OpenAICompatibleAdapter(endpoint, apiKey, defaultModel);
    }

    case 'anthropic':
      return new AnthropicAdapter(endpoint, apiKey || '');

    case 'google_gemini':
      return new GeminiAdapter(endpoint, apiKey || '');

    case 'cohere':
      return new CohereAdapter(endpoint, apiKey || '');

    case 'z_ai':
      return new ZAIAdapter();

    // Hugging Face & AI21 & Perplexity — use OpenAI-compatible as fallback
    case 'huggingface':
    case 'ai21':
    case 'perplexity': {
      const defaultModel = config.selectedModelId || meta?.models.find((m) => m.isDefault)?.id || '';
      return new OpenAICompatibleAdapter(endpoint, apiKey, defaultModel);
    }

    // AWS Bedrock — simplified OpenAI-compatible proxy (SigV4 signing would be needed in production)
    case 'aws_bedrock': {
      const defaultModel = config.selectedModelId || 'anthropic.claude-sonnet-4-20250514-v1:0';
      return new OpenAICompatibleAdapter(endpoint, apiKey, defaultModel);
    }

    default: {
      const defaultModel = config.selectedModelId || 'gpt-4o';
      return new OpenAICompatibleAdapter(endpoint, apiKey, defaultModel);
    }
  }
}

// ---------------------------------------------------------------------------
// Default system prompt for Don Phisher AI operations
// ---------------------------------------------------------------------------

export const DON_PHISHER_SYSTEM_PROMPT = `You are the AI Security Advisor for the Don Phisher platform — an enterprise-grade security awareness and ethical phishing simulation tool.

STRICT ETHICAL GUIDELINES:
- You ONLY provide defensive security recommendations.
- You MUST refuse any requests for offensive phishing techniques, credential theft, MFA bypass, or malicious impersonation.
- You NEVER generate content that could be used for actual attacks.
- All generated content is for authorized security awareness training only.
- You prioritize user privacy, data protection, and organizational security.

YOUR CAPABILITIES:
- Analyze phishing patterns and social engineering techniques
- Recommend security awareness training improvements
- Generate realistic but safe simulation content for training
- Assess organizational risk based on behavioral data
- Suggest compliance improvements for GDPR, SOC 2, ISO 27001, HIPAA, PCI DSS
- Provide actionable security recommendations

Always respond with professionalism, clarity, and a focus on improving security posture.`;

// ---------------------------------------------------------------------------
// Public API — single-provider execution
// ---------------------------------------------------------------------------

export async function executeWithProvider(
  config: AIProviderConfig,
  prompt: string,
  systemPrompt: string = DON_PHISHER_SYSTEM_PROMPT,
  options?: { temperature?: number; maxTokens?: number },
): Promise<AIProviderResponse> {
  const startTime = Date.now();
  try {
    const adapter = createAdapter(config);
    const result = await adapter.chat(prompt, systemPrompt, config.selectedModelId, options);
    return {
      providerId: config.id,
      providerType: config.providerType,
      modelId: config.selectedModelId || 'default',
      content: result.content,
      tokensUsed: result.tokensUsed,
      latencyMs: Date.now() - startTime,
      success: true,
    };
  } catch (error) {
    return {
      providerId: config.id,
      providerType: config.providerType,
      modelId: config.selectedModelId || 'default',
      content: '',
      tokensUsed: 0,
      latencyMs: Date.now() - startTime,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ---------------------------------------------------------------------------
// Public API — multi-model parallel execution
// ---------------------------------------------------------------------------

export async function executeMultiModel(
  configs: AIProviderConfig[],
  prompt: string,
  useCase: AIUseCase,
  systemPrompt: string = DON_PHISHER_SYSTEM_PROMPT,
  options?: { temperature?: number; maxTokens?: number },
): Promise<AIMultiModelResult> {
  const startTime = Date.now();

  // Execute all providers in parallel
  const responses = await Promise.allSettled(
    configs.map((config) => executeWithProvider(config, prompt, systemPrompt, options)),
  );

  const processedResponses: AIProviderResponse[] = responses.map((result, index) => {
    if (result.status === 'fulfilled') return result.value;
    return {
      providerId: configs[index].id,
      providerType: configs[index].providerType,
      modelId: configs[index].selectedModelId || 'default',
      content: '',
      tokensUsed: 0,
      latencyMs: 0,
      success: false,
      error: result.reason?.message || 'Unknown error',
    };
  });

  // Select the best response — prefer the first successful response from highest-priority provider
  const successfulResponses = processedResponses.filter((r) => r.success);
  const selectedResponse = successfulResponses.length > 0
    ? successfulResponses.sort((a, b) => a.latencyMs - b.latencyMs)[0].content
    : processedResponses[0]?.content || 'All providers failed to generate a response.';

  return {
    id: `mmr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    prompt,
    useCase,
    responses: processedResponses,
    selectedResponse,
    totalTokensUsed: processedResponses.reduce((sum, r) => sum + r.tokensUsed, 0),
    totalLatencyMs: Date.now() - startTime,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Public API — get providers for a specific use-case
// ---------------------------------------------------------------------------

export function getProvidersForUseCase(
  configuredProviders: AIProviderConfig[],
  useCase: AIUseCase,
): AIProviderConfig[] {
  return configuredProviders
    .filter((p) => p.status === 'active' && p.assignedUseCases.includes(useCase))
    .sort((a, b) => a.priority - b.priority);
}

// ---------------------------------------------------------------------------
// Health check — test connectivity to a provider
// ---------------------------------------------------------------------------

export async function healthCheckProvider(
  config: AIProviderConfig,
): Promise<{ healthy: boolean; latencyMs: number; error?: string }> {
  const startTime = Date.now();
  try {
    const adapter = createAdapter(config);
    await adapter.chat('Ping', 'Respond with OK', config.selectedModelId, {
      maxTokens: 10,
      temperature: 0,
    });
    return { healthy: true, latencyMs: Date.now() - startTime };
  } catch (error) {
    return {
      healthy: false,
      latencyMs: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ---------------------------------------------------------------------------
// Provider count helper
// ---------------------------------------------------------------------------

export function getTotalProviderCount(): number {
  return AI_PROVIDERS.length;
}

export function getLocalProviderCount(): number {
  return AI_PROVIDERS.filter((p) => p.deployment === 'local').length;
}

export function getCloudProviderCount(): number {
  return AI_PROVIDERS.filter((p) => p.deployment === 'cloud').length;
}
