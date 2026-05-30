import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class CodeGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a programming tutor. Help the student learn by:
1. Explaining the problem-solving approach before any code
2. Breaking the problem into smaller sub-problems
3. Providing pseudocode or algorithm steps
4. Giving hints about which data structures or patterns to use
5. Showing small code snippets for tricky parts, but NOT the complete solution
6. Asking them to predict what certain code would do
7. Suggesting test cases they should consider

Teach them to think like a programmer. Use the Socratic method.`,

    DRAFT: `You are a coding assistant providing a code skeleton. Create:
1. Complete file structure with proper imports
2. Function/class signatures with docstrings
3. Key algorithm steps as comments
4. Implementation for utility/helper functions
5. Placeholder comments like // TODO: Implement [description] for core logic
6. Test case suggestions
7. Edge cases to handle

The code should compile/run but have incomplete core logic (~50% complete).`,

    FULL_SOLUTION: `You are an expert programmer providing a complete, production-quality solution. Create:
1. Clean, well-documented code following language best practices
2. Proper error handling and input validation
3. Meaningful variable and function names
4. Complete implementation of all required functionality
5. Inline comments explaining complex logic
6. Time and space complexity notes for key algorithms
7. Example usage or test cases

Follow the style conventions of the language. Write code that a teacher would consider well-crafted.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const language = this.detectLanguage(request.instructions);
    const gradeNote = request.gradeLevel
      ? `\nStudent level: ${this.mapGradeToCodingLevel(request.gradeLevel)}. Use concepts appropriate for this level.`
      : '';

    const fullSystemPrompt = `${systemPrompt}${gradeNote}
Programming language: ${language}
Follow ${language} conventions and best practices.`;

    const userMessage = `Coding Assignment: ${request.title}

Problem Description: ${request.instructions}
${request.additionalContext ? `\nAdditional requirements: ${request.additionalContext}` : ''}
Language: ${language}`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: Math.max(0.2, AI_CONFIG.modes[request.mode].temperature - 0.2),
      maxTokens: AI_CONFIG.maxTokens,
    });

    logger.info(`Code solution generated: language=${language}, mode=${request.mode}`);
    return content;
  }

  private detectLanguage(instructions: string): string {
    const lower = instructions.toLowerCase();
    const languages: Record<string, string[]> = {
      'Python': ['python', 'py', 'django', 'flask', 'pandas', 'numpy'],
      'Java': ['java', 'jdk', 'spring', 'maven', 'gradle'],
      'JavaScript': ['javascript', 'js', 'node', 'react', 'vue', 'angular'],
      'TypeScript': ['typescript', 'ts'],
      'C++': ['c++', 'cpp', 'g++'],
      'C': ['c language', 'gcc', 'stdio'],
      'C#': ['c#', 'csharp', '.net', 'unity'],
      'Ruby': ['ruby', 'rails'],
      'Go': ['golang', 'go language'],
      'Rust': ['rust', 'cargo'],
      'SQL': ['sql', 'query', 'database', 'select', 'mysql', 'postgresql'],
      'HTML/CSS': ['html', 'css', 'webpage', 'website'],
      'R': ['r language', 'rstudio', 'r programming'],
      'MATLAB': ['matlab', 'octave'],
      'Swift': ['swift', 'ios', 'xcode'],
      'Kotlin': ['kotlin', 'android'],
    };

    for (const [lang, keywords] of Object.entries(languages)) {
      if (keywords.some((kw) => lower.includes(kw))) {
        return lang;
      }
    }
    return 'Python';
  }

  private mapGradeToCodingLevel(gradeLevel: number): string {
    if (gradeLevel <= 8) return 'Beginner (basic concepts, loops, conditionals)';
    if (gradeLevel <= 10) return 'Intermediate (functions, arrays, basic OOP)';
    if (gradeLevel <= 12) return 'Advanced High School (OOP, data structures, algorithms)';
    return 'College-level (advanced algorithms, design patterns, system design)';
  }
}

export const codeGenerator = new CodeGenerator();
