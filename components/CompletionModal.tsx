import React, { useState } from 'react';
import { View, ProjectPlan } from '../types';

interface CompletionModalProps {
    challengeId?: string;
    onClose: () => void;
    onNavigate: (view: View) => void;
    onPublish: (details: { title: string; oneLiner: string; challengeId?: string; dailySubmissions?: any; }) => void;
    blueprint?: ProjectPlan;
    isTutorialCompletion?: boolean;
    submissions?: any;
}

const CompletionModal: React.FC<CompletionModalProps> = ({ challengeId, onClose, onNavigate, onPublish, blueprint, isTutorialCompletion, submissions }) => {
    const [view, setView] = useState<'initial' | 'form' | 'published'>(blueprint ? 'form' : 'initial');
    const [projectTitle, setProjectTitle] = useState(blueprint?.studentBlueprint.title || '');
    const [oneLiner, setOneLiner] = useState(blueprint?.studentBlueprint.tagline || '');
    const [error, setError] = useState('');

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectTitle.trim()) {
            setError('Project Title is required.');
            return;
        }
        setError('');
        onPublish({
            challengeId,
            title: projectTitle,
            oneLiner,
            dailySubmissions: submissions,
        });
        setView('published');
    };

    if (isTutorialCompletion) {
        return (
            <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
                <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700 p-8 text-center">
                    <div className="text-6xl mb-4">🎉</div>
                    <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
                        Tutorial Completed!
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
                        You've learned the basics of LEAP. Now you're ready to start building. What's next?
                    </p>
                    <div className="space-y-3 sm:space-y-0 sm:flex sm:gap-4 sm:justify-center">
                        <button
                            onClick={() => {
                                onNavigate('home');
                                onClose();
                            }}
                            className="w-full sm:w-auto p-3 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                        >
                            🚀 Start my first project
                        </button>
                        <button
                            onClick={() => {
                                onNavigate('sprint');
                                onClose();
                            }}
                            className="w-full sm:w-auto p-3 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
                        >
                            ⚔️ Explore Challenges
                        </button>
                    </div>
                     <button onClick={onClose} className="mt-8 text-sm text-slate-500 dark:text-slate-400 hover:underline">
                        Close
                    </button>
                </div>
            </div>
        );
    }


    const renderContent = () => {
        switch (view) {
            case 'initial':
                return (
                    <>
                        <div className="text-6xl mb-4">🎉</div>
                        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
                            Challenge Complete!
                        </h2>
                        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
                            Congratulations on building your MVP. What's next?
                        </p>
                        <div className="space-y-4">
                            <button 
                                onClick={() => setView('form')}
                                className="w-full p-4 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-all text-left flex items-center gap-4 group"
                            >
                                <span className="text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">🚀</span>
                                <div>
                                    <p className="text-lg">Publish Your Challenge</p>
                                    <p className="text-xs font-normal opacity-80">Add to your portfolio, join the leaderboard & share with the community — all in one go!</p>
                                </div>
                            </button>
                        </div>
                        <button onClick={onClose} className="mt-8 text-sm text-slate-500 dark:text-slate-400 hover:underline">
                            Maybe later
                        </button>
                    </>
                );
            
            case 'form':
                return (
                    <form onSubmit={handleFormSubmit}>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                            Publish Your Project
                        </h2>
                        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
                        <div className="space-y-4 text-left">
                            <div>
                                <label htmlFor="projectTitle" className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Project Title <span className="text-red-500">*</span></label>
                                <input id="projectTitle" type="text" value={projectTitle} onChange={e => setProjectTitle(e.target.value)} className="w-full p-2 border rounded-md bg-white/50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700" required />
                            </div>
                            <div>
                                <label htmlFor="oneLiner" className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">One-liner / Elevator Pitch (Optional)</label>
                                <textarea id="oneLiner" value={oneLiner} onChange={e => setOneLiner(e.target.value)} rows={3} className="w-full p-2 border rounded-md bg-white/50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700" />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={() => blueprint ? onClose() : setView('initial')} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700">Back</button>
                            <button type="submit" disabled={!projectTitle.trim()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:bg-slate-400">Publish</button>
                        </div>
                    </form>
                );

            case 'published':
                 return (
                    <>
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
                            Successfully Published!
                        </h2>
                        <p className="text-base text-slate-600 dark:text-slate-300 mb-6">
                            🚀 Your project has been published to your Portfolio, Community, and Leaderboard!
                        </p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => { onNavigate('portfolios'); onClose(); }} className="px-4 py-2 text-sm font-semibold rounded-md bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                                View Project
                            </button>
                            <button className="px-3 py-2 text-sm font-semibold rounded-md bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">🔗 Copy Link</button>
                        </div>
                         <button onClick={onClose} className="mt-8 px-6 py-2 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors">
                            Awesome!
                        </button>
                    </>
                );
        }
    };
    
    return (
         <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700 p-8">
                {renderContent()}
            </div>
        </div>
    );
};

export default CompletionModal;
