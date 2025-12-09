import React from 'react';
import { Prize } from '../types';

interface WeeklyPrizesProps {
    prizes: Prize[];
}

const WeeklyPrizes: React.FC<WeeklyPrizesProps> = ({ prizes }) => {
    
    const getPrizeCardStyles = (rank: string) => {
        // Rank 1: Gold
        if (rank.includes('1')) {
            return {
                gradient: 'bg-gradient-to-br from-yellow-400/30 via-amber-400/10 to-yellow-400/30',
                border: 'border-amber-300/40',
                shadow: 'shadow-lg shadow-amber-500/10 dark:shadow-amber-400/20 hover:shadow-xl hover:shadow-amber-300/30',
                textColor: 'text-amber-800 dark:text-amber-100',
                tagBg: 'bg-black/10 dark:bg-black/20',
            };
        }
        // Rank 2: Silver
        if (rank.includes('2')) {
            return {
                gradient: 'bg-gradient-to-br from-slate-300/30 via-gray-400/10 to-slate-300/30',
                border: 'border-slate-300/40',
                shadow: 'shadow-lg shadow-slate-500/10 dark:shadow-slate-400/20 hover:shadow-xl hover:shadow-slate-300/30',
                textColor: 'text-slate-800 dark:text-slate-100',
                tagBg: 'bg-black/10 dark:bg-black/20',
            };
        }
        // Rank 3: Bronze
        if (rank.includes('3')) {
            return {
                gradient: 'bg-gradient-to-br from-orange-400/30 via-yellow-600/20 to-orange-400/30',
                border: 'border-orange-400/40',
                shadow: 'shadow-lg shadow-orange-500/10 dark:shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-400/30',
                textColor: 'text-orange-900 dark:text-orange-100',
                tagBg: 'bg-black/10 dark:bg-black/20',
            };
        }
        // Default for other ranks (4th+)
        return {
            gradient: 'bg-white/20 dark:bg-slate-900/40',
            border: 'border-slate-300/30 dark:border-slate-700/50',
            shadow: 'shadow-lg shadow-slate-400/10 dark:shadow-slate-900/20 hover:shadow-xl hover:shadow-slate-400/20',
            textColor: 'text-slate-800 dark:text-slate-100',
            tagBg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        };
    };

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🏆 This Week's Prizes for Top Performers</h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">It's not just about the prize. It's about recognition, access, and career-defining opportunities.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
                {prizes.map(prize => {
                    const styles = getPrizeCardStyles(prize.rank);
                    const isSpecialRank = prize.rank.includes('#1') || prize.rank.includes('#2') || prize.rank.includes('#3');

                    return (
                        <div key={prize.id} className={`w-full max-w-[280px] flex flex-col p-5 rounded-2xl ${styles.shadow} backdrop-blur-lg ${styles.gradient} border ${styles.border} text-center transition-all duration-300 hover:-translate-y-1`}>
                            <div className="text-5xl mb-3">{prize.icon}</div>
                            <p className={`font-bold text-sm ${isSpecialRank ? 'text-slate-800/80 dark:text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>{prize.rank}</p>
                            <h4 className={`text-lg font-bold ${styles.textColor} mt-1`}>{prize.title}</h4>
                            <p className={`text-xs mt-1 flex-grow ${isSpecialRank ? 'text-slate-800/70 dark:text-white/70' : 'text-slate-600 dark:text-slate-300'}`}>{prize.subtitle}</p>
                            <div className="mt-3">
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isSpecialRank ? styles.tagBg : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'}`}>
                                    {prize.tag}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default WeeklyPrizes;
