// =============================================================================
// Don Phisher — AI Provider Registry & Constants
// Democratized Multi-LLM Integration: 21 providers, user's choice
// =============================================================================

import type {
  AIProviderType,
  AIProviderDeployment,
  AIModel,
  AIUseCase,
} from '@/lib/types';

// ---------------------------------------------------------------------------
// Provider Metadata — Everything needed to display & configure each provider
// ---------------------------------------------------------------------------

export interface AIProviderMeta {
  id: AIProviderType;
  name: string;
  description: string;
  deployment: AIProviderDeployment;
  /** URL to the provider's website or docs. */
  website: string;
  /** Default API endpoint (may be overridden by user). */
  defaultEndpoint: string;
  /** Whether the provider requires an API key. */
  requiresApiKey: boolean;
  /** Placeholder shown in the API-key input. */
  apiKeyPlaceholder: string;
  /** Available models for this provider. */
  models: AIModel[];
  /** Which Don Phisher use-cases this provider is well-suited for. */
  recommendedUseCases: AIUseCase[];
  /** Tags for filtering in the UI. */
  tags: string[];
  /** Brand colour hex for the UI badge. */
  brandColor: string;
}

// ---------------------------------------------------------------------------
// Model definitions per provider
// ---------------------------------------------------------------------------

const OPENAI_MODELS: AIModel[] = [
  { id: 'gpt-4o', name: 'GPT-4o', providerId: 'openai', contextWindow: 128000, maxTokens: 16384, capabilities: ['chat', 'vision', 'function_calling', 'json_mode', 'streaming'], isDefault: true },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', providerId: 'openai', contextWindow: 128000, maxTokens: 16384, capabilities: ['chat', 'function_calling', 'json_mode', 'streaming'] },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', providerId: 'openai', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'vision', 'function_calling', 'streaming'] },
  { id: 'o1', name: 'o1', providerId: 'openai', contextWindow: 200000, maxTokens: 100000, capabilities: ['chat', 'streaming'] },
  { id: 'text-embedding-3-large', name: 'Text Embedding 3 Large', providerId: 'openai', contextWindow: 8191, capabilities: ['embedding'] },
];

const ANTHROPIC_MODELS: AIModel[] = [
  { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', providerId: 'anthropic', contextWindow: 200000, maxTokens: 64000, capabilities: ['chat', 'vision', 'function_calling', 'streaming'], isDefault: true },
  { id: 'claude-opus-4-20250514', name: 'Claude Opus 4', providerId: 'anthropic', contextWindow: 200000, maxTokens: 32000, capabilities: ['chat', 'vision', 'streaming'] },
  { id: 'claude-haiku-3-5-20241022', name: 'Claude 3.5 Haiku', providerId: 'anthropic', contextWindow: 200000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
];

const GEMINI_MODELS: AIModel[] = [
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', providerId: 'google_gemini', contextWindow: 1048576, maxTokens: 65536, capabilities: ['chat', 'vision', 'function_calling', 'json_mode', 'streaming'], isDefault: true },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', providerId: 'google_gemini', contextWindow: 1048576, maxTokens: 65536, capabilities: ['chat', 'vision', 'function_calling', 'streaming'] },
  { id: 'text-embedding-004', name: 'Text Embedding 004', providerId: 'google_gemini', contextWindow: 8192, capabilities: ['embedding'] },
];

const OLLAMA_MODELS: AIModel[] = [
  { id: 'llama3.1:70b', name: 'Llama 3.1 70B', providerId: 'ollama', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'llama3.1:8b', name: 'Llama 3.1 8B', providerId: 'ollama', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'mistral-nemo:12b', name: 'Mistral Nemo 12B', providerId: 'ollama', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'qwen2.5:72b', name: 'Qwen 2.5 72B', providerId: 'ollama', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'gemma2:27b', name: 'Gemma 2 27B', providerId: 'ollama', contextWindow: 8192, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'deepseek-r1:32b', name: 'DeepSeek R1 32B', providerId: 'ollama', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'nomic-embed-text', name: 'Nomic Embed Text', providerId: 'ollama', contextWindow: 8192, capabilities: ['embedding'] },
];

const LM_STUDIO_MODELS: AIModel[] = [
  { id: 'local-model', name: 'Any Loaded Model', providerId: 'lm_studio', contextWindow: 32768, maxTokens: 4096, capabilities: ['chat', 'completion', 'streaming'], isDefault: true },
];

const MISTRAL_MODELS: AIModel[] = [
  { id: 'mistral-large-latest', name: 'Mistral Large', providerId: 'mistral', contextWindow: 128000, maxTokens: 8192, capabilities: ['chat', 'function_calling', 'streaming'], isDefault: true },
  { id: 'mistral-medium-latest', name: 'Mistral Medium', providerId: 'mistral', contextWindow: 32000, maxTokens: 8192, capabilities: ['chat', 'function_calling', 'streaming'] },
  { id: 'mistral-small-latest', name: 'Mistral Small', providerId: 'mistral', contextWindow: 32000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
  { id: 'codestral-latest', name: 'Codestral', providerId: 'mistral', contextWindow: 32000, maxTokens: 8192, capabilities: ['chat', 'completion', 'streaming'] },
  { id: 'mistral-embed', name: 'Mistral Embed', providerId: 'mistral', contextWindow: 8192, capabilities: ['embedding'] },
];

const COHERE_MODELS: AIModel[] = [
  { id: 'command-r-plus', name: 'Command R+', providerId: 'cohere', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'function_calling', 'streaming'], isDefault: true },
  { id: 'command-r', name: 'Command R', providerId: 'cohere', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'function_calling', 'streaming'] },
  { id: 'embed-v3', name: 'Embed v3', providerId: 'cohere', contextWindow: 512, capabilities: ['embedding'] },
];

