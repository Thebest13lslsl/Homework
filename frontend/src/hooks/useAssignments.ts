import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../services/api';
import { Assignment } from '../types';
import toast from 'react-hot-toast';

export const useAssignments = () => {
  const queryClient = useQueryClient();

  const assignmentsQuery = useQuery({
    queryKey: ['assignments'],
    queryFn: api.getAssignments,
    staleTime: 30000,
  });

  const assignmentQuery = (id: string) =>
    useQuery({
      queryKey: ['assignment', id],
      queryFn: () => api.getAssignmentById(id),
      enabled: !!id,
    });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Assignment>) => api.createAssignment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Assignment created successfully');
    },
    onError: () => {
      toast.error('Failed to create assignment');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Assignment> }) =>
      api.updateAssignment(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.setQueryData(['assignment', updated.id], updated);
      toast.success('Assignment updated');
    },
    onError: () => {
      toast.error('Failed to update assignment');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAssignment(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.removeQueries({ queryKey: ['assignment', id] });
      toast.success('Assignment deleted');
    },
    onError: () => {
      toast.error('Failed to delete assignment');
    },
  });

  return {
    assignments: assignmentsQuery.data || [],
    isLoading: assignmentsQuery.isLoading,
    error: assignmentsQuery.error,
    refetch: assignmentsQuery.refetch,
    getAssignment: assignmentQuery,
    createAssignment: createMutation.mutate,
    updateAssignment: updateMutation.mutate,
    deleteAssignment: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

export const useAssignmentById = (id: string) => {
  return useQuery({
    queryKey: ['assignment', id],
    queryFn: () => api.getAssignmentById(id),
    enabled: !!id,
  });
};
