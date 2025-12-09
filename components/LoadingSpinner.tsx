import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Brewing up a project plan for you...' }) => {
  return (
    <div className="flex flex-col items-center justify-center my-16 animate-fade-in">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-full bg-gradient-button animate-spin"></div>
        <div className="absolute inset-1 rounded-full bg-slate-100 dark:bg-slate-950"></div>
        <div className="absolute inset-0 rounded-full animate-pulse shadow-glow-button"></div>
      </div>
      <p className="mt-6 text-slate-400 text-lg">{message}</p>
    </div>
  );
};

export default LoadingSpinner;