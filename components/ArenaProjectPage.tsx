

import React from 'react';
import { View, ArenaProject, ArenaChallenge, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { BackIcon, GitHubIcon, FigmaIcon } from './Icons';

interface ArenaProjectPageProps {
    projectId: string;
    onNavigate: (view: View, contextId?: string) => void;
    arenaProjects: ArenaProject[];
    arenaChallenges: ArenaChallenge[];
    users: User[];
    onUpvoteProject: (projectId: string) => void;
}

const LinkButton: React.FC<{ href: string; icon: React.ReactNode; label: string }> = ({ href, icon, label }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
        {icon}
        {label}
    </a>
);

const ArenaProjectPage: React.FC<ArenaProjectPageProps> = ({ projectId, onNavigate, arenaProjects, arenaChallenges, users, onUpvoteProject }) => {
    const { currentUser } = useAuth();

    const project = arenaProjects.find(p => p.id === projectId);
    // FIX: Changed challengeId to challenge_id
    const challenge = project?.challenge_id ? arenaChallenges.find(c => c.id === project.challenge_id) : null;
    // FIX: Changed authorId to author_id
    const author = users.find(u => u.id === project?.author_id);

    if (!project || !author) {
        return <div className="text-center p-8">Project not found.</div>;
    }

    // FIX: Changed upvotedProjects to upvoted_projects
    const isVoted = currentUser?.upvoted_projects?.includes(project.id) || false;

    const handleUpvote = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUser) return;
        
        // This now handles all logic centrally.
        onUpvoteProject(project.id);
    };

    return (
        <div className="animate-fade-in space-y-8">
            <header className="flex items-center gap-4">
                <button onClick={() => onNavigate('portfolios')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold">{project.title}</h1>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h2 className="font-bold text-xl mb-3">Project Summary</h2>
                        <div className="space-y-4 text-sm">
                            <p><strong>Problem:</strong> {project.problem}</p>
                            {/* FIX: Changed personaDescription to persona_description */}
                            <p><strong>Target User:</strong> {project.persona_description}</p>
                            <p><strong>Key Features:</strong> {project.features.join(', ')}</p>
                            <p><strong>Tech Stack:</strong> {project.stack.join(', ')}</p>
                            <p><strong>Learnings:</strong> {project.learnings}</p>
                        </div>
                    </div>
                    
                    {challenge && (
                        <div>
                            <h2 className="text-2xl font-bold mb-4">Project Timeline & Submissions</h2>
                            {/* FIX: Changed sprintPlan to sprint_plan */}
                            <div className="relative border-l-2 border-purple-300 dark:border-purple-700/50 pl-8 space-y-8">
                                {challenge.sprint_plan.map(dayPlan => {
                                    // FIX: Changed dailySubmissions to daily_submissions
                                    const submission = project.daily_submissions?.[dayPlan.day];
                                    return (
                                        <div key={dayPlan.day} className="relative">
                                            <div className="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-purple-500 ring-4 ring-slate-50 dark:ring-[#101828] flex items-center justify-center text-white font-bold text-xs">{dayPlan.day}</div>
                                            <div className="p-4 rounded-xl bg-white/40 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                                                <h3 className="font-bold">{dayPlan.title}</h3>
                                                <p className="text-xs text-slate-500 mb-2">{dayPlan.objective}</p>
                                                <p className="text-sm font-semibold p-2 bg-slate-100 dark:bg-slate-900/50 rounded-md">Task: {dayPlan.actionableTask}</p>
                                                
                                                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                                                    <h4 className="text-xs font-bold mb-2">OUTPUT & RESOURCES</h4>
                                                    <div className="flex flex-wrap gap-3">
                                                        {submission?.githubUrl && <LinkButton href={submission.githubUrl} icon={<GitHubIcon className="w-4 h-4" />} label="GitHub" />}
                                                        {submission?.figmaUrl && <LinkButton href={submission.figmaUrl} icon={<FigmaIcon className="w-4 h-4" />} label="Figma" />}
                                                        {submission?.liveDemoUrl && <LinkButton href={submission.liveDemoUrl} icon={<>🚀</>} label="Live Demo" />}
                                                        {dayPlan.resources.map(res => <LinkButton key={res.url} href={res.url} icon={res.type === 'Video' ? '🎥' : '📄'} label={res.title} />)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 text-center">
                        {/* FIX: Changed profilePictureUrl to profile_picture_url and fullName to full_name */}
                        <img src={author.profile_picture_url} alt={author.full_name} className="w-20 h-20 rounded-full mx-auto border-4 border-white dark:border-slate-700" />
                        <h3 className="font-bold mt-3">{author.full_name}</h3>
                        <p className="text-sm text-slate-500">{author.institution}</p>
                        <button onClick={() => onNavigate('publicProfile', author.id)} className="mt-3 w-full py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300">View Profile</button>
                    </div>
                     <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <button 
                            onClick={handleUpvote}
                            className={`w-full text-center px-4 py-3 rounded-lg text-lg font-bold transition-colors ${isVoted ? 'bg-purple-600 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300'}`}
                        >
                            👍 Upvote ({project.upvotes})
                        </button>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default ArenaProjectPage;