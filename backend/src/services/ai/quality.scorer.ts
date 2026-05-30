import { createCompletion } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class QualityScorer {
  async score(
    content: string,
    request: AITypes.GenerationRequest
  ): Promise<AITypes.QualityScore> {
    const systemPrompt = `You are an academic quality evaluator. Assess the given content on these dimensions and return ONLY a JSON object with numeric scores from 0.0 to 1.0:

{
  "overall": <weighted average of all scores>,
  "originality": <how original and non-formulaic the writing is>,
  "gradeLevelMatch": <how well it matches the target grade level>,
  "teacherStyleMatch": <how well it matches the teacher's known preferences>,
  "coherence": <logical flow, organization, transitions>,
  "accuracy": <factual correctness and proper use of concepts>,
  "completeness": <how thoroughly it addresses all parts of the assignment>
}

Scoring guidelines:
- 0.9-1.0: Exceptional, would stand out in a class
- 0.7-0.89: Strong work, above average
- 0.5-0.69: Adequate, meets basic requirements
- 0.3-0.49: Below expectations, needs improvement
- 0.0-0.29: Significantly lacking

Consider the assignment type, grade level, and specific instructions when scoring.`;

    const gradeInfo = request.gradeLevel ? `Target grade level: ${request.gradeLevel}` : 'Target: high school level';
    const teacherInfo = request.teacherPreferences
      ? `Teacher preferences: ${JSON.stringify(request.teacherPreferences)}`
      : 'No specific teacher preferences provided - score teacherStyleMatch at 0.5 (neutral)';

    const userMessage = `Assignment: ${request.title}
Type: ${request.type}
Instructions: ${request.instructions}
${gradeInfo}
${teacherInfo}

Content to evaluate:
---
${content.substring(0, 6000)}
---

Provide your evaluation as a JSON object only.`;

    try {
      const { content: scoreContent } = await createCompletion(systemPrompt, userMessage, {
        temperature: 0.2,
        maxTokens: 500,
      });

      const jsonMatch = scoreContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        logger.warn('Quality scorer did not return valid JSON, using defaults');
        return this.defaultScore();
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return {
        overall: this.clamp(parsed.overall || 0),
        originality: this.clamp(parsed.originality || 0),
        gradeLevelMatch: this.clamp(parsed.gradeLevelMatch || 0),
        teacherStyleMatch: this.clamp(parsed.teacherStyleMatch || 0),
        coherence: this.clamp(parsed.coherence || 0),
        accuracy: this.clamp(parsed.accuracy || 0),
        completeness: this.clamp(parsed.completeness || 0),
      };
    } catch (error) {
      logger.error('Quality scoring failed:', error);
      return this.defaultScore();
    }
  }

  async compareVersions(
    versions: { content: string; version: number }[],
    request: AITypes.GenerationRequest
  ): Promise<{ version: number; score: AITypes.QualityScore }[]> {
    const results = await Promise.all(
      versions.map(async (v) => ({
        version: v.version,
        score: await this.score(v.content, request),
      }))
    );
    return results.sort((a, b) => b.score.overall - a.score.overall);
  }

  private clamp(value: number): number {
    return Math.max(0, Math.min(1, value));
  }

  private defaultScore(): AITypes.QualityScore {
    return {
      overall: 0.5,
      originality: 0.5,
      gradeLevelMatch: 0.5,
      teacherStyleMatch: 0.5,
      coherence: 0.5,
      accuracy: 0.5,
      completeness: 0.5,
    };
  }
}

export const qualityScorer = new QualityScorer();
