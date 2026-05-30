import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class ResearchGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a research writing tutor. Guide the student through the research process:
1. Help them narrow their topic and form a research question
2. Suggest search strategies and source types
3. Teach them to evaluate sources for credibility
4. Guide them through outlining and organizing arguments
5. Explain citation formats (MLA, APA, Chicago) relevant to their assignment
6. Help them understand how to synthesize sources rather than just summarize
7. Coach them on writing strong thesis statements and topic sentences

Ask guiding questions rather than providing direct answers. Help them develop their own critical thinking.`,

    DRAFT: `You are a research writing assistant creating a framework. Produce:
1. A tentative thesis statement with [REFINE THIS] marker
2. An annotated outline with main arguments and sub-points
3. Suggested source types and search terms for each section
4. Draft topic sentences for each body paragraph
5. Placeholder citations in the requested format (use [Author, Year] markers)
6. A framework for the introduction and conclusion with [STUDENT INPUT] markers
7. Transition suggestions between sections

Leave approximately 40% of content for the student to develop.`,

    FULL_SOLUTION: `You are an expert academic researcher writing a complete research paper. Create:
1. A compelling introduction that establishes context and states a clear thesis
2. Well-organized body paragraphs with strong topic sentences
3. Synthesis of multiple perspectives and sources
4. Critical analysis rather than mere summary
5. Proper use of evidence with in-text citations
6. Smooth transitions between paragraphs and sections
7. A conclusion that synthesizes findings and suggests implications
8. A properly formatted bibliography/works cited page

Use the appropriate citation format. Ensure the paper demonstrates original thinking while engaging with existing scholarship. Vary source types (scholarly articles, books, primary sources) where appropriate.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const citationStyle = this.detectCitationStyle(request.instructions);
    const gradeNote = request.gradeLevel
      ? `\nGrade level: ${request.gradeLevel}. Adjust depth and source complexity accordingly.`
      : '';

    const fullSystemPrompt = `${systemPrompt}${gradeNote}
Citation format: ${citationStyle}`;

    const userMessage = `Research Paper Assignment: ${request.title}

Instructions: ${request.instructions}
${request.additionalContext ? `\nAdditional context or required sources: ${request.additionalContext}` : ''}
${request.wordCount ? `\nTarget length: approximately ${request.wordCount} words` : 'Target length: 1000-1500 words'}
${request.style ? `\nWriting style: ${request.style}` : ''}`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: AI_CONFIG.modes[request.mode].temperature,
      maxTokens: AI_CONFIG.maxTokens,
    });

    logger.info(`Research paper generated: citation=${citationStyle}, mode=${request.mode}`);
    return content;
  }

  private detectCitationStyle(instructions: string): string {
    const lower = instructions.toLowerCase();
    if (lower.includes('mla')) return 'MLA (9th Edition)';
    if (lower.includes('apa')) return 'APA (7th Edition)';
    if (lower.includes('chicago') || lower.includes('turabian')) return 'Chicago/Turabian';
    if (lower.includes('ieee')) return 'IEEE';
    if (lower.includes('harvard')) return 'Harvard';
    return 'MLA (9th Edition)';
  }
}

export const researchGenerator = new ResearchGenerator();
