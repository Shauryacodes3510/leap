import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface InputFormProps {
  idea: string;
  setIdea: (idea: string) => void;
  onSubmit: (idea: string) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ idea, setIdea, onSubmit, isLoading }) => {
  const { currentUser } = useAuth();

  useEffect(() => {
    // Pre-fill from profile only if the idea field is empty
    if (currentUser?.startup?.one_liner && !idea) {
      setIdea(currentUser.startup.one_liner);
    }
  }, [currentUser, setIdea, idea]);
  

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isLoading && idea.trim()) {
        onSubmit(idea);
      }
    }
  };

  const handleSubmit = () => {
      if (!isLoading && idea.trim()) {
          onSubmit(idea);
      }
  }

  return (
    <div className="w-full">
      <textarea
        id="idea-input"
        value={idea}
        onChange={(e) => setIdea(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g., An AI chatbot for exam prep"
        className="w-full h-24 sm:h-32 p-4 rounded-2xl text-slate-200 placeholder-slate-400 bg-slate-900/40 backdrop-blur-sm border border-slate-700/50 shadow-[0_0_20px_rgba(0,0,0,0.5)] focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none text-lg transition-all ring-1 ring-purple-500/30"
      />
      <div className="mt-4 flex justify-center items-center">
        <button
          id="generate-plan-button"
          onClick={handleSubmit}
          disabled={isLoading || !idea.trim()}
          className="w-full sm:w-auto flex justify-center items-center px-8 py-3 text-base font-medium rounded-full text-white futuristic-button disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Building...
            </>
          ) : '🚀 Generate My Startup Plan'}
        </button>
      </div>
    </div>
  );
};

export default InputForm;