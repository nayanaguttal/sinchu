import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { AuthGuard, RoleGuard, GuestGuard } from './components/AuthGuard';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import PatientDashboard from './pages/PatientDashboard';
import PatientUpload from './pages/PatientUpload';
import PatientTimeline from './pages/PatientTimeline';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientView from './pages/PatientView';

function AppRoutes() {
  const { profile } = useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<GuestGuard><Login /></GuestGuard>} />

            {/* Common Protected Routes */}
            <Route path="/onboarding" element={<AuthGuard><Onboarding /></AuthGuard>} />

            {/* Patient Routes */}
            <Route path="/patient/dashboard" element={
              <AuthGuard>
                <RoleGuard roles={['patient']}>
                  <PatientDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/patient/upload" element={
              <AuthGuard>
                <RoleGuard roles={['patient']}>
                  <PatientUpload />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/patient/timeline" element={
              <AuthGuard>
                <RoleGuard roles={['patient']}>
                  <PatientTimeline />
                </RoleGuard>
              </AuthGuard>
            } />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={
              <AuthGuard>
                <RoleGuard roles={['doctor']}>
                  <DoctorDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/doctor/patient/:id" element={
              <AuthGuard>
                <RoleGuard roles={['doctor']}>
                  <PatientView />
                </RoleGuard>
              </AuthGuard>
            } />

            {/* Redirection */}
            <Route path="/" element={
              <AuthGuard>
                {profile?.onboarded ? (
                  profile.role === 'patient' ? <Navigate to="/patient/dashboard" /> : <Navigate to="/doctor/dashboard" />
                ) : (
                  <Navigate to="/onboarding" />
                )}
              </AuthGuard>
            } />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
