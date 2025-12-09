import React from 'react';
import { View } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface HomepageNavSliderProps {
    onNavigate: (view: View, profileId?: string) => void;
}

const HomepageNavSlider: React.FC<HomepageNavSliderProps> = ({ onNavigate }) => {
    const { currentUser } = useAuth();

    const navItems = [
        { label: 'Dashboard', icon: '🧭', view: 'home' as View },
        { label: 'Challenges', icon: '🏁', view: 'sprint' as View },
        { label: 'Learn', icon: '📚', view: 'learn' as View },
        { label: 'Portfolio', icon: '💼', view: 'profile' as View, profileId: currentUser?.id },
        { label: 'My Projects', icon: '🧠', view: 'profile' as View, profileId: currentUser?.id }, // Links to portfolio tab
        { label: 'Settings', icon: '⚙️', view: 'profile' as View, profileId: currentUser?.id }, // Links to profile settings
    ];

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
            <div className="flex gap-3 p-2 rounded-2xl bg-slate-200/50 dark:bg-slate-900/50 backdrop-blur-lg border border-slate-300/50 dark:border-slate-700/50 overflow-x-auto"
                 style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {navItems.map(item => (
                    <button
                        key={item.label}
                        onClick={() => onNavigate(item.view, item.profileId)}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 rounded-lg bg-white/40 dark:bg-slate-800/60 hover:bg-white/80 dark:hover:bg-slate-700/80 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
                    >
                        <span>{item.icon}</span>
                        <span className="hidden sm:inline">{item.label}</span>
                    </button>
                ))}
            </div>
            <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
        </div>
    );
};

export default HomepageNavSlider;
