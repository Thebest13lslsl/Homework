import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class ClaudeService {
  async generate(
    request: AITypes.GenerationRequest
  ): Promise<AITypes.GenerationResult[]> {
    const versions = Math.min(request.versions || 1, 3);
    const results: AITypes.GenerationResult[] = [];
    const modeConfig = AI_CONFIG.modes[request.mode];

    for (let v = 0; v < versions; v++) {
      const startTime = Date.now();
      const systemPrompt = this.buildSystemPrompt(request);
      const userMessage = this.buildUserMessage(request, v);

      const { content, tokensUsed } = await createCompletion(systemPrompt, userMessage, {
        temperature: modeConfig.temperature + (v * 0.05),
        maxTokens: this.estimateMaxTokens(request),
      });

      results.push({
        id: uuidv4(),
        assignmentId: request.assignmentId,
        content,
        mode: request.mode,
        type: request.type,
        version: v + 1,
        qualityScore: {
          overall: 0,
          originality: 0,
          gradeLevelMatch: 0,
          teacherStyleMatch: 0,
          coherence: 0,
          accuracy: 0,
          completeness: 0,
        },
        metadata: {
          model: AI_CONFIG.model,
          tokensUsed,
          generationTime: Date.now() - startTime,
          promptVersion: '1.0',
        },
        createdAt: new Date(),
      });
    }

    return results;
  }

  async tutor(
    topic: string,
    question: string,
    gradeLevel?: number
  ): Promise<AITypes.TutorResponse> {
    const systemPrompt = `You are a patient, encouraging tutor helping a ${gradeLevel ? `grade ${gradeLevel}` : 'high school'} student.
Guide them step by step. Never give the full answer directly. Ask leading questions and provide hints.
Format your response as JSON with these fields:
- explanation: A clear explanation of the relevant concepts
- hints: An array of progressive hints (from vague to more specific)
- relatedConcepts: An array of related topics to explore
- practiceProblems: An array of similar practice problems
- resources: An array of suggested learning resources`;

    const { content } = await createCompletion(systemPrompt, `Topic: ${topic}\n\nQuestion: ${question}`);

    try {
      return JSON.parse(content);
    } catch {
      return {
        explanation: content,
        hints: [],
        relatedConcepts: [],
        practiceProblems: [],
        resources: [],
      };
    }
  }

  private buildSystemPrompt(request: AITypes.GenerationRequest): string {
    const modeConfig = AI_CONFIG.modes[request.mode];
    const gradeContext = request.gradeLevel
      ? `The student is in grade ${request.gradeLevel}. Match the vocabulary, complexity, and depth to this grade level.`
      : 'Write at a high school level unless otherwise specified.';

    const teacherContext = request.teacherPreferences
      ? `
Teacher preferences:
- Writing style: ${request.teacherPreferences.writingStyle || 'Standard academic'}
- Preferred format: ${request.teacherPreferences.preferredFormat || 'Standard'}
- Key feedback themes: ${request.teacherPreferences.commonFeedback?.join(', ') || 'None specified'}
- Grading criteria: ${request.teacherPreferences.gradingCriteria || 'Standard rubric'}
${request.teacherPreferences.exampleWork ? `- Example of expected work style: ${request.teacherPreferences.exampleWork.substring(0, 500)}` : ''}`
      : '';

    return `You are an expert academic assistant specializing in ${request.type} assignments.
${gradeContext}
${modeConfig.systemPromptSuffix}
${teacherContext}
${request.style ? `Writing style preference: ${request.style}` : ''}

Produce content that is original, well-structured, and demonstrates genuine understanding of the subject matter. Vary sentence structure and vocabulary naturally. The writing should feel authentic and personal.`;
  }

  private buildUserMessage(request: AITypes.GenerationRequest, versionIndex: number): string {
    const versionNote = versionIndex > 0
      ? `\n\nThis is version ${versionIndex + 1}. Take a different angle or approach from previous versions. Vary the structure, examples, and argumentation style.`
      : '';

    return `Assignment: ${request.title}

Instructions: ${request.instructions}
${request.additionalContext ? `\nAdditional context: ${request.additionalContext}` : ''}
${request.wordCount ? `\nTarget length: approximately ${request.wordCount} words` : ''}
${versionNote}`;
  }

  private estimateMaxTokens(request: AITypes.GenerationRequest): number {
    const wordCount = request.wordCount || 500;
    // Rough estimate: 1 token ≈ 0.75 words, plus overhead for formatting
    const estimated = Math.ceil(wordCount / 0.75) + 500;
    return Math.min(estimated, AI_CONFIG.maxTokens);
  }
}

export const claudeService = new ClaudeService();
