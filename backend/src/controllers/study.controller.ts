import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getStudyMaterials = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { type, assignmentId, limit = 20, offset = 0 } = req.query;

    const where: any = { userId: req.user.id };

    if (type) {
      where.type = type;
    }

    if (assignmentId) {
      where.assignmentId = assignmentId;
    }

    const materials = await prisma.studyMaterial.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: parseInt(offset as string) || 0,
      take: parseInt(limit as string) || 20,
    });

    const total = await prisma.studyMaterial.count({ where });

    res.json({
      data: materials,
      pagination: {
        total,
        limit: parseInt(limit as string) || 20,
        offset: parseInt(offset as string) || 0,
      },
    });
  } catch (error) {
    logger.error('Get study materials error:', error);
    next(error);
  }
};

export const createStudyMaterial = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { type, title, content, assignmentId, flashcards, quizzes, notes } = req.body;

    if (!type || !title || !content) {
      res.status(400).json({ error: 'type, title, and content are required' });
      return;
    }

    if (assignmentId) {
      const assignment = await prisma.assignment.findFirst({
        where: { id: assignmentId, userId: req.user.id },
      });

      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found' });
        return;
      }
    }

    const material = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type,
        title,
        content,
        assignmentId: assignmentId || null,
        flashcards: flashcards ? JSON.parse(typeof flashcards === 'string' ? flashcards : JSON.stringify(flashcards)) : null,
        quizzes: quizzes ? JSON.parse(typeof quizzes === 'string' ? quizzes : JSON.stringify(quizzes)) : null,
        notes,
      },
    });

    res.status(201).json(material);
  } catch (error) {
    logger.error('Create study material error:', error);
    next(error);
  }
};

export const updateStudyMaterial = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { title, content, flashcards, quizzes, notes } = req.body;

    const material = await prisma.studyMaterial.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    const updated = await prisma.studyMaterial.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(flashcards && { flashcards: JSON.parse(typeof flashcards === 'string' ? flashcards : JSON.stringify(flashcards)) }),
        ...(quizzes && { quizzes: JSON.parse(typeof quizzes === 'string' ? quizzes : JSON.stringify(quizzes)) }),
        ...(notes && { notes }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update study material error:', error);
    next(error);
  }
};

export const deleteStudyMaterial = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const material = await prisma.studyMaterial.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    await prisma.studyMaterial.delete({
      where: { id },
    });

    res.json({ message: 'Study material deleted successfully' });
  } catch (error) {
    logger.error('Delete study material error:', error);
    next(error);
  }
};

export const createFlashcards = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { title, cards, assignmentId } = req.body;

    if (!title || !Array.isArray(cards) || cards.length === 0) {
      res.status(400).json({ error: 'title and non-empty cards array are required' });
      return;
    }

    const material = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type: 'flashcards',
        title,
        content: 'Flashcard set',
        assignmentId: assignmentId || null,
        flashcards: cards,
      },
    });

    res.status(201).json(material);
  } catch (error) {
    logger.error('Create flashcards error:', error);
    next(error);
  }
};

export const createQuiz = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { title, questions, assignmentId } = req.body;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ error: 'title and non-empty questions array are required' });
      return;
    }

    const material = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type: 'quiz',
        title,
        content: 'Quiz',
        assignmentId: assignmentId || null,
        quizzes: questions,
      },
    });

    res.status(201).json(material);
  } catch (error) {
    logger.error('Create quiz error:', error);
    next(error);
  }
};

export const createStudyGuide = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { title, content, assignmentId, sections } = req.body;

    if (!title || !content) {
      res.status(400).json({ error: 'title and content are required' });
      return;
    }

    const material = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type: 'study_guide',
        title,
        content,
        assignmentId: assignmentId || null,
        notes: sections ? JSON.stringify(sections) : null,
      },
    });

    res.status(201).json(material);
  } catch (error) {
    logger.error('Create study guide error:', error);
    next(error);
  }
};

export const submitQuizResponse = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      res.status(400).json({ error: 'answers array is required' });
      return;
    }

    const material = await prisma.studyMaterial.findFirst({
      where: { id, userId: req.user.id, type: 'quiz' },
    });

    if (!material) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }

    const quizzes = material.quizzes as any[] || [];
    let score = 0;
    const results = [];

    for (let i = 0; i < Math.min(answers.length, quizzes.length); i++) {
      const question = quizzes[i];
      const userAnswer = answers[i];
      const isCorrect = question.correctAnswer === userAnswer;

      if (isCorrect) score++;

      results.push({
        questionIndex: i,
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
      });
    }

    const percentage = Math.round((score / quizzes.length) * 100);

    res.json({
      score,
      totalQuestions: quizzes.length,
      percentage,
      results,
      feedback: percentage >= 80 ? 'Great job!' : percentage >= 60 ? 'Good effort, review the areas you missed' : 'Keep practicing!',
    });
  } catch (error) {
    logger.error('Submit quiz response error:', error);
    next(error);
  }
};

export const generateStudyGuide = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId } = req.body;

    if (!assignmentId) {
      res.status(400).json({ error: 'assignmentId is required' });
      return;
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    // In a real implementation, this would use Claude AI to generate the guide
    const guideContent = `# Study Guide: ${assignment.title}

## Overview
${assignment.description || 'Review the assignment details'}

## Key Concepts
- Concept 1
- Concept 2
- Concept 3

## Study Tips
- Break the material into manageable chunks
- Review regularly, don't cram
- Test yourself with practice questions

## Additional Resources
- Check your course materials
- Review class notes
- Consult textbook chapters related to this topic`;

    const guide = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type: 'study_guide',
        title: `Study Guide: ${assignment.title}`,
        content: guideContent,
        assignmentId,
      },
    });

    res.status(201).json(guide);
  } catch (error) {
    logger.error('Generate study guide error:', error);
    next(error);
  }
};
