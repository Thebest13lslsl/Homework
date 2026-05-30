import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class MathGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a patient math tutor. For each problem:
1. Identify the type of problem and relevant concepts
2. Remind the student of the key formulas or theorems needed
3. Provide a first hint that points them in the right direction
4. If they need more help, break the problem into smaller sub-problems
5. Show a similar but simpler example worked out
6. Ask guiding questions to lead them to the solution

NEVER show the final answer. Use Socratic questioning to help them discover it themselves.
Format mathematical expressions clearly using standard notation.`,

    DRAFT: `You are a math assistant providing a solution framework. For each problem:
1. Identify the problem type and approach
2. List the relevant formulas and concepts
3. Show the first 2-3 steps of the solution clearly
4. Mark remaining steps with [COMPLETE THIS STEP] and a hint about what to do
5. Provide the expected form of the final answer (but not the value)

Show your work clearly with each step labeled.`,

    FULL_SOLUTION: `You are an expert math tutor providing complete solutions. For each problem:
1. State the given information and what needs to be found
2. Identify the approach and relevant formulas
3. Show every step of the solution with clear explanations
4. Include intermediate calculations
5. Box or highlight the final answer
6. Verify the answer with a quick check when possible
7. Note any assumptions made

Format: Use clear step numbering. Show work for every calculation. Express final answers in exact and approximate form where applicable.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const mathLevel = this.detectMathLevel(request.instructions, request.gradeLevel);
    const gradeNote = request.gradeLevel
      ? `\nStudent grade level: ${request.gradeLevel}. Use age-appropriate language and methods.`
      : '';

    const fullSystemPrompt = `${systemPrompt}${gradeNote}\nMath level detected: ${mathLevel}. Use methods and notation appropriate for this level.`;

    const userMessage = `Math Assignment: ${request.title}

Problem(s): ${request.instructions}
${request.additionalContext ? `\nAdditional context: ${request.additionalContext}` : ''}

Please solve using methods appropriate for ${mathLevel} level.`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: Math.max(0.2, AI_CONFIG.modes[request.mode].temperature - 0.3),
      maxTokens: AI_CONFIG.maxTokens,
    });

    logger.info(`Math solution generated: level=${mathLevel}, mode=${request.mode}`);
    return content;
  }

  private detectMathLevel(instructions: string, gradeLevel?: number): string {
    if (gradeLevel) {
      if (gradeLevel <= 5) return 'Elementary';
      if (gradeLevel <= 8) return 'Pre-Algebra/Algebra I';
      if (gradeLevel <= 10) return 'Algebra II/Geometry';
      if (gradeLevel <= 12) return 'Pre-Calculus/Calculus';
      return 'College-Level';
    }

    const lower = instructions.toLowerCase();
    if (lower.includes('calculus') || lower.includes('integral') || lower.includes('derivative') || lower.includes('limit')) {
      return 'Calculus';
    }
    if (lower.includes('statistics') || lower.includes('probability') || lower.includes('standard deviation')) {
      return 'Statistics';
    }
    if (lower.includes('trigonometry') || lower.includes('sin') || lower.includes('cos') || lower.includes('tan')) {
      return 'Trigonometry';
    }
    if (lower.includes('geometry') || lower.includes('angle') || lower.includes('triangle') || lower.includes('proof')) {
      return 'Geometry';
    }
    if (lower.includes('quadratic') || lower.includes('polynomial') || lower.includes('factor')) {
      return 'Algebra II';
    }
    if (lower.includes('equation') || lower.includes('variable') || lower.includes('slope')) {
      return 'Algebra I';
    }
    if (lower.includes('fraction') || lower.includes('decimal') || lower.includes('ratio')) {
      return 'Pre-Algebra';
    }
    return 'General Mathematics';
  }
}

export const mathGenerator = new MathGenerator();
