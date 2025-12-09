import React, { useState, useEffect, useCallback } from 'react';
import { View, ArenaChallenge, ArenaProject, SprintSubmission, SprintEvaluation, SprintChallengeApiResponse, SprintEvaluationApiResponse, Clarification, MvpProject, Requirement } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { generateSprintChallenge, evaluateSprintSubmission } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import ArenaProjectCard from './ArenaProjectCard';
import { useData } from '../contexts/DataProvider';

interface StartupSprintProps {
    onNavigate: (view: View, contextId?: string) => void;
    arenaProjects: ArenaProject[];
    onUpvoteProject: (projectId: string) => void;
    arenaChallenges: ArenaChallenge[];
}

const FeaturedChallengeCard: React.FC<{ challenge: ArenaChallenge; onNavigate: (view: View, contextId?: string) => void }> = ({ challenge, onNavigate }) => {
    const getDaysLeft = (duration: string) => {
        if (duration.includes('3 Day')) return '3 Days Left';
        if (duration.includes('7 Day')) return '7 Days Left';
        if (duration.includes('Monthly')) return '25 Days Left';
        return 'Ongoing';
    }

    return (
        <div className="relative flex flex-col p-5 rounded-2xl shadow-lg shadow-cyan-400/20 dark:shadow-lg dark:shadow-purple-500/20 bg-white border border-slate-200 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full">
             <div className="absolute top-3 right-3 text-xs font-bold bg-rose-500 text-white px-2 py-1 rounded-full z-10">
                🔥 Featured
            </div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 pr-20">{challenge.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex-grow my-2">{challenge.brief}</p>
            <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                <span className="text-sm font-semibold">{getDaysLeft(challenge.duration)}</span>
                <button 
                    onClick={() => onNavigate('arenaChallenge', challenge.id)}
                    className="px-4 py-1.5 text-sm font-semibold rounded-full bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                >
                    Join Now
                </button>
            </div>
        </div>
    );
};


const StartupSprint: React.FC<StartupSprintProps> = ({ onNavigate, arenaProjects, onUpvoteProject, arenaChallenges }) => {
    const { users } = useData();
    const featuredChallenges = arenaChallenges.slice(0, 3);
    const sortedProjects = [...arenaProjects].sort((a, b) => b.upvotes - a.upvotes);

    return (
        <div className="animate-fade-in space-y-16">
            <div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🔥 Weekly Featured Challenges</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400 max-w-3xl mx-auto">
                        Join a sprint, build an MVP with AI tools, and win rewards. New challenges every week!
                    </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featuredChallenges.map(challenge => (
                        <FeaturedChallengeCard key={challenge.id} challenge={challenge} onNavigate={onNavigate} />
                    ))}
                </div>
                 <div className="text-center mt-6 text-sm">
                    <button onClick={() => onNavigate('arena')} className="font-semibold hover:underline text-purple-600 dark:text-purple-400">
                        Browse All Challenges →
                    </button>
                </div>
            </div>

            <div>
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-2xl font-bold">🚀 Launchboard: Community MVPs</h3>
                    <button onClick={() => onNavigate('portfolios')} className="text-sm font-semibold text-purple-600 hover:underline">See All →</button>
                </div>
                <div className="relative -mx-4">
                     <div className="flex gap-4 pb-6 px-4 overflow-x-auto scroll-smooth snap-x snap-mandatory" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {sortedProjects.length > 0 ? (
                            sortedProjects.map(project => {
                                const author = users.find(u => u.id === project.author_id);
                                if (!author) return null;
                                return (
                                     <div key={project.id} className="flex-shrink-0 w-72 snap-start">
                                        <ArenaProjectCard project={project} author={author} onNavigate={onNavigate} onUpvote={onUpvoteProject} />
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-slate-500 p-4">No community projects have been published yet.</p>
                        )}
                    </div>
                    <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
                </div>
            </div>
        </div>
    );
};

export default StartupSprint;