import React, { useState } from 'react';
import { View, ArenaProject, Prize } from '../types';
import WeeklyPrizes from './WeeklyPrizes';
import { useData } from '../contexts/DataProvider';

interface LeaderboardPageProps {
    onNavigate: (view: View, profileId?: string) => void;
    arenaProjects: ArenaProject[];
    weeklyPrizes: Prize[];
}

type LeaderboardTab = 'Students' | 'Campuses';

const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ onNavigate, arenaProjects, weeklyPrizes }) => {
    const { users } = useData();
    const [activeTab, setActiveTab] = useState<LeaderboardTab>('Students');

    const topStudents = users
        .filter(u => !u.is_admin)
        .map(user => {
            const totalUpvotes = arenaProjects
                .filter(p => p.author_id === user.id)
                .reduce((sum, p) => sum + p.upvotes, 0);
            return { ...user, totalUpvotes };
        })
        .filter(u => u.role === 'Student Founder')
        .sort((a, b) => b.totalUpvotes - a.totalUpvotes);


    const weeklyWinners = topStudents.slice(0, 3); // Mock winners are the top 3 overall

    const topCampuses = [
        { name: 'IIT Bombay', score: 4500 },
        { name: 'K J Somaiya College', score: 3800 },
        { name: 'IIT Delhi', score: 3200 },
        { name: 'Srishti Institute', score: 2800 },
    ].sort((a, b) => b.score - a.score);


    const getRankColor = (rank: number) => {
        if (rank === 1) return 'bg-yellow-400 text-yellow-900';
        if (rank === 2) return 'bg-slate-300 text-slate-800';
        if (rank === 3) return 'bg-amber-400 text-amber-900';
        return 'bg-slate-200 dark:bg-slate-700';
    }

    return (
        <div className="animate-fade-in space-y-12">
            <div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🏆 Campus Leaderboard</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">See who's leading the charge in student innovation.</p>
                </div>
                
                {/* Weekly Winners Section */}
                <div className="mb-8 p-6 rounded-2xl shadow-xl bg-gradient-to-br from-purple-500/20 to-sky-500/20">
                    <h3 className="text-2xl font-bold text-center mb-4">Top of the Week</h3>
                    <div className="flex flex-col md:flex-row justify-center items-center gap-6">
                        {weeklyWinners.map((winner, index) => (
                            <div key={winner.id} className="text-center">
                                <img src={winner.profile_picture_url} alt={winner.full_name} className="w-24 h-24 rounded-full mx-auto border-4 border-white dark:border-slate-600 shadow-lg"/>
                                <p className="font-bold mt-2">{winner.full_name}</p>
                                <p className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${getRankColor(index + 1)}`}>
                                    {index === 0 ? '🥇 1st Place' : index === 1 ? '🥈 2nd Place' : '🥉 3rd Place'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-center border-b border-slate-300 dark:border-slate-700 mb-6">
                    <button onClick={() => setActiveTab('Students')} className={`tab-button ${activeTab === 'Students' ? 'active' : ''}`}>Top Students</button>
                    <button onClick={() => setActiveTab('Campuses')} className={`tab-button ${activeTab === 'Campuses' ? 'active' : ''}`}>Top Campuses</button>
                </div>
                <style>{`.tab-button { padding: 8px 16px; font-weight: 600; border-bottom: 2px solid transparent; } .tab-button.active { border-color: #a855f7; color: #a855f7; }`}</style>
                
                <div className="p-6 rounded-2xl shadow-xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                    {activeTab === 'Students' && (
                        <div className="space-y-3">
                            {topStudents.map((user, index) => (
                                <div key={user.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200/70 dark:hover:bg-slate-800">
                                    <span className={`w-8 h-8 flex items-center justify-center font-bold rounded-full ${getRankColor(index + 1)}`}>{index + 1}</span>
                                    <img src={user.profile_picture_url} alt={user.full_name} className="w-12 h-12 rounded-full" />
                                    <div className="flex-1">
                                        <p className="font-bold">{user.full_name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.institution}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-extrabold text-lg text-purple-600 dark:text-purple-400">{user.totalUpvotes} upvotes</p>
                                        <p className="text-xs text-slate-500">Total Upvotes</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'Campuses' && (
                        <div className="space-y-3">
                            {topCampuses.map((campus, index) => (
                                <div key={campus.name} className="flex items-center gap-4 p-3 rounded-lg bg-slate-100 dark:bg-slate-800/50">
                                    <span className={`w-8 h-8 flex items-center justify-center font-bold rounded-full ${getRankColor(index + 1)}`}>{index + 1}</span>
                                    <div className="flex-1">
                                        <p className="font-bold">{campus.name}</p>
                                    </div>
                                    <p className="font-extrabold text-lg text-purple-600 dark:text-purple-400">{campus.score.toLocaleString()} pts</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            
            <WeeklyPrizes prizes={weeklyPrizes} />
        </div>
    );
};

export default LeaderboardPage;