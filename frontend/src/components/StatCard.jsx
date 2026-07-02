import React from 'react';

const StatCard = ({ title, value, icon: Icon, description, trend, color = 'blue' }) => {
  // Define themes
  const themes = {
    blue: {
      bg: 'bg-blue-50/50 dark:bg-blue-950/20',
      iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      border: 'border-blue-100/50 dark:border-blue-900/30'
    },
    green: {
      bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      border: 'border-emerald-100/50 dark:border-emerald-900/30'
    },
    purple: {
      bg: 'bg-purple-50/50 dark:bg-purple-950/20',
      iconBg: 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
      border: 'border-purple-100/50 dark:border-purple-900/30'
    },
    orange: {
      bg: 'bg-amber-50/50 dark:bg-amber-950/20',
      iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      border: 'border-amber-100/50 dark:border-amber-900/30'
    },
    red: {
      bg: 'bg-rose-50/50 dark:bg-rose-950/20',
      iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
      border: 'border-rose-100/50 dark:border-rose-900/30'
    }
  };

  const currentTheme = themes[color] || themes.blue;

  return (
    <div className={`glass-card p-6 border ${currentTheme.border} relative overflow-hidden transition-all duration-300 group`}>
      {/* Decorative circle glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary-500/5 dark:bg-primary-500/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500" />
      
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
            {title}
          </p>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:-translate-y-1 duration-300 ${currentTheme.iconBg}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>

      {(description || trend) && (
        <div className="mt-4 flex items-center space-x-2">
          {trend && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              trend.type === 'up' 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' 
                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
            }`}>
              {trend.value}
            </span>
          )}
          {description && (
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium truncate">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
