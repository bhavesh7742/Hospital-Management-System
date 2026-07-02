import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const [role, setRole] = useState('patient'); // patient, doctor, admin
  const [email, setEmail] = useState('alice@patient.com'); // Default pre-fill for ease of review
  const [password, setPassword] = useState('patient123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Auto update pre-fills when switching tabs to make reviewing seamless
  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError('');
    if (selectedRole === 'patient') {
      setEmail('alice@patient.com');
      setPassword('patient123');
    } else if (selectedRole === 'doctor') {
      setEmail('sarah@hospital.com');
      setPassword('doctor123');
    } else if (selectedRole === 'admin') {
      setEmail('admin@hospital.com');
      setPassword('admin123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    setError('');
    
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      window.location.hash = '#dashboard';
    } else {
      setError(result.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative colored grid blobs */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-primary-400/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="mx-auto w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/20 text-white mb-4 animate-pulse">
          <Stethoscope className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Welcome to HopeCare
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
          Advanced Hospital Management System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md py-8 px-6 shadow-xl border border-slate-200/50 dark:border-slate-800/60 rounded-3xl sm:px-10">
          
          {/* Role selection tab panel */}
          <div className="flex bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl mb-8">
            {['patient', 'doctor', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`flex-1 text-center py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  role === r
                    ? 'bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-sm border border-slate-200/30 dark:border-slate-800/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 rounded-2xl flex items-start space-x-3 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Form */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:text-white transition-all"
                  placeholder="Enter email"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="password" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:text-white transition-all"
                  placeholder="Enter password"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center space-x-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-md text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>

          {/* Quick links */}
          {role === 'patient' && (
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                New patient?{' '}
              </span>
              <a
                href="#register"
                className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
              >
                Register a new account
              </a>
            </div>
          )}

          {/* Seed demo quick logins helper alert */}
          <div className="mt-6 p-3.5 bg-primary-50/50 dark:bg-primary-950/20 border border-primary-100/30 dark:border-primary-900/30 rounded-2xl text-center">
            <span className="text-[10px] text-primary-700 dark:text-primary-400 font-semibold uppercase tracking-wider block mb-1">
              Demo Credentials Seeded
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
              Passwords: <span className="font-mono text-slate-800 dark:text-slate-200 font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-800/50">{role}123</span>
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
