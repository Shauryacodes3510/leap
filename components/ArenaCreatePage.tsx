import React, { useState } from 'react';
import { View } from '../types';

interface ArenaCreatePageProps {
    onNavigate: (view: View, contextId?: string) => void;
}

const ArenaCreatePage: React.FC<ArenaCreatePageProps> = ({ onNavigate }) => {
    const [project, setProject] = useState({
        title: '',
        oneLiner: '',
        problem: '',
        features: '',
        stack: '',
        learnings: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setProject(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const handlePublish = (e: React.FormEvent) => {
        e.preventDefault();
        alert('Project published to your portfolio! (mock)');
        onNavigate('portfolios');
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold">Launch Your Solo Project</h1>
                <p className="text-slate-500 mt-2">Document your build and publish it to your public portfolio.</p>
            </div>
            <form onSubmit={handlePublish} className="p-6 space-y-6 rounded-2xl shadow-2xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                <div><label htmlFor="title" className="label">Project Title</label><input id="title" type="text" onChange={handleChange} value={project.title} className="input-field" required /></div>
                <div><label htmlFor="oneLiner" className="label">One Liner</label><input id="oneLiner" type="text" onChange={handleChange} value={project.oneLiner} className="input-field" required /></div>
                <div><label htmlFor="problem" className="label">Problem Solved <button type="button" className="ai-button">✨ Assist with AI</button></label><textarea id="problem" rows={3} onChange={handleChange} value={project.problem} className="input-field" required /></div>
                <div><label htmlFor="features" className="label">Features & Stack (comma-separated tags)</label><input id="features" type="text" placeholder="e.g., AI Chat, User Auth, React, Firebase" onChange={handleChange} value={project.features} className="input-field" /></div>
                <div><label htmlFor="learnings" className="label">What did you learn?</label><textarea id="learnings" rows={3} onChange={handleChange} value={project.learnings} className="input-field" /></div>
                
                <div className="grid md:grid-cols-2 gap-4">
                    <div><label className="label">Upload MVP (Figma, GitHub)</label><input type="file" className="file-input" /></div>
                    <div><label className="label">Upload Demo (Loom, YouTube)</label><input type="url" placeholder="https://loom.com/..." className="input-field" /></div>
                </div>

                <div className="flex justify-end gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button type="button" className="px-6 py-2 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700">Save as Draft</button>
                    <button type="submit" className="px-6 py-2 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Publish to Portfolio</button>
                </div>
            </form>
             <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } 
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: rgba(255,255,255,0.7); } 
                .dark .input-field { border-color: #475569; background-color: rgba(30,41,59,0.8); }
                .ai-button { font-size: 10px; margin-left: 8px; padding: 2px 6px; border-radius: 99px; background-color: #ede9fe; color: #7c3aed; }
                .file-input { width: 100%; font-size: 0.875rem; }
            `}</style>
        </div>
    );
};

export default ArenaCreatePage;
