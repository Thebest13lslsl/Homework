import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';

const anthropicClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const AI_CONFIG = {
  model: process.env.CLAUDE_MODEL || 'claude-opus-4-6',
  maxTokens: parseInt(process.env.CLAUDE_MAX_TOKENS || '4096', 10),
  defaultTemperature: 0.7,
  modes: {
    TUTOR: {
      temperature: 0.6,
      systemPromptSuffix: 'Guide the student through the problem step by step. Do NOT provide the final answer directly. Ask leading questions and provide hints.',
    },
    DRAFT: {
      temperature: 0.7,
      systemPromptSuffix: 'Provide a draft that covers the main points but leaves room for the student to add their own voice and ideas. Include placeholders marked with [STUDENT INPUT] where personal insights should go.',
    },
    FULL_SOLUTION: {
      temperature: 0.8,
      systemPromptSuffix: 'Provide a complete, polished solution that matches the expected quality level. Ensure it reads naturally and demonstrates understanding of the material.',
    },
  },
} as const;

const createCompletion = async (
  systemPrompt: string,
  userMessage: string,
  options?: {
    temperature?: number;
    maxTokens?: number;
  }
): Promise<{ content: string; tokensUsed: number }> => {
  const startTime = Date.now();
  try {
    const response = await anthropicClient.messages.create({
      model: AI_CONFIG.model,
      max_tokens: options?.maxTokens || AI_CONFIG.maxTokens,
      temperature: options?.temperature || AI_CONFIG.defaultTemperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    const textContent = response.content.find((block) => block.type === 'text');
    const content = textContent ? textContent.text : '';
    const tokensUsed = (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0);

    logger.info(`AI completion in ${Date.now() - startTime}ms, tokens: ${tokensUsed}`);

    return { content, tokensUsed };
  } catch (error) {
    logger.error('Claude API error:', error);
    throw error;
  }
};

export { anthropicClient, AI_CONFIG, createCompletion };
