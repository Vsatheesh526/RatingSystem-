import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Auth Components
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Admin Components
import AdminDashboard from './components/admin/AdminDashboard';

// User Components
import StoreListings from './components/user/StoreListings';
import Profile from './components/user/Profile';

// Store Owner Components
import StoreDashboard from './components/store/StoreDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected Routes - Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Normal User */}
            <Route
              path="/stores"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <StoreListings />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - Store Owner */}
            <Route
              path="/store-dashboard"
              element={
                <ProtectedRoute allowedRoles={['store_owner']}>
                  <StoreDashboard />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes - All Authenticated Users */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Default Route */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;