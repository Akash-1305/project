import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MemberDashboard } from './components/member/MemberDashboard';
import { LoadingPage } from './components/ui/LoadingSpinner';

const AppRoutes: React.FC = () => {
  const { isAuthenticated, userType, loading } = useAuth();

  if (loading) {
    return <LoadingPage />;
  }

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          userType === 'admin' ? (
            <Navigate to="/admin" replace />
          ) : (
            <Navigate to="/member" replace />
          )
        } 
      />
      <Route 
        path="/admin" 
        element={
          userType === 'admin' ? (
            <AdminDashboard />
          ) : (
            <Navigate to="/member" replace />
          )
        } 
      />
      <Route 
        path="/member" 
        element={
          userType === 'member' ? (
            <MemberDashboard />
          ) : (
            <Navigate to="/admin" replace />
          )
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-900">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;