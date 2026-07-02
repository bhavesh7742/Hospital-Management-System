import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  FolderHeart,
  UserCog,
  Users,
  Building,
  LogOut,
  Menu,
  X,
  Stethoscope
} from 'lucide-react';

const Sidebar = ({ currentHash }) => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  // Navigation schema based on role
  const getNavLinks = () => {
    switch (user.role) {
      case 'patient':
        return [
          { hash: '#dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { hash: '#appointments', label: 'My Appointments', icon: Calendar },
          { hash: '#prescriptions', label: 'Prescriptions', icon: FileText },
          { hash: '#reports', label: 'Medical Reports', icon: FolderHeart },
          { hash: '#profile', label: 'My Profile', icon: UserCog },
        ];
      case 'doctor':
        return [
          { hash: '#dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { hash: '#appointments', label: 'Appointments', icon: Calendar },
          { hash: '#patients', label: 'Patient Records', icon: Users },
          { hash: '#profile', label: 'Profile & Slots', icon: UserCog },
        ];
      case 'admin':
        return [
          { hash: '#dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { hash: '#manage-doctors', label: 'Manage Doctors', icon: Stethoscope },
          { hash: '#manage-patients', label: 'Manage Patients', icon: Users },
          { hash: '#manage-departments', label: 'Departments', icon: Building },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  const handleLinkClick = (hash) => {
    window.location.hash = hash;
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm text-slate-700 dark:text-slate-200 focus:outline-none"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Navigation panel */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 z-40 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 px-4 py-6">
          {/* Hospital Brand logo */}
          <div className="flex items-center space-x-3 px-3 mb-8">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-md shadow-primary-500/20 text-white">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                HopeCare
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
                Management
              </span>
            </div>
          </div>

          {/* User brief profile */}
          <div className="mb-6 p-3 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-900/60 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-bold flex items-center justify-center">
              {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-primary-600 dark:text-primary-400 font-medium capitalize">
                {user.role} Portal
              </p>
            </div>
          </div>

          {/* Links list */}
          <nav className="flex-1 space-y-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = currentHash === link.hash || (currentHash === '' && link.hash === '#dashboard');
              return (
                <button
                  key={link.hash}
                  onClick={() => handleLinkClick(link.hash)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 shadow-sm shadow-primary-500/5'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer controls: logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/40">
          <button
            onClick={() => {
              logout();
              window.location.hash = '#login';
            }}
            className="w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all focus:outline-none"
          >
            <LogOut className="w-5 h-5 text-rose-500" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
