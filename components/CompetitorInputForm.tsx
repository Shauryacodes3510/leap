import React, { useState } from 'react';
import { CompetitorFunnelInput } from '../types';

interface CompetitorInputFormProps {
  onSubmit: (inputs: CompetitorFunnelInput) => void;
  isLoading: boolean;
}

const industries = ["EdTech", "FinTech", "HealthTech", "SaaS", "E-commerce", "AgriTech", "DeepTech", "Gaming", "Creator Economy", "Other"];
const stages: CompetitorFunnelInput['userStartupStage'][] = ['Idea', 'MVP', 'Growing', 'Funded'];

const CompetitorInputForm: React.FC<CompetitorInputFormProps> = ({ onSubmit, isLoading }) => {
  const [inputs, setInputs] = useState<CompetitorFunnelInput>({
    competitorName: '',
    websiteUrl: '',
    industry: industries[0],
    userStartupStage: stages[0]
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setInputs(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputs.competitorName.trim() && inputs.websiteUrl.trim()) {
        onSubmit(inputs);
    }
  };
  
  const isDisabled = isLoading || !inputs.competitorName.trim() || !inputs.websiteUrl.trim();

  return (
    <form onSubmit={handleSubmit} className="p-6 rounded-2xl shadow-2xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Competitor Funnel AI</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Analyze a competitor to reverse-engineer their growth strategy.</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="competitorName" className="label">Competitor Name</label>
                <input id="competitorName" type="text" value={inputs.competitorName} onChange={handleChange} placeholder="e.g., Unacademy" className="input-field" />
            </div>
             <div>
                <label htmlFor="websiteUrl" className="label">Website URL</label>
                <input id="websiteUrl" type="url" value={inputs.websiteUrl} onChange={handleChange} placeholder="https://unacademy.com" className="input-field" />
            </div>
        </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="industry" className="label">Industry</label>
                <select id="industry" value={inputs.industry} onChange={handleChange} className="input-field">
                    {industries.map(d => <option key={d}>{d}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="userStartupStage" className="label">Your Startup Stage</label>
                 <select id="userStartupStage" value={inputs.userStartupStage} onChange={handleChange} className="input-field">
                    {stages.map(d => <option key={d}>{d}</option>)}
                </select>
            </div>
        </div>
      </div>
       <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; color: #334155; margin-bottom: 0.25rem; } .dark .label { color: #d1d5db; } .input-field { width: 100%; padding: 0.75rem; background-color: rgba(255,255,255,0.7); border: 1px solid #cbd5e1; border-radius: 0.375rem; } .dark .input-field { background-color: rgba(30,41,59,0.8); border-color: #475569; }`}</style>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isDisabled}
          className="w-full sm:w-auto flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300"
        >
          {isLoading ? 'Analyzing...' : 'Analyze Competitor'}
        </button>
      </div>
    </form>
  );
};

export default CompetitorInputForm;
