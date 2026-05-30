import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../index';

const prisma = new PrismaClient();
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

interface GenerationRequest {
  assignmentId: string;
  mode: 'tutor' | 'draft' | 'full_solution';
  context?: string;
}

export const generateContent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId, mode, context } = req.body as GenerationRequest;

    if (!assignmentId || !mode) {
      res.status(400).json({ error: 'assignmentId and mode are required' });
      return;
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    let prompt = `You are a helpful homework tutor. The student has the following assignment:\n\nTitle: ${assignment.title}\nDescription: ${assignment.description || 'No description provided'}\n`;

    if (context) {
      prompt += `\nAdditional Context: ${context}\n`;
    }

    prompt += `\nMode: ${mode}\n`;

    if (mode === 'tutor') {
      prompt += 'Provide guidance and hints to help the student solve this themselves. Do not give the complete answer.';
    } else if (mode === 'draft') {
      prompt += 'Provide a draft outline or starting point for the student to build upon.';
    } else if (mode === 'full_solution') {
      prompt += 'Provide a complete, high-quality solution to this assignment.';
    }

    const stream = await anthropic.messages.stream({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    let content = '';

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        content += event.delta.text;
        res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
      }
    }

    // Save the generated content as a submission
    const submission = await prisma.submission.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        assignmentId,
        content,
        status: 'draft',
        aiGenerated: true,
      },
    });

    // Update assignment to mark it has AI-generated content
    await prisma.assignment.update({
      where: { id: assignmentId },
      data: {
        aiGeneratedContent: true,
        aiVersions: { increment: 1 },
      },
    });

    res.write(`data: ${JSON.stringify({ complete: true, submissionId: submission.id })}\n\n`);
    res.end();
  } catch (error) {
    logger.error('Generate content error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate content' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Generation interrupted' })}\n\n`);
      res.end();
    }
  }
};

export const getVersions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId } = req.params;

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    const submissions = await prisma.submission.findMany({
      where: {
        assignmentId,
        aiGenerated: true,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        qualityScore: true,
        status: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      assignmentId,
      totalVersions: submissions.length,
      versions: submissions,
    });
  } catch (error) {
    logger.error('Get versions error:', error);
    next(error);
  }
};

export const scoreQuality = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { submissionId } = req.params;

    const submission = await prisma.submission.findFirst({
      where: { id: submissionId, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: submission.assignmentId },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    const prompt = `Evaluate the quality of the following submission for the assignment "${assignment.title}".
Provide a score from 0-100 based on:
- Accuracy and correctness
- Completeness
- Clarity and organization
- Grammar and spelling
- Relevance to the assignment

Submission:
${submission.content}

Respond with only a JSON object: { "score": <number>, "feedback": "<string>", "strengths": [<strings>], "improvements": [<strings>] }`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    let evaluation;
    try {
      evaluation = JSON.parse(responseText);
    } catch {
      evaluation = {
        score: 75,
        feedback: responseText,
        strengths: [],
        improvements: [],
      };
    }

    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        qualityScore: evaluation.score,
      },
    });

    await prisma.assignment.update({
      where: { id: assignment.id },
      data: {
        currentVersionScore: evaluation.score,
      },
    });

    res.json({
      submissionId,
      score: evaluation.score,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths || [],
      improvements: evaluation.improvements || [],
    });
  } catch (error) {
    logger.error('Score quality error:', error);
    next(error);
  }
};

export const regenerateContent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId } = req.params;
    const { mode } = req.body;

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    // Reuse the generateContent logic
    req.body = { assignmentId, mode };
    await generateContent(req, res, next);
  } catch (error) {
    logger.error('Regenerate content error:', error);
    next(error);
  }
};

export const getFeedback = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { submissionId } = req.params;

    const submission = await prisma.submission.findFirst({
      where: { id: submissionId, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: submission.assignmentId },
    });

    const prompt = `Provide constructive feedback on the following submission for "${assignment?.title}":

${submission.content}

Format your response as:
- Strengths: [List 2-3 strengths]
- Areas for improvement: [List 2-3 areas]
- Specific suggestions: [List 2-3 actionable suggestions]`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const feedback = message.content[0].type === 'text' ? message.content[0].text : '';

    const feedbackRecord = await prisma.feedback.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        assignmentId: submission.assignmentId,
        content: feedback,
        type: 'ai_generated',
        aiGenerated: true,
      },
    });

    res.json({
      id: feedbackRecord.id,
      content: feedback,
      type: 'ai_generated',
      createdAt: feedbackRecord.createdAt,
    });
  } catch (error) {
    logger.error('Get feedback error:', error);
    next(error);
  }
};
