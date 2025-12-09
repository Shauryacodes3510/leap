import React from 'react';
import { View, ArenaChallenge } from '../types';
import { useAuth } from '../contexts/AuthContext';
import ChallengeCard from './ChallengeCard';
import { useData } from '../contexts/DataProvider';

interface ArenaPageProps {
    onNavigate: (view: View, contextId?: string) => void;
    arenaChallenges: ArenaChallenge[];
}

const ArenaPage: React.FC<ArenaPageProps> = ({ onNavigate, arenaChallenges }) => {
    // FIX: Get users from useData context
    const { currentUser } = useAuth();
    const { users } = useData();
    const allChallenges = arenaChallenges;
    const topStudents = users.filter(u => u.xp).sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 5);
    const studentSpotlight = users.find(u => u.id === 'user-1'); // Mock spotlight

    return (
        <div className="space-y-12 animate-fade-in">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">🏆 Welcome to the Startup Arena</h1>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                    This is where ideas become reality. Join a challenge, build an MVP, and showcase your project to the world.
                </p>
                <button 
                    onClick={() => onNavigate('arenaCreate')}
                    className="mt-6 px-8 py-3 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-500/30"
                >
                    🚀 Launch a Solo Project
                </button>
            </div>

            {/* All Challenges */}
            <div>
                <h2 className="text-2xl font-bold mb-4">🔥 All Available Challenges</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {allChallenges.map(challenge => (
                        <ChallengeCard key={challenge.id} challenge={challenge} onNavigate={onNavigate} />
                    ))}
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Leaderboard Snapshot */}
                <div className="lg:col-span-2 p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                    <h2 className="text-2xl font-bold mb-4"> Leaderboard Snapshot</h2>
                    <div className="space-y-3">
                         {topStudents.map((user, index) => (
                            <div key={user.id} className="flex items-center gap-4 p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50">
                                <span className="font-bold w-6 text-center">{index + 1}</span>
                                <img src={user.profile_picture_url} alt={user.full_name} className="w-10 h-10 rounded-full" />
                                <div className="flex-1">
                                    <p className="font-semibold">{user.full_name}</p>
                                    <p className="text-xs text-slate-500">{user.institution}</p>
                                </div>
                                <p className="font-bold text-purple-500">{user.xp} XP</p>
                            </div>
                        ))}
                    </div>
                     <button onClick={() => onNavigate('leaderboard')} className="mt-4 text-sm font-semibold text-purple-600 hover:underline">View Full Leaderboard →</button>
                </div>

                {/* Student Spotlight */}
                {studentSpotlight && (
                    <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 text-center">
                        <h2 className="text-2xl font-bold mb-4">🌟 Student Spotlight</h2>
                        <img src={studentSpotlight.profile_picture_url} alt={studentSpotlight.full_name} className="w-24 h-24 rounded-full mx-auto border-4 border-white dark:border-slate-600" />
                        <h3 className="font-bold mt-3">{studentSpotlight.full_name}</h3>
                        <p className="text-sm text-slate-500">{studentSpotlight.institution}</p>
                        <p className="text-xs italic my-2">"Top-rated portfolio of the week for 'StudyBuddy AI'"</p>
                        <button onClick={() => onNavigate('publicProfile', studentSpotlight.id)} className="w-full mt-2 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300">View Portfolio</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ArenaPage;