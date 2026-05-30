import { useQuery } from '@tanstack/react-query';
import * as api from '../services/api';

export const useAnalytics = () => {
  const analyticsQuery = useQuery({
    queryKey: ['analytics'],
    queryFn: api.getAnalyticsTrends,
    staleTime: 60000,
  });

  const predictionsQuery = useQuery({
    queryKey: ['predictions'],
    queryFn: api.getAnalyticsPredictions,
    staleTime: 120000,
  });

  return {
    data: analyticsQuery.data,
    predictions: predictionsQuery.data,
    isLoading: analyticsQuery.isLoading,
    error: analyticsQuery.error,
    refetch: analyticsQuery.refetch,
  };
};
