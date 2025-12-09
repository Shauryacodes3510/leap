import React from 'react';
import { View } from '../types';

interface ToolCardProps {
  id?: string;
  view: View;
  icon: React.ReactNode;
  title: string;
  description: string;
  onNavigate: (view: View) => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ id, view, icon, title, description, onNavigate }) => {
  return (
    <button
      id={id}
      onClick={() => onNavigate(view)}
      className="group text-left p-4 premium-card rounded-xl"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800/50 flex items-center justify-center text-xl">
          {icon}
        </div>
        <h3 className="font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
    </button>
  );
};

export default ToolCard;