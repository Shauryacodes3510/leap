import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const XpDisplay: React.FC = () => {
    const { currentUser } = useAuth();
    const xp = currentUser?.xp || 0;

    const getLevel = (xp: number) => {
        return Math.floor(Math.sqrt(xp / 100)) + 1;
    };

    const getLevelProgress = (xp: number) => {
        const level = getLevel(xp);
        const xpForCurrentLevel = 100 * Math.pow(level - 1, 2);
        const xpForNextLevel = 100 * Math.pow(level, 2);
        const xpInLevel = xp - xpForCurrentLevel;
        const xpToNextLevel = xpForNextLevel - xpForCurrentLevel;
        return {
            level,
            xpInLevel,
            xpToNextLevel,
            percentage: (xpInLevel / xpToNextLevel) * 100,
        };
    };
    
    const { level, xpInLevel, xpToNextLevel, percentage } = getLevelProgress(xp);

    return (
        <div className="flex items-center gap-2" title={`${xpInLevel}/${xpToNextLevel} XP to next level`}>
            <div className="font-bold text-sm bg-slate-200 dark:bg-slate-700 rounded-full px-2 py-0.5 text-slate-800 dark:text-slate-200">
                Lv. {level}
            </div>
            <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                 <div 
                    className="relative bg-gradient-to-r from-yellow-300 to-amber-500 h-2.5 rounded-full transition-all duration-500 ease-out overflow-hidden xp-bar-shimmer"
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
};

export default XpDisplay;