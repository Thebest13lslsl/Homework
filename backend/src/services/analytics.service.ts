import { prisma } from '../config/database';
import { calculateLetterGrade } from '../utils/helpers';
import { logger } from '../utils/logger';

interface GradeTrend {
  date: string;
  score: number;
  percentage: number;
  courseName: string | null;
}

interface SubjectStrength {
  courseName: string;
  averageGrade: number;
  totalAssignments: number;
  trend: 'improving' | 'declining' | 'stable';
  letterGrade: string;
}

interface GradePrediction {
  courseName: string;
  currentAverage: number;
  predictedFinal: number;
  predictedLetterGrade: string;
  confidence: number;
  recommendation: string;
}

interface TimeStats {
  totalMinutes: number;
  averageMinutesPerAssignment: number;
  byType: Record<string, number>;
  byDay: Record<string, number>;
}

export class AnalyticsService {
  async getGradeTrends(userId: string, courseName?: string): Promise<GradeTrend[]> {
    const where: Record<string, unknown> = { userId };
    if (courseName) where.courseName = courseName;

    const grades = await prisma.grade.findMany({
      where,
      orderBy: { gradedAt: 'asc' },
      select: {
        score: true,
        maxScore: true,
        percentage: true,
        courseName: true,
        gradedAt: true,
        createdAt: true,
      },
    });

    return grades.map((g) => ({
      date: (g.gradedAt || g.createdAt).toISOString().split('T')[0],
      score: g.score,
      percentage: g.percentage,
      courseName: g.courseName,
    }));
  }

  async getSubjectStrengths(userId: string): Promise<SubjectStrength[]> {
    const grades = await prisma.grade.findMany({
      where: { userId, courseName: { not: null } },
      orderBy: { createdAt: 'asc' },
    });

    const courseMap = new Map<string, { scores: number[]; dates: Date[] }>();
    for (const grade of grades) {
      if (!grade.courseName) continue;
      const existing = courseMap.get(grade.courseName) || { scores: [], dates: [] };
      existing.scores.push(grade.percentage);
      existing.dates.push(grade.createdAt);
      courseMap.set(grade.courseName, existing);
    }

    const strengths: SubjectStrength[] = [];
    for (const [courseName, data] of courseMap) {
      const avg = data.scores.reduce((a, b) => a + b, 0) / data.scores.length;

      // Calculate trend using simple linear regression on recent scores
      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      if (data.scores.length >= 3) {
        const recentScores = data.scores.slice(-5);
        const slope = this.calculateSlope(recentScores);
        if (slope > 1) trend = 'improving';
        else if (slope < -1) trend = 'declining';
      }

      strengths.push({
        courseName,
        averageGrade: Math.round(avg * 100) / 100,
        totalAssignments: data.scores.length,
        trend,
        letterGrade: calculateLetterGrade(avg),
      });
    }

    return strengths.sort((a, b) => b.averageGrade - a.averageGrade);
  }

