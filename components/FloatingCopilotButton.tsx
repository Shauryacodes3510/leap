import React from 'react';
import { GradientCopilotIcon } from './Icons';

const FloatingCopilotButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button
        onClick={onClick}
        id="ai-copilot-button"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-30 w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-white to-slate-200 shadow-2xl shadow-slate-500/30 flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-slate-300 ai-copilot-button-pulse-white"
        aria-label="Open AI Copilot"
    >
        <GradientCopilotIcon className="w-7 h-7 md:w-8 md:h-8" />
    </button>
);

export default FloatingCopilotButton;