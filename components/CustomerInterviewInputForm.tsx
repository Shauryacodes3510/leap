import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CustomerInterviewInput, InterviewMode } from '../types';

interface CustomerInterviewInputFormProps {
  onSubmit: (inputs: CustomerInterviewInput) => void;
}

const modes: InterviewMode[] = ['Soft', 'Realistic', 'Tough'];
const modeDetails = {
    Soft: 'A friendly customer giving mild pushback.',
    Realistic: 'A neutral, busy customer with sharp objections.',
    Tough: 'A highly skeptical persona looking to challenge everything.'
};
const domains = ["EdTech", "FinTech", "HealthTech", "SaaS", "E-commerce", "D2C", "Other"];


const CustomerInterviewInputForm: React.FC<CustomerInterviewInputFormProps> = ({ onSubmit }) => {
    const { currentUser } = useAuth();
    const [inputs, setInputs] = useState<CustomerInterviewInput>({
        startupName: '',
        pitch: '',
        targetUser: '',
        industry: domains[0],
        mode: 'Realistic'
    });

    useEffect(() => {
        if (currentUser?.startup) {
            setInputs(prev => ({
                ...prev,
                startupName: currentUser.startup!.name,
                // FIX: Changed oneLiner to one_liner
                pitch: currentUser.startup!.one_liner,
                // FIX: Changed targetAudience to target_audience
                targetUser: currentUser.startup!.target_audience,
                industry: currentUser.startup!.domain as any,
            }));
        }
    }, [currentUser]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setInputs(prev => ({ ...prev, [e.target.id]: e.target.value as any }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputs.startupName.trim() && inputs.pitch.trim() && inputs.targetUser.trim()) {
            onSubmit(inputs);
        }
    };
    
    const isDisabled = !inputs.startupName.trim() || !inputs.pitch.trim() || !inputs.targetUser.trim();

    return (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl shadow-2xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Customer Interview Simulator</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Practice your pitch against a tough AI-powered customer.</p>
            </div>
            <div className="space-y-4">
                <div><label htmlFor="startupName" className="label">Startup Name</label><input id="startupName" type="text" value={inputs.startupName} onChange={handleChange} className="input-field" required /></div>
                <div><label htmlFor="pitch" className="label">One-Line Pitch</label><input id="pitch" type="text" value={inputs.pitch} onChange={handleChange} className="input-field" required /></div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div><label htmlFor="targetUser" className="label">Target User Persona</label><input id="targetUser" type="text" value={inputs.targetUser} onChange={handleChange} placeholder="e.g., Freelance Graphic Designer" className="input-field" required /></div>
                    <div><label htmlFor="industry" className="label">Industry / Domain</label><select id="industry" value={inputs.industry} onChange={handleChange} className="input-field">{domains.map(d=><option key={d}>{d}</option>)}</select></div>
                </div>
                <div>
                    <label className="label">Simulation Mode</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {modes.map(mode => (
                            <button
                                type="button"
                                key={mode}
                                onClick={() => setInputs(prev => ({ ...prev, mode }))}
                                className={`p-3 text-left rounded-lg border-2 transition-all ${inputs.mode === mode ? 'border-amber-500 bg-amber-100/50 dark:bg-amber-900/30' : 'border-slate-300 dark:border-slate-600 hover:border-amber-400'}`}
                            >
                                <p className="font-bold text-slate-800 dark:text-slate-200">{mode}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{modeDetails[mode]}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; color: #334155; margin-bottom: 0.25rem; } .dark .label { color: #d1d5db; } .input-field { width: 100%; padding: 0.75rem; background-color: rgba(255,255,255,0.7); border: 1px solid #cbd5e1; border-radius: 0.375rem; } .dark .input-field { background-color: rgba(30,41,59,0.8); border-color: #475569; }`}</style>
            <div className="mt-6 flex justify-end">
                <button type="submit" disabled={isDisabled} className="w-full sm:w-auto flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-slate-400 disabled:to-slate-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/30">
                    Start Simulation
                </button>
            </div>
        </form>
    );
};

export default CustomerInterviewInputForm;