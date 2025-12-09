import React from 'react';
import { ArenaChallenge, View } from '../types';

interface ChallengeCardProps {
    challenge: ArenaChallenge;
    onNavigate: (view: View, contextId?: string) => void;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, onNavigate }) => {
    return (
        <div className="flex flex-col p-5 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{challenge.title}</h3>
            <div className="flex flex-wrap gap-2 text-xs font-semibold my-2">
                <span className="tag bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">{challenge.duration}</span>
                <span className="tag bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">{challenge.mode}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex-grow mb-3">{challenge.brief}</p>
            {/* FIX: Changed prizePool to prize_pool */}
            <div className="text-sm font-bold text-green-600 dark:text-green-400 mb-3">🏆 {challenge.prize_pool}</div>
            <div className="mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                <button 
                    onClick={() => onNavigate('arenaChallenge', challenge.id)}
                    className="w-full text-center px-3 py-2 rounded-lg text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                >
                    View Challenge Brief
                </button>
            </div>
             <style>{`.tag { padding: 4px 8px; border-radius: 9999px; }`}</style>
        </div>
    );
};

export default ChallengeCard;