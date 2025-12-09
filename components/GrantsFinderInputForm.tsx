import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GrantsFinderInput, StartupProfile, StartupStage } from '../types';

interface GrantsFinderInputFormProps {
  onSubmit: (inputs: GrantsFinderInput) => void;
  isLoading: boolean;
}

const stages: GrantsFinderInput['startupStage'][] = ['Idea', 'Prototype', 'MVP', 'Post-Revenue', 'Scaling'];
const domains: GrantsFinderInput['industryDomain'][] = ['EdTech', 'FinTech', 'HealthTech', 'AgriTech', 'SaaS', 'DeepTech', 'D2C', 'Other'];

const mapStage = (stage: StartupStage): GrantsFinderInput['startupStage'] => {
    switch(stage) {
        case 'Early Traction':
        case 'Early Revenue':
        case 'Fundraising':
        case 'Pre-Series A':
        case 'Series A':
        case 'Series B':
        case 'Series C':
            return 'Post-Revenue';
        case 'Idea':
        case 'Prototype':
        case 'MVP':
        case 'Scaling':
            return stage;
        default:
            return 'Idea';
    }
};

const mapDomain = (domain: StartupProfile['domain']): GrantsFinderInput['industryDomain'] => {
    switch(domain) {
        case 'B2B SaaS':
            return 'SaaS';
        case 'Web3':
            return 'DeepTech';
        case 'EdTech':
        case 'FinTech':
        case 'HealthTech':
        case 'AgriTech':
        case 'D2C':
        case 'Other':
            return domain;
        default:
            return 'Other';
    }
};

const GrantsFinderInputForm: React.FC<GrantsFinderInputFormProps> = ({ onSubmit, isLoading }) => {
  const { currentUser } = useAuth();
  const [inputs, setInputs] = useState<GrantsFinderInput>({
    startupIdea: '',
    startupStage: 'Prototype',
    industryDomain: 'EdTech'
  });

  useEffect(() => {
    if (currentUser?.startup) {
        setInputs({
            // FIX: Changed oneLiner to one_liner
            startupIdea: currentUser.startup.one_liner,
            startupStage: mapStage(currentUser.startup.stage),
            industryDomain: mapDomain(currentUser.startup.domain)
        });
    }
  }, [currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setInputs(prev => ({...prev, [id]: value as any }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputs.startupIdea.trim()) {
        onSubmit(inputs);
    }
  };
  
  const isDisabled = isLoading || !inputs.startupIdea.trim();

  return (
    <form onSubmit={handleSubmit} className="p-6 rounded-2xl shadow-2xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Grants &amp; Funding Finder</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Discover personalized funding opportunities for your startup.</p>
      </div>
      <div className="space-y-4">
        <div>
            <label htmlFor="startupIdea" className="block text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">
                Your Startup Idea
            </label>
            <textarea
                id="startupIdea"
                value={inputs.startupIdea}
                onChange={handleChange}
                placeholder="e.g., A mobile-first AI tutor for rural students that works offline."
                className="w-full h-24 p-3 bg-white/50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 transition-all resize-none"
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="startupStage" className="block text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">
                    Startup Stage
                </label>
                <select id="startupStage" value={inputs.startupStage} onChange={handleChange} className="w-full p-3 bg-white/50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 transition-all">
                    {stages.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="industryDomain" className="block text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">
                    Industry Domain
                </label>
                <select id="industryDomain" value={inputs.industryDomain} onChange={handleChange} className="w-full p-3 bg-white/50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-green-500 transition-all">
                    {domains.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isDisabled}
          className="w-full sm:w-auto flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 shadow-lg shadow-green-500/30"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Finding Grants...
            </>
          ) : '💸 Find Funding'}
        </button>
      </div>
    </form>
  );
};

export default GrantsFinderInputForm;