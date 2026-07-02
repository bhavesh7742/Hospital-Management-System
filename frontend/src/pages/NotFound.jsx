import React from 'react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="glass-card max-w-md p-8 border-slate-200/50">
        <h2 className="text-5xl font-black text-primary-600 dark:text-primary-400 mb-2">404</h2>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">Page Not Found</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
          The requested page hash does not exist or has been relocated. Return to your home portal.
        </p>
        <button
          onClick={() => window.location.hash = '#dashboard'}
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/10 focus:outline-none"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default NotFound;
