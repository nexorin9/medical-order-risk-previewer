import Anthropic from '@anthropic-ai/sdk';

/**
 * LLM 配置接口
 */
export interface LLMConfig {
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  baseURL?: string;
}

/**
 * 默认配置
 */
export const DEFAULT_LLM_CONFIG: LLMConfig = {
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-3-sonnet-20240229',
  temperature: 0.7,
  maxTokens: 2048,
  baseURL: process.env.ANTHROPIC_BASE_URL,
};

/**
 * 获取LLM配置
 */
export function getLLMConfig(): LLMConfig {
  return {
    apiKey: process.env.ANTHROPIC_API_KEY || DEFAULT_LLM_CONFIG.apiKey,
    model: process.env.LLM_MODEL || DEFAULT_LLM_CONFIG.model,
    temperature: process.env.LLM_TEMPERATURE
      ? parseFloat(process.env.LLM_TEMPERATURE)
      : DEFAULT_LLM_CONFIG.temperature,
    maxTokens: process.env.LLM_MAX_TOKENS
      ? parseInt(process.env.LLM_MAX_TOKENS)
      : DEFAULT_LLM_CONFIG.maxTokens,
    baseURL: process.env.ANTHROPIC_BASE_URL,
  };
}
