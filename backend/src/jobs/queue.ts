import Queue from 'bull';
import Redis from 'ioredis';
import { processSyncJob } from './syncJob';
import { logger } from '../index';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redis = new Redis(redisUrl);

export const syncQueue = new Queue('sync', redisUrl);

syncQueue.process(async (job) => {
  try {
    logger.info(`Processing sync job ${job.id}`, { userId: job.data.userId });
    return await processSyncJob(job);
  } catch (error) {
    logger.error(`Sync job ${job.id} failed:`, error);
    throw error;
  }
});

syncQueue.on('completed', (job) => {
  logger.info(`Sync job ${job.id} completed successfully`);
});

syncQueue.on('failed', (job, err) => {
  logger.error(`Sync job ${job.id} failed:`, err);
});

export const initializeQueue = async () => {
  try {
    // Test Redis connection
    await redis.ping();
    logger.info('Queue initialized successfully');

    // Clean up stale jobs
    await syncQueue.clean(5000, 'failed');
    await syncQueue.clean(5000, 'completed');

    return syncQueue;
  } catch (error) {
    logger.error('Failed to initialize queue:', error);
    throw error;
  }
};

export const addSyncJob = async (userId: string, source: string = 'all') => {
  return syncQueue.add(
    {
      userId,
      source,
      timestamp: new Date(),
    },
    {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: true,
    }
  );
};

export const getSyncJobStatus = async (jobId: string) => {
  const job = await syncQueue.getJob(jobId);
  if (!job) return null;

  return {
    id: job.id,
    state: await job.getState(),
    progress: job.progress(),
    data: job.data,
  };
};
