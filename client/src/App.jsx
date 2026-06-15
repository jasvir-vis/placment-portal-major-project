import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { adminAPI } from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminSetup from './pages/AdminSetup';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminStudents from './pages/Admin/Students';
import AdminCompanies from './pages/Admin/Companies';
import AdminJobs from './pages/Admin/Jobs';
import AdminApplications from './pages/Admin/Applications';
import AdminPlacementResults from './pages/Admin/PlacementResults';
import AdminNotifications from './pages/Admin/Notifications';
import AdminPracticeBoard from './pages/Admin/PracticeBoard';

// Student Pages
import StudentDashboard from './pages/Student/Dashboard';
import StudentProfile from './pages/Student/Profile';
import StudentJobs from './pages/Student/Jobs';
import StudentApplications from './pages/Student/Applications';
import StudentResults from './pages/Student/Results';
import StudentPractice from './pages/Student/Practice';

// Company Pages
import CompanyDashboard from './pages/Company/Dashboard';
import CompanyProfile from './pages/Company/Profile';
import CompanyJobs from './pages/Company/Jobs';
import CompanyApplicants from './pages/Company/Applicants';
import CompanyPlacementResults from './pages/Company/PlacementResults';
import CompanyNotifications from './pages/Company/Notifications';

// Coordinator Pages
import CoordinatorDashboard from './pages/Coordinator/Dashboard';
import CoordinatorStudents from './pages/Coordinator/Students';
import CoordinatorApplications from './pages/Coordinator/Applications';
import CoordinatorStatistics from './pages/Coordinator/Statistics';
import CoordinatorCompanies from './pages/Coordinator/Companies';
import CoordinatorJobs from './pages/Coordinator/Jobs';
import CoordinatorPlacementResults from './pages/Coordinator/PlacementResults';
import CoordinatorNotifications from './pages/Coordinator/Notifications';

function AppContent() {
  const { user, loading } = useAuth();
  const [adminExists, setAdminExists] = useState(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    checkAdminExists();
  }, []);

  const checkAdminExists = async () => {
    try {
      const response = await adminAPI.checkAdminExists();
      if (response.data.success) {
        setAdminExists(response.data.data.adminExists);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    } finally {
      setCheckingAdmin(false);
    }
  };

  if (loading || checkingAdmin) {
    return <LoadingSpinner />;
  }

  // If no admin exists, show admin setup page
  if (!adminExists) {
    return <AdminSetup />;
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/admin-setup" element={<AdminSetup />} />
        
        <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={
            user?.role === 'admin' ? <AdminDashboard /> :
            user?.role === 'student' ? <StudentDashboard /> :
            user?.role === 'company' ? <CompanyDashboard /> :
            user?.role === 'coordinator' ? <CoordinatorDashboard /> :
            <Navigate to="/login" />
          } />
          
          {/* Admin Routes */}
          <Route path="admin/users" element={user?.role === 'admin' ? <AdminUsers /> : <Navigate to="/login" />} />
          <Route path="admin/students" element={user?.role === 'admin' ? <AdminStudents /> : <Navigate to="/login" />} />
          <Route path="admin/companies" element={user?.role === 'admin' ? <AdminCompanies /> : <Navigate to="/login" />} />
          <Route path="admin/jobs" element={user?.role === 'admin' ? <AdminJobs /> : <Navigate to="/login" />} />
          <Route path="admin/applications" element={user?.role === 'admin' ? <AdminApplications /> : <Navigate to="/login" />} />
          <Route path="admin/placement-results" element={user?.role === 'admin' ? <AdminPlacementResults /> : <Navigate to="/login" />} />
          <Route path="admin/notifications" element={user?.role === 'admin' ? <AdminNotifications /> : <Navigate to="/login" />} />
          <Route path="admin/practice-board" element={user?.role === 'admin' ? <AdminPracticeBoard /> : <Navigate to="/login" />} />
          
          {/* Student Routes */}
          <Route path="student/profile" element={user?.role === 'student' ? <StudentProfile /> : <Navigate to="/login" />} />
          <Route path="student/jobs" element={user?.role === 'student' ? <StudentJobs /> : <Navigate to="/login" />} />
          <Route path="student/applications" element={user?.role === 'student' ? <StudentApplications /> : <Navigate to="/login" />} />
          <Route path="student/results" element={user?.role === 'student' ? <StudentResults /> : <Navigate to="/login" />} />
          <Route path="student/practice" element={user?.role === 'student' ? <StudentPractice /> : <Navigate to="/login" />} />
          
          {/* Company Routes */}
          <Route path="company/profile" element={user?.role === 'company' ? <CompanyProfile /> : <Navigate to="/login" />} />
          <Route path="company/jobs" element={user?.role === 'company' ? <CompanyJobs /> : <Navigate to="/login" />} />
          <Route path="company/applicants" element={user?.role === 'company' ? <CompanyApplicants /> : <Navigate to="/login" />} />
          <Route path="company/placement-results" element={user?.role === 'company' ? <CompanyPlacementResults /> : <Navigate to="/login" />} />
          <Route path="company/notifications" element={user?.role === 'company' ? <CompanyNotifications /> : <Navigate to="/login" />} />
          
          {/* Coordinator Routes */}
          <Route path="coordinator/students" element={user?.role === 'coordinator' ? <CoordinatorStudents /> : <Navigate to="/login" />} />
          <Route path="coordinator/applications" element={user?.role === 'coordinator' ? <CoordinatorApplications /> : <Navigate to="/login" />} />
          <Route path="coordinator/statistics" element={user?.role === 'coordinator' ? <CoordinatorStatistics /> : <Navigate to="/login" />} />
          <Route path="coordinator/companies" element={user?.role === 'coordinator' ? <CoordinatorCompanies /> : <Navigate to="/login" />} />
          <Route path="coordinator/jobs" element={user?.role === 'coordinator' ? <CoordinatorJobs /> : <Navigate to="/login" />} />
          <Route path="coordinator/placement-results" element={user?.role === 'coordinator' ? <CoordinatorPlacementResults /> : <Navigate to="/login" />} />
          <Route path="coordinator/notifications" element={user?.role === 'coordinator' ? <CoordinatorNotifications /> : <Navigate to="/login" />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
