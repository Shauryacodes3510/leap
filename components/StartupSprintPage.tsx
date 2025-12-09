
import React, { useState, useEffect, useCallback } from 'react';
import { View, SprintChallenge, SprintSubmission, SprintEvaluation, SprintChallengeApiResponse, SprintEvaluationApiResponse, Clarification, MvpProject } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';
import { generateSprintChallenge, evaluateSprintSubmission } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface StartupSprintPageProps {
    onNavigate: (view: View, profileId?: string) => void;
    projectPlanIdea?: string | null;
}

type SprintStatus = 'idle' | 'generating' | 'ready' | 'submitting' | 'evaluating' | 'complete';

// Type Guards
function isSprintChallenge(response: any): response is SprintChallenge {
    return response && response.problemBrief !== undefined;
}
function isSprintEvaluation(response: any): response is SprintEvaluation {
    return response && response.startupReadinessScore !== undefined;
}

const StartupSprintPage: React.FC<StartupSprintPageProps> = ({ onNavigate, projectPlanIdea }) => {
    const { currentUser, updateCurrentUser, sendNotification } = useAuth();
    const { triggerAiProactiveMessage } = useData();
    const [status, setStatus] = useState<SprintStatus>('idle');
    const [challenge, setChallenge] = useState<SprintChallenge | null>(null);
    const [submission, setSubmission] = useState<Partial<SprintSubmission>>({});
    const [evaluation, setEvaluation] = useState<SprintEvaluation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState('');

    const handleGenerateChallenge = useCallback(async () => {
        setStatus('generating');
        setError(null);
        try {
            const result = await generateSprintChallenge({
                interests: currentUser?.interests || '',
                idea: projectPlanIdea
            });
            if (isSprintChallenge(result)) {
                setChallenge(result);
                setStatus('ready');
            } else {
                setError((result as Clarification).clarificationNeeded);
                setStatus('idle');
            }
        } catch (e: any) {
            setError(e.message);
            setStatus('idle');
        }
    }, [currentUser?.interests, projectPlanIdea]);
    
    useEffect(() => {
        // Automatically start generating a challenge when the component mounts
        if (status === 'idle') {
            handleGenerateChallenge();
        }
    }, [status, handleGenerateChallenge]);


    useEffect(() => {
        if (!challenge?.endDate) return;

        const timer = setInterval(() => {
            const now = new Date();
            const endDate = new Date(challenge.endDate);
            const difference = endDate.getTime() - now.getTime();
            if (difference > 0) {
                const hours = Math.floor((difference / (1000 * 60 * 60)));
                const minutes = Math.floor((difference / 1000 / 60) % 60);
                const seconds = Math.floor((difference / 1000) % 60);
                setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            } else {
                setTimeLeft('Time Up!');
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [challenge?.endDate]);

    const handleSubmissionChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setSubmission(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const handleSubmissionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('evaluating');
        setError(null);
        try {
            const result = await evaluateSprintSubmission(submission as SprintSubmission);
            if (isSprintEvaluation(result)) {
                setEvaluation(result);
                // Save to user's profile
                const earnedXp = 150;
                // FIX: Changed sprintId to sprint_id
                const completedMvp: MvpProject = {
                    sprint_id: challenge!.id,
                    project_name: submission.projectName || 'Untitled Project',
                    submission_date: new Date().toLocaleDateString('en-IN'),
                    status: 'Rated' as const,
                    submission_details: submission as SprintSubmission,
                    evaluation: result,
                    ai_summary: 'An AI-generated summary of this successful project launch.',
                    public: false,
                    earned_xp: earnedXp,
                };
                // FIX: Changed mvpProjects to mvp_projects
                const updatedMvps = [...(currentUser?.mvp_projects || []), completedMvp];
                // FIX: Changed totalMvpScore to total_mvp_score
                const newTotalScore = (currentUser?.total_mvp_score || 0) + result.startupReadinessScore;
                const newXp = (currentUser?.xp || 0) + earnedXp;
                // FIX: Changed property names to snake_case
                updateCurrentUser({ 
                    mvp_projects: updatedMvps, 
                    total_mvp_score: newTotalScore,
                    xp: newXp
                });
                
                // Automations
                if (currentUser) {
                    await sendNotification(currentUser.id, `🎉 You completed the "${challenge!.title}" sprint! +${earnedXp} XP earned.`);
                    triggerAiProactiveMessage(`Congratulations on finishing the "${challenge!.title}" sprint! I've analyzed your submission. Would you like me to help you refine your pitch deck based on the feedback?`);
                }

                setStatus('complete');
            } else {
                setError((result as Clarification).clarificationNeeded);
                setStatus('submitting');
            }
        } catch (e: any) {
            setError(e.message);
            setStatus('submitting');
        }
    };
    
    // Renders the main content based on the current status
    const renderContent = () => {
        switch(status) {
            case 'generating':
                return <LoadingSpinner message="Generating your challenge..." />;

            case 'ready':
                return challenge && (
                    <div className="p-6 text-center space-y-4 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                         <h2 className="text-2xl font-bold">{challenge.title}</h2>
                         <p><strong>Problem:</strong> {challenge.problemBrief}</p>
                         <p><strong>Target User:</strong> {challenge.targetUser}</p>
                         <p className="text-sm bg-slate-100 dark:bg-slate-800/50 p-3 rounded-lg"><strong>MVP Brief:</strong> {challenge.mvpBrief}</p>
                         <div className="flex gap-4 justify-center">
                            <button onClick={() => setStatus('submitting')} className="btn-primary">Accept Challenge</button>
                            <button onClick={handleGenerateChallenge} className="btn-secondary">Re-roll</button>
                         </div>
                    </div>
                );
            
            case 'submitting':
                return (
                    <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                         <h3 className="text-2xl font-bold text-center mb-4">Submit Your MVP</h3>
                         <div className="text-center font-bold text-2xl text-purple-500 mb-4">{timeLeft}</div>
                         <form onSubmit={handleSubmissionSubmit} className="space-y-3">
                            <div><label htmlFor="projectName" className="label">Project Name</label><input id="projectName" type="text" onChange={handleSubmissionChange} className="input-field" required /></div>
                            <div><label htmlFor="ideaSummary" className="label">Idea Summary (300 words)</label><textarea id="ideaSummary" rows={4} onChange={handleSubmissionChange} className="input-field" required /></div>
                            <div><label htmlFor="designLink" className="label">Design (Figma, Framer)</label><input id="designLink" type="url" onChange={handleSubmissionChange} className="input-field" required /></div>
                            <div><label htmlFor="buildLink" className="label">Build (MVP Link)</label><input id="buildLink" type="url" onChange={handleSubmissionChange} className="input-field" required /></div>
                            <div><label htmlFor="demoLink" className="label">Demo (Loom Pitch)</label><input id="demoLink" type="url" onChange={handleSubmissionChange} className="input-field" required /></div>
                            <div><label htmlFor="teamInfo" className="label">Team Info</label><input id="teamInfo" type="text" onChange={handleSubmissionChange} className="input-field" required /></div>
                            <button type="submit" className="w-full py-3 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors">Submit for Evaluation</button>
                         </form>
                    </div>
                );

            case 'evaluating':
                return <LoadingSpinner message="AI is evaluating your submission..." />;
            
            case 'complete':
                return evaluation && (
                    <div className="p-6 space-y-4 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h2 className="text-2xl font-bold text-center">Evaluation Complete!</h2>
                        <div className="text-center">
                            <p className="font-semibold">Startup Readiness Score</p>
                            <p className="text-5xl font-extrabold text-purple-500">{evaluation.startupReadinessScore}/100</p>
                            <p className="font-bold text-yellow-500 text-lg">+150 XP</p>
                        </div>
                        <div>
                            <h4 className="font-bold">Strengths & Weaknesses</h4>
                            <ul className="text-sm list-disc list-inside">
                                {evaluation.strengthWeaknessReport.strengths.map((s, i) => <li key={i} className="text-green-600">{s}</li>)}
                                {evaluation.strengthWeaknessReport.weaknesses.map((w, i) => <li key={i} className="text-yellow-600">{w}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-bold">Investor Questions You'd Be Asked</h4>
                            <ul className="text-sm list-disc list-inside">{evaluation.investorQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
                        </div>
                        <div>
                            <h4 className="font-bold">AI Growth Suggestions</h4>
                            <ul className="text-sm list-disc list-inside">{evaluation.growthSuggestions.nextWeekActions.map((a, i) => <li key={i}>{a}</li>)}</ul>
                        </div>
                         <div className="flex gap-4 justify-center">
                            <button onClick={() => setStatus('idle')} className="btn-secondary">Start New Challenge</button>
                            <button onClick={() => onNavigate('profile', currentUser?.id)} className="btn-primary">View in Portfolio</button>
                         </div>
                    </div>
                );

            default:
                return <div>Loading...</div>;
        }
    };

    return (
        <div>
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg mb-4">{error}</div>}
            {renderContent()}
            <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } 
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } 
                .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }
                .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; }
                .btn-secondary { padding: 8px 16px; background-color: #e5e7eb; color: #1f2937; border-radius: 8px; font-weight: 600; }
                .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
            `}</style>
        </div>
    );
};

export default StartupSprintPage;
