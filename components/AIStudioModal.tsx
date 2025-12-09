import React from 'react';
import { ProjectPlan } from '../types';

interface AIStudioModalProps {
    idea: string;
    onClose: () => void;
    onExport: (plan: ProjectPlan) => void; // Assuming it exports a project plan
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);


const AIStudioModal: React.FC<AIStudioModalProps> = ({ idea, onClose, onExport }) => {
    // This is a placeholder as the full implementation is complex.
    // In a real scenario, this would have state and logic to interact with Gemini API.

    const mockPlan: ProjectPlan = {
        problemUnderstanding: { rephrased: 'Students struggle to find collaborators.', targetAudience: 'University Students' },
        solution: { description: 'A platform to match students based on skills and project ideas.', features: ['Profile Creation', 'Project Posting', 'Matching Algorithm'] },
        businessModel: { revenueStreams: [{ stream: 'Freemium', description: 'Basic features are free, premium features require a subscription.' }], pricingStrategy: 'Pro Tier @ ₹199/mo' },
        goToMarketStrategy: { channels: [{ channel: 'Campus Ambassadors', description: 'Recruit student ambassadors to promote the platform.' }], first1000UsersPlan: 'Target 3 major universities in Mumbai.' },
        mvpRoadmap: [{ phase: 'Phase 1', duration: '4 Weeks', features: ['User Signup', 'Basic Profiles'] }],
        mvpFlowchart: 'graph TD; A[User Signs Up] --> B[Creates Profile];',
        techStack: { description: 'Modern web stack', recommendations: [{ name: 'Frontend', tool: 'React', reason: 'Fast UI development' }] },
        codeSnippet: { title: 'Sample Component', language: 'jsx', code: 'const App = () => <div>Hello</div>;' },
        geminiIntegration: { suggestion: 'Use Gemini to generate project ideas.', apiEndpoint: '/api/generate-ideas' },
        learningResources: [{ title: 'React Docs', url: 'https://react.dev' }],
        studentBlueprint: { title: 'CollabHub', tagline: 'Find your co-founder.' },
        collaboratorMatches: []
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="w-full max-w-4xl h-[80vh] flex flex-col bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700">
                <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold">AI Studio</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"><CloseIcon /></button>
                </header>
                <main className="flex-grow p-6 overflow-y-auto">
                    <p className="text-center">AI Studio for idea: <span className="font-semibold">"{idea}"</span></p>
                    <p className="text-center text-slate-500 mt-4">(This is a placeholder UI for the AI Studio)</p>
                </main>
                <footer className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-4">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700">Cancel</button>
                    <button onClick={() => onExport(mockPlan)} className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white">Export Blueprint</button>
                </footer>
            </div>
        </div>
    );
};

export default AIStudioModal;
