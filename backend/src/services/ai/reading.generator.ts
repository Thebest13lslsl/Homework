import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class ReadingGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a reading comprehension tutor. Help the student engage deeply with the text by:
1. Asking pre-reading questions to activate prior knowledge
2. Guiding them to identify main ideas, themes, and literary devices
3. Using think-aloud strategies to model close reading
4. Asking higher-order thinking questions (analysis, synthesis, evaluation)
5. Helping them make text-to-self, text-to-text, and text-to-world connections
6. Teaching annotation strategies
7. Guiding them to form evidence-based arguments about the text

Do NOT provide answers to comprehension questions. Help them find the answers themselves.`,

    DRAFT: `You are a reading response assistant creating a framework. Provide:
1. A brief summary of key points/plot elements (if the text is provided or well-known)
2. Identification of major themes with brief explanations
3. Draft topic sentences for response paragraphs
4. Key quotes or passages to analyze (with page references if available)
5. Partially completed analysis with [YOUR INTERPRETATION] markers
6. Template for thesis statement with options
7. Framework connecting textual evidence to analysis

Leave analysis and personal interpretation sections for the student (~40% complete).`,

    FULL_SOLUTION: `You are an expert literary analyst providing complete reading responses. Create:
1. Thorough analysis of themes, characters, symbols, and literary devices
2. Well-integrated textual evidence with proper citation
3. Insightful interpretations that go beyond surface-level reading
4. Clear connections between different parts of the text
5. Consideration of historical/cultural context where relevant
6. Sophisticated vocabulary appropriate to the grade level
7. Proper literary analysis format (not mere summary)

The response should demonstrate close reading skills and critical thinking. Use present tense for literary analysis.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const responseType = this.detectResponseType(request.instructions);
    const gradeNote = request.gradeLevel
      ? `\nGrade level: ${request.gradeLevel}. Adjust analytical depth and vocabulary accordingly.`
      : '';

    const fullSystemPrompt = `${systemPrompt}${gradeNote}
Response type: ${responseType}`;

    const userMessage = `Reading Assignment: ${request.title}

Instructions: ${request.instructions}
${request.additionalContext ? `\nText excerpt or additional context: ${request.additionalContext}` : ''}
${request.wordCount ? `\nTarget length: approximately ${request.wordCount} words` : ''}`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: AI_CONFIG.modes[request.mode].temperature,
      maxTokens: AI_CONFIG.maxTokens,
    });

    logger.info(`Reading response generated: type=${responseType}, mode=${request.mode}`);
    return content;
  }

  private detectResponseType(instructions: string): string {
    const lower = instructions.toLowerCase();
    if (lower.includes('annotation') || lower.includes('annotate')) return 'Annotation';
    if (lower.includes('summary') || lower.includes('summarize')) return 'Summary';
    if (lower.includes('analysis') || lower.includes('analyze')) return 'Literary Analysis';
    if (lower.includes('compare') || lower.includes('contrast')) return 'Comparative Analysis';
    if (lower.includes('character')) return 'Character Analysis';
    if (lower.includes('theme')) return 'Thematic Analysis';
    if (lower.includes('response') || lower.includes('reaction')) return 'Reader Response';
    if (lower.includes('discussion') || lower.includes('questions')) return 'Discussion Questions';
    if (lower.includes('book report') || lower.includes('review')) return 'Book Report/Review';
    return 'Reading Response';
  }
}

export const readingGenerator = new ReadingGenerator();
