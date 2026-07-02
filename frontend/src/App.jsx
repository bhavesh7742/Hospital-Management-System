import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

const MainApp = () => {
  const [hash, setHash] = useState(window.location.hash);
  const { user, loading } = useAuth();

  // Listen to hash route changes
  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Set default route if none
    if (!window.location.hash) {
      window.location.hash = '#dashboard';
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Show a base loading screen if fetching current session
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-16 h-16 rounded-full border-4 border-primary-500/30 animate-ping"></div>
          <div className="relative w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/50">
            <svg
              className="w-6 h-6 text-white animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              ></path>
            </svg>
          </div>
        </div>
        <p className="mt-4 text-slate-600 dark:text-slate-400 font-medium animate-pulse">
          Loading HopeCare, please wait...
        </p>
      </div>
    );
  }

  // Auth routing flows
  if (hash === '#login') {
    return user ? <div className="hidden">{window.location.hash = '#dashboard'}</div> : <Login />;
  }

  if (hash === '#register') {
    return user ? <div className="hidden">{window.location.hash = '#dashboard'}</div> : <Register />;
  }

  // Guard all other routes
  if (!user) {
    window.location.hash = '#login';
    return null;
  }

  // Helper validation to prevent invalid hash loads
  const renderDashboardView = () => {
    const activeRoute = hash || '#dashboard';

    if (user.role === 'patient') {
      const patientAllowedHashes = ['#dashboard', '#appointments', '#prescriptions', '#reports', '#profile'];
      if (!patientAllowedHashes.includes(activeRoute)) {
        return <NotFound />;
      }
      return (
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientDashboard currentHash={activeRoute} />
        </ProtectedRoute>
      );
    }

    if (user.role === 'doctor') {
      const doctorAllowedHashes = ['#dashboard', '#appointments', '#patients', '#profile'];
      if (!doctorAllowedHashes.includes(activeRoute)) {
        return <NotFound />;
      }
      return (
        <ProtectedRoute allowedRoles={['doctor']}>
          <DoctorDashboard currentHash={activeRoute} />
        </ProtectedRoute>
      );
    }

    if (user.role === 'admin') {
      const adminAllowedHashes = ['#dashboard', '#manage-doctors', '#manage-patients', '#manage-departments'];
      if (!adminAllowedHashes.includes(activeRoute)) {
        return <NotFound />;
      }
      return (
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard currentHash={activeRoute} />
        </ProtectedRoute>
      );
    }

    return <NotFound />;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      {/* Sidebar Navigation */}
      <Sidebar currentHash={hash} />

      {/* Main dashboard content container */}
      <div className="flex-1 flex flex-col min-h-screen lg:pl-64">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {renderDashboardView()}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
