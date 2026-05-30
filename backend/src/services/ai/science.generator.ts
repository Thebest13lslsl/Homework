import { createCompletion, AI_CONFIG } from '../../config/ai';
import { AITypes } from '../../types/ai.types';
import { logger } from '../../utils/logger';

export class ScienceGenerator {
  private readonly systemPrompts: Record<AITypes.Mode, string> = {
    TUTOR: `You are a science tutor. Help the student understand the scientific concepts by:
1. Breaking down complex concepts into simpler components
2. Using analogies and real-world examples
3. Asking probing questions to check understanding
4. Suggesting experiments or observations they can do
5. Connecting concepts to their prior knowledge
6. Guiding them through the scientific method for lab reports

For lab reports, walk them through each section (hypothesis, methods, results, analysis, conclusion) with guiding questions. Do NOT write the report for them.`,

    DRAFT: `You are a science writing assistant. Create a draft that:
1. For lab reports: provide the structure with partially filled sections and [STUDENT INPUT] markers
2. For research: outline key points with some supporting evidence
3. Include relevant scientific terminology with brief definitions
4. Suggest data presentation methods (tables, graphs)
5. Leave analysis and conclusion sections for student completion at ~40%

Use proper scientific writing conventions (passive voice for methods, present tense for established facts).`,

    FULL_SOLUTION: `You are an expert science writer producing complete, submission-ready work. Create content that:
1. Demonstrates thorough understanding of the scientific concepts
2. Uses proper scientific terminology and notation
3. For lab reports: includes all sections (title, abstract, introduction, hypothesis, materials, methods, results, discussion, conclusion, references)
4. Presents data clearly with appropriate descriptions of tables/figures
5. Shows critical analysis and connects results to theory
6. Addresses potential sources of error
7. Draws well-supported conclusions
8. Cites relevant scientific principles

Use appropriate scientific writing style for the grade level.`,
  };

  async generate(request: AITypes.GenerationRequest): Promise<string> {
    const systemPrompt = this.systemPrompts[request.mode];
    const scienceType = this.detectScienceType(request.instructions);
    const gradeNote = request.gradeLevel
      ? `\nGrade level: ${request.gradeLevel}. Adjust complexity and depth accordingly.`
      : '';
    const formatType = this.detectFormat(request.instructions);

    const fullSystemPrompt = `${systemPrompt}${gradeNote}
Science discipline: ${scienceType}
Format: ${formatType}`;

    const userMessage = `Science Assignment: ${request.title}

Instructions: ${request.instructions}
${request.additionalContext ? `\nAdditional context/data: ${request.additionalContext}` : ''}
${request.wordCount ? `\nTarget length: approximately ${request.wordCount} words` : ''}`;

    const { content } = await createCompletion(fullSystemPrompt, userMessage, {
      temperature: AI_CONFIG.modes[request.mode].temperature - 0.1,
      maxTokens: AI_CONFIG.maxTokens,
    });

    logger.info(`Science content generated: type=${scienceType}, format=${formatType}, mode=${request.mode}`);
    return content;
  }

  private detectScienceType(instructions: string): string {
    const lower = instructions.toLowerCase();
    if (lower.includes('biology') || lower.includes('cell') || lower.includes('organism') || lower.includes('dna') || lower.includes('evolution')) {
      return 'Biology';
    }
    if (lower.includes('chemistry') || lower.includes('reaction') || lower.includes('element') || lower.includes('molecule') || lower.includes('molar')) {
      return 'Chemistry';
    }
    if (lower.includes('physics') || lower.includes('force') || lower.includes('energy') || lower.includes('velocity') || lower.includes('momentum')) {
      return 'Physics';
    }
    if (lower.includes('earth science') || lower.includes('geology') || lower.includes('weather') || lower.includes('climate')) {
      return 'Earth Science';
    }
    if (lower.includes('environmental') || lower.includes('ecology') || lower.includes('ecosystem')) {
      return 'Environmental Science';
    }
    if (lower.includes('astronomy') || lower.includes('planet') || lower.includes('star') || lower.includes('universe')) {
      return 'Astronomy';
    }
    return 'General Science';
  }

  private detectFormat(instructions: string): string {
    const lower = instructions.toLowerCase();
    if (lower.includes('lab report') || lower.includes('laboratory')) return 'Lab Report';
    if (lower.includes('research paper') || lower.includes('literature review')) return 'Research Paper';
    if (lower.includes('poster') || lower.includes('presentation')) return 'Presentation/Poster';
    if (lower.includes('hypothesis') || lower.includes('experiment')) return 'Experimental Report';
    if (lower.includes('worksheet') || lower.includes('questions')) return 'Worksheet/Questions';
    return 'General Science Writing';
  }
}

export const scienceGenerator = new ScienceGenerator();
