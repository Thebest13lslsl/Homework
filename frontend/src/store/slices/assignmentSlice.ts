import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Assignment, AssignmentPriority, AssignmentSource, AssignmentStatus } from '../../types';
import * as api from '../../services/api';

interface AssignmentFilters {
  subject: string | null;
  source: AssignmentSource | null;
  status: AssignmentStatus | null;
  priority: AssignmentPriority | null;
  dateRange: { start: string | null; end: string | null };
  search: string;
}

interface AssignmentState {
  items: Assignment[];
  selectedAssignment: Assignment | null;
  filters: AssignmentFilters;
  sortBy: 'deadline' | 'priority' | 'subject' | 'status' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  viewMode: 'grid' | 'list';
  isLoading: boolean;
  error: string | null;
}

const initialState: AssignmentState = {
  items: [],
  selectedAssignment: null,
  filters: {
    subject: null,
    source: null,
    status: null,
    priority: null,
    dateRange: { start: null, end: null },
    search: '',
  },
  sortBy: 'deadline',
  sortOrder: 'asc',
  viewMode: 'grid',
  isLoading: false,
  error: null,
};

export const fetchAssignments = createAsyncThunk(
  'assignments/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await api.getAssignments();
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignments');
    }
  }
);

export const fetchAssignmentById = createAsyncThunk(
  'assignments/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await api.getAssignmentById(id);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch assignment');
    }
  }
);

export const createAssignment = createAsyncThunk(
  'assignments/create',
  async (data: Partial<Assignment>, { rejectWithValue }) => {
    try {
      return await api.createAssignment(data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create assignment');
    }
  }
);

export const updateAssignment = createAsyncThunk(
  'assignments/update',
  async ({ id, data }: { id: string; data: Partial<Assignment> }, { rejectWithValue }) => {
    try {
      return await api.updateAssignment(id, data);
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update assignment');
    }
  }
);

export const deleteAssignment = createAsyncThunk(
  'assignments/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.deleteAssignment(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete assignment');
    }
  }
);

const assignmentSlice = createSlice({
  name: 'assignments',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<AssignmentFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = initialState.filters;
    },
    setSortBy(state, action: PayloadAction<AssignmentState['sortBy']>) {
      state.sortBy = action.payload;
    },
    setSortOrder(state, action: PayloadAction<'asc' | 'desc'>) {
      state.sortOrder = action.payload;
    },
    setViewMode(state, action: PayloadAction<'grid' | 'list'>) {
      state.viewMode = action.payload;
    },
    setSelectedAssignment(state, action: PayloadAction<Assignment | null>) {
      state.selectedAssignment = action.payload;
    },
    updateAssignmentInList(state, action: PayloadAction<Assignment>) {
      const index = state.items.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchAssignments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchAssignmentById.fulfilled, (state, action) => {
        state.selectedAssignment = action.payload;
      })
      .addCase(createAssignment.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateAssignment.fulfilled, (state, action) => {
        const index = state.items.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.selectedAssignment?.id === action.payload.id) {
          state.selectedAssignment = action.payload;
        }
      })
      .addCase(deleteAssignment.fulfilled, (state, action) => {
        state.items = state.items.filter((a) => a.id !== action.payload);
        if (state.selectedAssignment?.id === action.payload) {
          state.selectedAssignment = null;
        }
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setSortBy,
  setSortOrder,
  setViewMode,
  setSelectedAssignment,
  updateAssignmentInList,
} = assignmentSlice.actions;
export default assignmentSlice.reducer;
