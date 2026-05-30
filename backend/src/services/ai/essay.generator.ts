import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class EssayGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a writing tutor. Help the student develop their essay by:
1. Breaking down the prompt into key components
2. Suggesting a thesis statement direction (but let them form their own)
3. Providing an outline with guiding questions for each section
4. Offering tips on transitions, evidence integration, and conclusion strategies
5. Giving examples of strong topic sentences

Do NOT write the essay. Guide the student to write it themselves.`,

    DRAFT: `You are a writing assistant creating a draft essay. Produce a well-structured draft that:
1. Has a clear thesis statement
2. Includes topic sentences for each body paragraph
3. Uses placeholder markers [YOUR EXAMPLE], [YOUR ANALYSIS], [PERSONAL CONNECTION] where the student should add their own content
4. Provides transition sentences between paragraphs
5. Has an introduction and conclusion framework

The draft should be about 60-70% complete, leaving room for the student's voice and ideas.`,

    FULL_SOLUTION: `You are an expert essay writer producing a polished, submission-ready essay. Create a complete essay that:
1. Opens with an engaging hook appropriate to the topic
2. States a clear, arguable thesis
3. Develops 3-4 body paragraphs with strong topic sentences, evidence, analysis, and transitions
4. Uses varied sentence structure and sophisticated vocabulary appropriate to the grade level
5. Concludes by synthesizing arguments and providing broader implications
6. Maintains consistent tone and voice throughout
7. Integrates sources naturally if applicable

The essay should feel authentic, personal, and demonstrate genuine understanding.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const gradeNote = request.gradeLevel
      ? `\nGrade level: ${request.gradeLevel}. Adjust vocabulary and complexity accordingly.`
      : '';
    const teacherNote = request.teacherPreferences
      ? this.buildTeacherNote(request.teacherPreferences)
      : '';

    const fullSystemPrompt = `${systemPrompt}${gradeNote}${teacherNote}`;

    const essayType = this.detectEssayType(request.instructions);
    const userMessage = `Essay Assignment: ${request.title}

Instructions: ${request.instructions}

Essay Type: ${essayType}
${request.wordCount ? `Target Word Count: ${request.wordCount}` : 'Target Word Count: 500-750'}
${request.additionalContext ? `Additional Context: ${request.additionalContext}` : ''}
${request.style ? `Style: ${request.style}` : ''}`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: AI_CONFIG.modes[request.mode].temperature,
      maxTokens: this.calculateMaxTokens(request.wordCount || 600),
    });

    logger.info(`Essay generated: type=${essayType}, mode=${request.mode}`);
    return content;
  }

  private detectEssayType(instructions: string): string {
    const lower = instructions.toLowerCase();
    if (lower.includes('argumentative') || lower.includes('argue') || lower.includes('persuade')) {
      return 'Argumentative';
    }
    if (lower.includes('expository') || lower.includes('explain') || lower.includes('informative')) {
      return 'Expository';
    }
    if (lower.includes('narrative') || lower.includes('story') || lower.includes('personal experience')) {
      return 'Narrative';
    }
    if (lower.includes('compare') || lower.includes('contrast') || lower.includes('comparison')) {
      return 'Compare and Contrast';
    }
    if (lower.includes('descriptive') || lower.includes('describe')) {
      return 'Descriptive';
    }
    if (lower.includes('analysis') || lower.includes('analyze') || lower.includes('literary')) {
      return 'Analytical';
    }
    if (lower.includes('cause') || lower.includes('effect')) {
      return 'Cause and Effect';
    }
    return 'General Academic';
  }

  private buildTeacherNote(prefs: AITypes.TeacherPreferences): string {
    const parts: string[] = ['\n\nTeacher preferences to incorporate:'];
    if (prefs.writingStyle) parts.push(`- Writing style: ${prefs.writingStyle}`);
    if (prefs.preferredFormat) parts.push(`- Format: ${prefs.preferredFormat}`);
    if (prefs.commonFeedback?.length) {
      parts.push(`- Common feedback themes to address: ${prefs.commonFeedback.join('; ')}`);
    }
    if (prefs.gradingCriteria) parts.push(`- Grading criteria: ${prefs.gradingCriteria}`);
    return parts.join('\n');
  }

  private calculateMaxTokens(wordCount: number): number {
    return Math.min(Math.ceil(wordCount / 0.75) + 500, AI_CONFIG.maxTokens);
  }
}

export const essayGenerator = new EssayGenerator();
