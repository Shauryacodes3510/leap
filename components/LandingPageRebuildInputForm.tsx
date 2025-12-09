import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LandingPageRebuildInput } from '../types';

interface LandingPageRebuildInputFormProps {
  onSubmit: (inputs: LandingPageRebuildInput) => void;
  isLoading: boolean;
}

const domains: LandingPageRebuildInput['domain'][] = ['EdTech', 'FinTech', 'SaaS', 'D2C', 'HealthTech', 'Other'];
const goals: LandingPageRebuildInput['primaryGoal'][] = ['Signups', 'Waitlist', 'App Download', 'Sales'];

const LandingPageRebuildInputForm: React.FC<LandingPageRebuildInputFormProps> = ({ onSubmit, isLoading }) => {
    const { currentUser } = useAuth();
    const [inputs, setInputs] = useState<LandingPageRebuildInput>({
        startupName: '',
        domain: domains[0],
        targetAudience: '',
        inspirationUrl: '',
        primaryGoal: goals[0]
    });

    useEffect(() => {
        if (currentUser?.startup) {
            setInputs(prev => ({
                ...prev,
                startupName: currentUser.startup!.name,
                domain: currentUser.startup!.domain as any, // Cast for simplicity, assuming domain lists overlap
                // FIX: Changed targetAudience to target_audience
                targetAudience: currentUser.startup!.target_audience,
            }));
        }
    }, [currentUser]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setInputs(prev => ({...prev, [e.target.id]: e.target.value as any}));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputs.startupName.trim() && inputs.targetAudience.trim() && inputs.inspirationUrl.trim()) {
            onSubmit(inputs);
        }
    };
    
    const isDisabled = isLoading || !inputs.startupName.trim() || !inputs.inspirationUrl.trim();

    return (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl shadow-2xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Landing Page Rebuild AI</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Get a high-converting landing page inspired by the best in the business.</p>
            </div>
            <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                    <div><label htmlFor="startupName" className="label">Your Startup Name</label><input id="startupName" type="text" value={inputs.startupName} onChange={handleChange} className="input-field" required /></div>
                    <div><label htmlFor="inspirationUrl" className="label">Inspiration URL</label><input id="inspirationUrl" type="url" value={inputs.inspirationUrl} onChange={handleChange} placeholder="e.g., https://cred.club" className="input-field" required /></div>
                </div>
                 <div className="grid md:grid-cols-3 gap-4">
                    <div><label htmlFor="domain" className="label">Domain</label><select id="domain" value={inputs.domain} onChange={handleChange} className="input-field">{domains.map(d=><option key={d}>{d}</option>)}</select></div>
                    <div><label htmlFor="targetAudience" className="label">Target Audience</label><input id="targetAudience" type="text" value={inputs.targetAudience} onChange={handleChange} placeholder="e.g., College Students" className="input-field" required /></div>
                    <div><label htmlFor="primaryGoal" className="label">Primary Goal</label><select id="primaryGoal" value={inputs.primaryGoal} onChange={handleChange} className="input-field">{goals.map(g=><option key={g}>{g}</option>)}</select></div>
                </div>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; color: #334155; margin-bottom: 0.25rem; } .dark .label { color: #d1d5db; } .input-field { width: 100%; padding: 0.75rem; background-color: rgba(255,255,255,0.7); border: 1px solid #cbd5e1; border-radius: 0.375rem; } .dark .input-field { background-color: rgba(30,41,59,0.8); border-color: #475569; }`}</style>
            <div className="mt-6 flex justify-end">
                <button type="submit" disabled={isDisabled} className="w-full sm:w-auto flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-500/30">
                    {isLoading ? 'Working...' : '🪄 Rebuild Landing Page'}
                </button>
            </div>
        </form>
    );
};

export default LandingPageRebuildInputForm;