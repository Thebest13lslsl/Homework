import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { store } from './store/store';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchCurrentUser } from './store/slices/authSlice';

// Layout
import AppLayout from './components/layout/AppLayout';

// Auth
import LoginPage from './components/auth/LoginPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Pages
import DashboardPage from './components/dashboard/DashboardPage';
import AssignmentsPage from './components/assignments/AssignmentsPage';
import AssignmentDetail from './components/assignments/AssignmentDetail';
import AIGeneratorPage from './pages/AIGeneratorPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SchedulePage from './pages/SchedulePage';
import StudyPage from './pages/StudyPage';
import CollaborationPage from './pages/CollaborationPage';
import SettingsPage from './pages/SettingsPage';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

function AppContent() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Try to restore auth session
    const token = localStorage.getItem('accessToken');
    if (token && !isAuthenticated) {
      dispatch(fetchCurrentUser() as any);
    }
  }, [dispatch, isAuthenticated]);

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/assignments" element={<AssignmentsPage />} />
                <Route path="/assignments/:id" element={<AssignmentDetail />} />
                <Route path="/assignments/new" element={<AssignmentDetail />} />
                <Route path="/ai" element={<AIGeneratorPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/schedule" element={<SchedulePage />} />
                <Route path="/study" element={<StudyPage />} />
                <Route path="/collaboration" element={<CollaborationPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