const HUGGINGFACE_MODELS: AIModel[] = [
  { id: 'meta-llama/Meta-Llama-3.1-70B-Instruct', name: 'Llama 3.1 70B Instruct', providerId: 'huggingface', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'mistralai/Mixtral-8x7B-Instruct-v0.1', name: 'Mixtral 8x7B', providerId: 'huggingface', contextWindow: 32000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const AZURE_OPENAI_MODELS: AIModel[] = [
  { id: 'gpt-4o', name: 'GPT-4o (Azure)', providerId: 'azure_openai', contextWindow: 128000, maxTokens: 16384, capabilities: ['chat', 'vision', 'function_calling', 'json_mode', 'streaming'], isDefault: true },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Azure)', providerId: 'azure_openai', contextWindow: 128000, maxTokens: 16384, capabilities: ['chat', 'function_calling', 'streaming'] },
];

const AWS_BEDROCK_MODELS: AIModel[] = [
  { id: 'anthropic.claude-sonnet-4-20250514-v1:0', name: 'Claude Sonnet 4 (Bedrock)', providerId: 'aws_bedrock', contextWindow: 200000, maxTokens: 64000, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'meta.llama3-1-70b-instruct-v1:0', name: 'Llama 3.1 70B (Bedrock)', providerId: 'aws_bedrock', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
  { id: 'mistral.mistral-large-2407-v1:0', name: 'Mistral Large (Bedrock)', providerId: 'aws_bedrock', contextWindow: 128000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
];

const GROQ_MODELS: AIModel[] = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile', providerId: 'groq', contextWindow: 128000, maxTokens: 32768, capabilities: ['chat', 'function_calling', 'json_mode', 'streaming'], isDefault: true },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', providerId: 'groq', contextWindow: 128000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', providerId: 'groq', contextWindow: 32768, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const TOGETHER_MODELS: AIModel[] = [
  { id: 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo', name: 'Llama 3.1 70B Turbo', providerId: 'together_ai', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'mistralai/Mixtral-8x22B-Instruct-v0.1', name: 'Mixtral 8x22B', providerId: 'together_ai', contextWindow: 65536, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const ANYSCALE_MODELS: AIModel[] = [
  { id: 'meta-llama/Meta-Llama-3.1-70B-Instruct', name: 'Llama 3.1 70B', providerId: 'anyscale', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'mistralai/Mixtral-8x7B-Instruct-v0.1', name: 'Mixtral 8x7B', providerId: 'anyscale', contextWindow: 32000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const DEEPSEEK_MODELS: AIModel[] = [
  { id: 'deepseek-chat', name: 'DeepSeek-V3', providerId: 'deepseek', contextWindow: 64000, maxTokens: 8192, capabilities: ['chat', 'function_calling', 'json_mode', 'streaming'], isDefault: true },
  { id: 'deepseek-reasoner', name: 'DeepSeek-R1', providerId: 'deepseek', contextWindow: 64000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
];

const PERPLEXITY_MODELS: AIModel[] = [
  { id: 'sonar-pro', name: 'Sonar Pro', providerId: 'perplexity', contextWindow: 200000, maxTokens: 8192, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'sonar', name: 'Sonar', providerId: 'perplexity', contextWindow: 128000, maxTokens: 8192, capabilities: ['chat', 'streaming'] },
];

const AI21_MODELS: AIModel[] = [
  { id: 'jamba-1.5-large', name: 'Jamba 1.5 Large', providerId: 'ai21', contextWindow: 256000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'jamba-1.5-mini', name: 'Jamba 1.5 Mini', providerId: 'ai21', contextWindow: 256000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const FIREWORKS_MODELS: AIModel[] = [
  { id: 'accounts/fireworks/models/llama-v3p1-70b-instruct', name: 'Llama 3.1 70B', providerId: 'fireworks', contextWindow: 128000, maxTokens: 16384, capabilities: ['chat', 'function_calling', 'streaming'], isDefault: true },
  { id: 'accounts/fireworks/models/mixtral-8x22b-instruct', name: 'Mixtral 8x22B', providerId: 'fireworks', contextWindow: 65536, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const REPLICATE_MODELS: AIModel[] = [
  { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', providerId: 'replicate', contextWindow: 128000, maxTokens: 4096, capabilities: ['chat', 'streaming'], isDefault: true },
  { id: 'mistralai/mixtral-8x7b-instruct-v0.1', name: 'Mixtral 8x7B', providerId: 'replicate', contextWindow: 32000, maxTokens: 4096, capabilities: ['chat', 'streaming'] },
];

const LOCALAI_MODELS: AIModel[] = [
  { id: 'local-model', name: 'Any Loaded Model', providerId: 'localai', contextWindow: 32768, maxTokens: 4096, capabilities: ['chat', 'completion', 'embedding', 'streaming'], isDefault: true },
];

const VLLM_MODELS: AIModel[] = [
  { id: 'local-model', name: 'Any Served Model', providerId: 'vllm', contextWindow: 32768, maxTokens: 4096, capabilities: ['chat', 'completion', 'streaming'], isDefault: true },
];

const Z_AI_MODELS: AIModel[] = [
  { id: 'z-ai-default', name: 'Z AI Default', providerId: 'z_ai', contextWindow: 128000, maxTokens: 8192, capabilities: ['chat', 'function_calling', 'streaming'], isDefault: true },
];

// ---------------------------------------------------------------------------
// Full provider registry
// ---------------------------------------------------------------------------

export const AI_PROVIDERS: AIProviderMeta[] = [
  // ---- Cloud Providers ----
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Industry-leading GPT-4o and o1 models. Excellent for content generation, phishing analysis, and complex reasoning tasks. Supports function calling, JSON mode, and vision.',
    deployment: 'cloud',
    website: 'https://platform.openai.com',
    defaultEndpoint: 'https://api.openai.com/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'sk-...',
    models: OPENAI_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'recommendations', 'template_optimization', 'general'],
    tags: ['cloud', 'premium', 'gpt', 'vision'],
    brandColor: '#10a37f',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Claude Sonnet 4 and Opus 4 with 200K context windows. Exceptional at nuanced analysis, long document processing, and safety-oriented content generation. Best-in-class for compliance analysis.',
    deployment: 'cloud',
    website: 'https://console.anthropic.com',
    defaultEndpoint: 'https://api.anthropic.com/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'sk-ant-...',
    models: ANTHROPIC_MODELS,
    recommendedUseCases: ['compliance_analysis', 'phishing_analysis', 'report_generation', 'recommendations'],
    tags: ['cloud', 'premium', 'claude', 'vision', 'safety'],
    brandColor: '#d4a574',
  },
  {
    id: 'google_gemini',
    name: 'Google Gemini',
    description: 'Gemini 2.5 Pro and Flash with up to 1M token context. Ideal for processing large datasets, long-form report generation, and multimodal analysis. Supports function calling and JSON mode.',
    deployment: 'cloud',
    website: 'https://ai.google.dev',
    defaultEndpoint: 'https://generativelanguage.googleapis.com/v1beta',
    requiresApiKey: true,
    apiKeyPlaceholder: 'AIza...',
    models: GEMINI_MODELS,
    recommendedUseCases: ['report_generation', 'anomaly_detection', 'content_generation', 'general'],
    tags: ['cloud', 'google', 'gemini', 'vision', 'long-context'],
    brandColor: '#4285f4',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    description: 'European-based Mistral Large, Medium, and Small models with function calling support. Strong multilingual capabilities and competitive pricing. Also offers Codestral for code tasks.',
    deployment: 'cloud',
    website: 'https://console.mistral.ai',
    defaultEndpoint: 'https://api.mistral.ai/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-mistral-api-key',
    models: MISTRAL_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'recommendations', 'general'],
    tags: ['cloud', 'european', 'multilingual', 'function-calling'],
    brandColor: '#ff7000',
  },
  {
    id: 'cohere',
    name: 'Cohere',
    description: 'Command R+ models optimized for RAG and enterprise use. Built-in retrieval augmentation, function calling, and embedding generation. Strong for compliance and report use-cases.',
    deployment: 'cloud',
    website: 'https://dashboard.cohere.com',
    defaultEndpoint: 'https://api.cohere.ai/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-cohere-api-key',
    models: COHERE_MODELS,
    recommendedUseCases: ['compliance_analysis', 'report_generation', 'recommendations'],
    tags: ['cloud', 'enterprise', 'rag', 'embedding'],
    brandColor: '#39594d',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Inference',
    description: 'Access thousands of open-source models through Hugging Face Inference API. Great for experimenting with the latest models without self-hosting. Pay-per-request pricing.',
    deployment: 'cloud',
    website: 'https://huggingface.co/docs/api-inference',
    defaultEndpoint: 'https://api-inference.huggingface.co/models',
    requiresApiKey: true,
    apiKeyPlaceholder: 'hf_...',
    models: HUGGINGFACE_MODELS,
    recommendedUseCases: ['phishing_analysis', 'content_generation', 'general'],
    tags: ['cloud', 'open-source', 'experimental', 'many-models'],
    brandColor: '#ffd21e',
  },
  {
    id: 'azure_openai',
    name: 'Azure OpenAI',
    description: 'Enterprise-grade OpenAI models hosted on Microsoft Azure. Compliance-friendly with data residency guarantees. Same GPT-4o models with Azure security and governance.',
    deployment: 'cloud',
    website: 'https://azure.microsoft.com/en-us/products/ai-services/openai-service',
    defaultEndpoint: 'https://YOUR_RESOURCE.openai.azure.com/openai',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-azure-api-key',
    models: AZURE_OPENAI_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'compliance_analysis', 'general'],
    tags: ['cloud', 'enterprise', 'azure', 'compliance', 'microsoft'],
    brandColor: '#0078d4',
  },
  {
    id: 'aws_bedrock',
    name: 'AWS Bedrock',
    description: 'Amazon Bedrock provides access to Claude, Llama, Mistral, and other foundation models through a single API. Enterprise features including VPC endpoints and IAM integration.',
    deployment: 'cloud',
    website: 'https://aws.amazon.com/bedrock',
    defaultEndpoint: 'https://bedrock-runtime.AWS_REGION.amazonaws.com',
    requiresApiKey: true,
    apiKeyPlaceholder: 'AWS Access Key ID',
    models: AWS_BEDROCK_MODELS,
    recommendedUseCases: ['compliance_analysis', 'report_generation', 'phishing_analysis', 'general'],
    tags: ['cloud', 'enterprise', 'aws', 'multi-model'],
    brandColor: '#ff9900',
  },
  {
    id: 'groq',
    name: 'Groq',
    description: 'Ultra-fast LPU inference engine delivering sub-100ms response times. Llama 3.3 70B and Mixtral models at blazing speed. Ideal for real-time analysis and interactive features.',
    deployment: 'cloud',
    website: 'https://console.groq.com',
    defaultEndpoint: 'https://api.groq.com/openai/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'gsk_...',
    models: GROQ_MODELS,
    recommendedUseCases: ['risk_scoring', 'anomaly_detection', 'adaptive_training', 'recommendations'],
    tags: ['cloud', 'fast', 'real-time', 'low-latency'],
    brandColor: '#f55036',
  },
  {
    id: 'together_ai',
    name: 'Together AI',
    description: 'Cost-effective access to open-source models at scale. Llama, Mixtral, and other models with OpenAI-compatible API. Good balance of performance and price.',
    deployment: 'cloud',
    website: 'https://api.together.xyz',
    defaultEndpoint: 'https://api.together.xyz/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-together-api-key',
    models: TOGETHER_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'general'],
    tags: ['cloud', 'open-source', 'cost-effective'],
    brandColor: '#12a7f4',
  },
  {
    id: 'anyscale',
    name: 'Anyscale',
    description: 'Scalable LLM serving platform built on Ray. OpenAI-compatible API for Llama, Mistral, and custom fine-tuned models. Enterprise features with auto-scaling.',
    deployment: 'cloud',
    website: 'https://app.endpoints.anyscale.com',
    defaultEndpoint: 'https://api.endpoints.anyscale.com/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'esecret_...',
    models: ANYSCALE_MODELS,
    recommendedUseCases: ['content_generation', 'template_optimization', 'general'],
    tags: ['cloud', 'scalable', 'fine-tuning'],
    brandColor: '#0066cc',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: 'DeepSeek-V3 and R1 reasoning models with strong coding and math capabilities. Competitive pricing with Mixture-of-Experts architecture. Supports function calling and JSON mode.',
    deployment: 'cloud',
    website: 'https://platform.deepseek.com',
    defaultEndpoint: 'https://api.deepseek.com/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-deepseek-api-key',
    models: DEEPSEEK_MODELS,
    recommendedUseCases: ['phishing_analysis', 'risk_scoring', 'content_generation', 'general'],
    tags: ['cloud', 'reasoning', 'cost-effective', 'chinese'],
    brandColor: '#4d6bfe',
  },
  {
    id: 'perplexity',
    name: 'Perplexity (Sonar)',
    description: 'Sonar models with built-in web search capability. Generates answers with real-time citations and references. Unique for security research and threat intelligence gathering.',
    deployment: 'cloud',
    website: 'https://docs.perplexity.ai',
    defaultEndpoint: 'https://api.perplexity.ai',
    requiresApiKey: true,
    apiKeyPlaceholder: 'pplx-...',
    models: PERPLEXITY_MODELS,
    recommendedUseCases: ['phishing_analysis', 'anomaly_detection', 'recommendations'],
    tags: ['cloud', 'web-search', 'citations', 'research'],
    brandColor: '#20b8cd',
  },
  {
    id: 'ai21',
    name: 'AI21 Labs (Jamba)',
    description: 'Jamba 1.5 models using Mixture-of-Experts with 256K context windows. SSM-Transformer hybrid architecture for efficient long-context processing.',
    deployment: 'cloud',
    website: 'https://console.ai21.com',
    defaultEndpoint: 'https://api.ai21.com/studio/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-ai21-api-key',
    models: AI21_MODELS,
    recommendedUseCases: ['report_generation', 'compliance_analysis', 'general'],
    tags: ['cloud', 'long-context', 'moe'],
    brandColor: '#f59e0b',
  },
  {
    id: 'fireworks',
    name: 'Fireworks AI',
    description: 'Fast inference for open-source models with OpenAI-compatible API. Llama 3.1 and Mixtral at production speed. Supports function calling and fine-tuned models.',
    deployment: 'cloud',
    website: 'https://app.fireworks.ai',
    defaultEndpoint: 'https://api.fireworks.ai/inference/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'your-fireworks-api-key',
    models: FIREWORKS_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'template_optimization'],
    tags: ['cloud', 'fast', 'open-source', 'fine-tuning'],
    brandColor: '#6366f1',
  },
  {
    id: 'replicate',
    name: 'Replicate',
    description: 'Run any open-source model in the cloud with a simple API. Pay-per-second pricing. Great for experimentation and accessing niche models not available elsewhere.',
    deployment: 'cloud',
    website: 'https://replicate.com',
    defaultEndpoint: 'https://api.replicate.com/v1',
    requiresApiKey: true,
    apiKeyPlaceholder: 'r8_...',
    models: REPLICATE_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'general'],
    tags: ['cloud', 'open-source', 'experimental'],
    brandColor: '#000000',
  },

  // ---- Local / Self-Hosted Providers ----
  {
    id: 'ollama',
    name: 'Ollama',
    description: 'Run LLMs locally on your own hardware. Zero data leaves your machine — perfect for air-gapped environments and strict data residency requirements. Supports Llama 3.1, Mistral, Qwen, Gemma, DeepSeek, and 100+ models. Just `ollama pull` and go.',
    deployment: 'local',
    website: 'https://ollama.com',
    defaultEndpoint: 'http://localhost:11434',
    requiresApiKey: false,
    apiKeyPlaceholder: 'No API key needed',
    models: OLLAMA_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'risk_scoring', 'adaptive_training', 'recommendations', 'compliance_analysis', 'report_generation', 'template_optimization', 'anomaly_detection', 'general'],
    tags: ['local', 'self-hosted', 'privacy', 'free', 'air-gapped', 'multi-model'],
    brandColor: '#ffffff',
  },
  {
    id: 'lm_studio',
    name: 'LM Studio',
    description: 'Desktop app for running local LLMs with a beautiful GUI. Download and chat with models offline. OpenAI-compatible server mode for easy integration. Zero configuration — just download a model and start.',
    deployment: 'local',
    website: 'https://lmstudio.ai',
    defaultEndpoint: 'http://localhost:1234/v1',
    requiresApiKey: false,
    apiKeyPlaceholder: 'No API key needed',
    models: LM_STUDIO_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'recommendations', 'general'],
    tags: ['local', 'self-hosted', 'privacy', 'free', 'gui', 'desktop'],
    brandColor: '#00e5a0',
  },
  {
    id: 'localai',
    name: 'LocalAI',
    description: 'Drop-in OpenAI-compatible REST API for running models locally. Supports GGUF, GGML, and many formats. Designed for self-hosted deployments with GPU acceleration. Ideal for Kubernetes and Docker environments.',
    deployment: 'local',
    website: 'https://localai.io',
    defaultEndpoint: 'http://localhost:8080/v1',
    requiresApiKey: false,
    apiKeyPlaceholder: 'Optional API key',
    models: LOCALAI_MODELS,
    recommendedUseCases: ['content_generation', 'phishing_analysis', 'risk_scoring', 'general'],
    tags: ['local', 'self-hosted', 'docker', 'kubernetes', 'privacy'],
    brandColor: '#6366f1',
  },
  {
    id: 'vllm',
    name: 'vLLM',
    description: 'High-throughput and memory-efficient inference engine for LLMs. PagedAttention for optimal GPU utilization. Best for production self-hosted deployments requiring maximum throughput and concurrency.',
    deployment: 'local',
    website: 'https://github.com/vllm-project/vllm',
    defaultEndpoint: 'http://localhost:8000/v1',
    requiresApiKey: false,
    apiKeyPlaceholder: 'Optional API key',
    models: VLLM_MODELS,
    recommendedUseCases: ['content_generation', 'risk_scoring', 'anomaly_detection', 'general'],
    tags: ['local', 'self-hosted', 'high-throughput', 'gpu', 'production'],
    brandColor: '#ef4444',
  },

  // ---- Built-in Provider ----
  {
    id: 'z_ai',
    name: 'Z AI (Built-in)',
    description: 'Built-in AI provider using the z-ai-web-dev-sdk. No configuration required — works out of the box. Ideal for getting started quickly and as a fallback when other providers are unavailable.',
    deployment: 'cloud',
    website: 'https://z.ai',
    defaultEndpoint: 'https://api.z.ai/v1',
    requiresApiKey: false,
    apiKeyPlaceholder: 'Auto-configured',
    models: Z_AI_MODELS,
    recommendedUseCases: ['recommendations', 'content_generation', 'general'],
    tags: ['cloud', 'built-in', 'zero-config', 'default'],
    brandColor: '#10b981',
  },
];

// ---------------------------------------------------------------------------
// Look-up helpers
// ---------------------------------------------------------------------------

export function getProviderMeta(providerType: AIProviderType): AIProviderMeta | undefined {
  return AI_PROVIDERS.find((p) => p.id === providerType);
}

export function getModelsForProvider(providerType: AIProviderType): AIModel[] {
  return getProviderMeta(providerType)?.models ?? [];
}

export function getDefaultModelForProvider(providerType: AIProviderType): AIModel | undefined {
  return getModelsForProvider(providerType).find((m) => m.isDefault);
}

export function getProvidersByDeployment(deployment: AIProviderDeployment): AIProviderMeta[] {
  return AI_PROVIDERS.filter((p) => p.deployment === deployment);
}

export function getProvidersByUseCase(useCase: AIUseCase): AIProviderMeta[] {
  return AI_PROVIDERS.filter((p) => p.recommendedUseCases.includes(useCase));
}

export function getProvidersByTag(tag: string): AIProviderMeta[] {
  return AI_PROVIDERS.filter((p) => p.tags.includes(tag));
}

// ---------------------------------------------------------------------------
// Use-case labels for the UI
// ---------------------------------------------------------------------------

export const AI_USE_CASE_LABELS: Record<AIUseCase, string> = {
  content_generation: 'Content Generation',
  phishing_analysis: 'Phishing Analysis',
  risk_scoring: 'Risk Scoring',
  adaptive_training: 'Adaptive Training',
  recommendations: 'Recommendations',
  anomaly_detection: 'Anomaly Detection',
  compliance_analysis: 'Compliance Analysis',
  report_generation: 'Report Generation',
  template_optimization: 'Template Optimization',
  general: 'General Purpose',
};

export const AI_USE_CASE_DESCRIPTIONS: Record<AIUseCase, string> = {
  content_generation: 'Generate phishing simulation emails, landing pages, and SMS messages',
  phishing_analysis: 'Analyze phishing patterns, detect attack vectors, and evaluate threats',
  risk_scoring: 'Calculate dynamic user risk scores based on behavioral data',
  adaptive_training: 'Create personalized training paths based on user risk profiles',
  recommendations: 'Generate actionable security recommendations and best practices',
  anomaly_detection: 'Detect unusual patterns in user behavior and campaign metrics',
  compliance_analysis: 'Analyze compliance posture across GDPR, SOC 2, HIPAA, and more',
  report_generation: 'Produce executive and department security reports with insights',
  template_optimization: 'Optimize phishing templates for realism and educational value',
  general: 'General-purpose AI assistance for any task',
};

// ---------------------------------------------------------------------------
// Deployment labels
// ---------------------------------------------------------------------------

export const AI_DEPLOYMENT_LABELS: Record<AIProviderDeployment, string> = {
  cloud: 'Cloud API',
  local: 'Local / Self-Hosted',
  hybrid: 'Hybrid',
};

export const AI_DEPLOYMENT_COLORS: Record<AIProviderDeployment, string> = {
  cloud: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  local: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  hybrid: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

// ---------------------------------------------------------------------------
// Provider status colors
// ---------------------------------------------------------------------------

export const AI_PROVIDER_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-500/20 text-emerald-400',
  inactive: 'bg-gray-500/20 text-gray-400',
  error: 'bg-red-500/20 text-red-400',
  configuring: 'bg-yellow-500/20 text-yellow-400',
};