  async predictFinalGrades(userId: string): Promise<GradePrediction[]> {
    const strengths = await this.getSubjectStrengths(userId);
    const predictions: GradePrediction[] = [];

    for (const subject of strengths) {
      const grades = await prisma.grade.findMany({
        where: { userId, courseName: subject.courseName },
        orderBy: { createdAt: 'asc' },
        select: { percentage: true, weight: true, createdAt: true },
      });

      // Weighted average
      const totalWeight = grades.reduce((sum, g) => sum + g.weight, 0);
      const weightedSum = grades.reduce((sum, g) => sum + g.percentage * g.weight, 0);
      const currentWeightedAvg = totalWeight > 0 ? weightedSum / totalWeight : subject.averageGrade;

      // Trend extrapolation
      const percentages = grades.map((g) => g.percentage);
      const slope = this.calculateSlope(percentages);

      // Predict: extrapolate slope over remaining time (assume ~30% of term remaining)
      const remainingAssignments = Math.max(2, Math.round(grades.length * 0.3));
      const trendAdjustment = slope * remainingAssignments * 0.3;
      const predictedFinal = Math.max(0, Math.min(100, currentWeightedAvg + trendAdjustment));

      // Confidence based on sample size and variance
      const variance = this.calculateVariance(percentages);
      const sampleConfidence = Math.min(1, grades.length / 10);
      const varianceConfidence = Math.max(0, 1 - variance / 500);
      const confidence = Math.round((sampleConfidence * 0.6 + varianceConfidence * 0.4) * 100) / 100;

      let recommendation: string;
      if (predictedFinal >= 90) {
        recommendation = 'Maintaining strong performance. Keep up current study habits.';
      } else if (predictedFinal >= 80) {
        recommendation = 'Solid performance. Focus on areas where points were lost to push into A range.';
      } else if (predictedFinal >= 70) {
        recommendation = 'Room for improvement. Consider additional study sessions and office hours.';
      } else if (predictedFinal >= 60) {
        recommendation = 'At risk. Prioritize this subject and seek tutoring assistance.';
      } else {
        recommendation = 'Urgent attention needed. Meet with instructor and create a recovery plan.';
      }

      predictions.push({
        courseName: subject.courseName,
        currentAverage: Math.round(currentWeightedAvg * 100) / 100,
        predictedFinal: Math.round(predictedFinal * 100) / 100,
        predictedLetterGrade: calculateLetterGrade(predictedFinal),
        confidence,
        recommendation,
      });
    }

    return predictions;
  }

  async getTimeTracking(userId: string): Promise<TimeStats> {
    const assignments = await prisma.assignment.findMany({
      where: { userId, estimatedTime: { not: null } },
      select: { type: true, estimatedTime: true, createdAt: true },
    });

    const totalMinutes = assignments.reduce((sum, a) => sum + (a.estimatedTime || 0), 0);
    const avgMinutes = assignments.length > 0 ? totalMinutes / assignments.length : 0;

    const byType: Record<string, number> = {};
    const byDay: Record<string, number> = {};

    for (const a of assignments) {
      const type = a.type;
      byType[type] = (byType[type] || 0) + (a.estimatedTime || 0);

      const day = a.createdAt.toISOString().split('T')[0];
      byDay[day] = (byDay[day] || 0) + (a.estimatedTime || 0);
    }

    return {
      totalMinutes,
      averageMinutesPerAssignment: Math.round(avgMinutes),
      byType,
      byDay,
    };
  }

  async getDashboard(userId: string) {
    const [trends, strengths, predictions, timeStats, assignmentStats] = await Promise.all([
      this.getGradeTrends(userId),
      this.getSubjectStrengths(userId),
      this.predictFinalGrades(userId),
      this.getTimeTracking(userId),
      prisma.assignment.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      }),
    ]);

    const overallGpa = strengths.length > 0
      ? strengths.reduce((sum, s) => sum + this.percentageToGpa(s.averageGrade), 0) / strengths.length
      : 0;

    return {
      overallGpa: Math.round(overallGpa * 100) / 100,
      gradeTrends: trends.slice(-30),
      subjectStrengths: strengths,
      predictions,
      timeStats,
      assignmentStats: Object.fromEntries(assignmentStats.map((s) => [s.status, s._count])),
    };
  }

  private calculateSlope(values: number[]): number {
    if (values.length < 2) return 0;
    const n = values.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
    }
    const denominator = n * sumX2 - sumX * sumX;
    if (denominator === 0) return 0;
    return (n * sumXY - sumX * sumY) / denominator;
  }

  private calculateVariance(values: number[]): number {
    if (values.length < 2) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / (values.length - 1);
  }

  private percentageToGpa(percentage: number): number {
    if (percentage >= 93) return 4.0;
    if (percentage >= 90) return 3.7;
    if (percentage >= 87) return 3.3;
    if (percentage >= 83) return 3.0;
    if (percentage >= 80) return 2.7;
    if (percentage >= 77) return 2.3;
    if (percentage >= 73) return 2.0;
    if (percentage >= 70) return 1.7;
    if (percentage >= 67) return 1.3;
    if (percentage >= 63) return 1.0;
    if (percentage >= 60) return 0.7;
    return 0.0;
  }
}

export const analyticsService = new AnalyticsService();
