import React from 'react';
import { View, ArenaProject } from '../types';
import { useData } from '../contexts/DataProvider';

interface LeaderboardProps {
    onNavigate: (view: View, profileId?: string) => void;
    arenaProjects: ArenaProject[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ onNavigate, arenaProjects }) => {
    const { users } = useData();
    const topStudents = users
        .map(user => {
            const totalUpvotes = arenaProjects
                // FIX: Changed authorId to author_id
                .filter(p => p.author_id === user.id)
                .reduce((sum, p) => sum + p.upvotes, 0);
            return { ...user, totalUpvotes };
        })
        .filter(u => u.role === 'Student Founder' && u.xp)
        .sort((a, b) => (b.totalUpvotes || 0) - (a.totalUpvotes || 0))
        .slice(0, 3); // Show top 3 for homepage

    const getRankInfo = (rank: number) => {
        if (rank === 0) return { icon: '🥇', color: 'text-yellow-900 dark:text-yellow-300' };
        if (rank === 1) return { icon: '🥈', color: 'text-slate-800 dark:text-slate-300' };
        if (rank === 2) return { icon: '🥉', color: 'text-amber-800 dark:text-amber-300' };
        return { icon: `#${rank + 1}`, color: 'text-slate-500' };
    };

    const getRankCardStyles = (rank: number) => {
        if (rank === 0) return 'bg-gradient-to-br from-yellow-100 to-amber-200 dark:from-yellow-800/50 dark:to-amber-700/50 border-yellow-400 dark:border-yellow-600'; // Gold
        if (rank === 1) return 'bg-gradient-to-br from-slate-100 to-gray-200 dark:from-slate-700/50 dark:to-gray-600/50 border-slate-300 dark:border-slate-500'; // Silver
        if (rank === 2) return 'bg-gradient-to-br from-amber-100 to-orange-200 dark:from-amber-800/50 dark:to-orange-700/50 border-amber-400 dark:border-amber-600'; // Bronze
        return 'bg-white/40 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-700/70'; // Default
    };

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                 <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 dark:from-purple-400 dark:via-pink-400 dark:to-orange-400">
                        🔥 Student Builder Leaderboard
                    </span>
                </h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">See who's leading the pack this week.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topStudents.map((user, index) => {
                    const rankInfo = getRankInfo(index);
                    const rankCardStyles = getRankCardStyles(index);
                    const topProject = arenaProjects.filter(p => p.author_id === user.id).sort((a,b) => b.upvotes - a.upvotes)[0] || user.startup;

                    return (
                        <div key={user.id} className={`p-5 flex flex-col items-center text-center rounded-2xl shadow-lg backdrop-blur-lg border transition-all duration-300 hover:-translate-y-1 ${rankCardStyles}`}>
                            <span className={`text-3xl font-bold ${rankInfo.color}`}>{rankInfo.icon}</span>
                            <img src={user.profile_picture_url} alt={user.full_name} className="w-20 h-20 rounded-full my-3 border-4 border-white/50 dark:border-slate-700/50 shadow-md" />
                            <h4 className="font-bold text-xl text-slate-800 dark:text-slate-100">{user.full_name}</h4>
                            <p className={`font-semibold text-sm ${rankInfo.color}`}>Rank #{index + 1}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">@{user.username}</p>
                            <p className="text-xs my-2 font-semibold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/50 px-2 py-1 rounded-full">{user.totalUpvotes} Upvotes</p>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">{(topProject && 'domain' in topProject ? topProject.domain : (user.interests || 'General').split(',')[0])}</span>
                            <button
                                onClick={() => onNavigate('profile', user.id)}
                                className="w-full mt-4 py-2 text-sm font-semibold rounded-lg bg-white/50 dark:bg-slate-800/70 hover:bg-white/80 dark:hover:bg-slate-700 transition-colors"
                            >
                                View Portfolio
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className="text-center mt-8">
                <button
                    onClick={() => onNavigate('leaderboard')}
                    className="futuristic-button px-6 py-3 font-semibold rounded-lg text-white"
                >
                    View Full Leaderboard
                </button>
            </div>
        </div>
    );
};

export default Leaderboard;