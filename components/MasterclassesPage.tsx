import React, { useMemo } from 'react';
import { Masterclass, View } from '../types';
import { BackIcon } from './Icons';

interface MasterclassesPageProps {
    masterclasses: Masterclass[];
    onNavigate: (view: View, contextId?: string) => void;
}

const MasterclassCard: React.FC<{ masterclass: Masterclass; onNavigate: (view: View, contextId?: string) => void; isConcluded?: boolean; }> = ({ masterclass, onNavigate, isConcluded }) => {
    
    const handleAction = () => {
        if (isConcluded) {
            if(masterclass.join_url) {
                // For recordings, we go to the live page to watch
                onNavigate('masterclassLive', masterclass.id);
            }
        } else {
            // For upcoming, we go to the detail page to apply/view info
            onNavigate('masterclassDetail', masterclass.id);
        }
    };

    const actionText = isConcluded ? (masterclass.join_url ? 'Watch Recording' : 'Recording Unavailable') : 'View Details';

    return (
        <div className="group flex flex-col rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 overflow-hidden transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white">
            <div className="relative p-4 flex items-center gap-4 border-b border-slate-200/50 dark:border-slate-700/50">
                <img src={masterclass.speaker_photo_url} alt={masterclass.speaker_name} className="w-16 h-16 rounded-full border-2 border-white/50 dark:border-slate-700 object-cover" />
                <div className="flex-grow">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{masterclass.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">by {masterclass.speaker_name}</p>
                </div>
            </div>
            <div className="p-4 flex-grow flex flex-col">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    📅 {new Date(masterclass.date_time).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <div className="mt-auto pt-4">
                    <button 
                        onClick={handleAction}
                        disabled={isConcluded && !masterclass.join_url}
                        className="w-full text-center px-3 py-2 rounded-lg text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed"
                    >
                        {actionText}
                    </button>
                </div>
            </div>
        </div>
    );
};


const MasterclassesPage: React.FC<MasterclassesPageProps> = ({ masterclasses, onNavigate }) => {
    const { upcomingMasterclasses, concludedMasterclasses } = useMemo(() => {
        const now = new Date();
        const upcoming = masterclasses
            .filter(mc => new Date(mc.date_time) >= now)
            .sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime());
        const concluded = masterclasses
            .filter(mc => new Date(mc.date_time) < now)
            .sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime());
        return { upcomingMasterclasses: upcoming, concludedMasterclasses: concluded };
    }, [masterclasses]);

    return (
        <div className="animate-fade-in space-y-12">
            <header className="flex items-center gap-4">
                 <button onClick={() => onNavigate('learn')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold">Masterclasses</h1>
                    <p className="text-slate-500">Live sessions and recordings from industry experts.</p>
                </div>
            </header>

            {/* Upcoming Masterclasses */}
            <div>
                <h2 className="text-2xl font-bold mb-6">🗓️ Upcoming Masterclasses</h2>
                {upcomingMasterclasses.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {upcomingMasterclasses.map(mc => (
                            <MasterclassCard key={mc.id} masterclass={mc} onNavigate={onNavigate} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 px-6 rounded-xl bg-white/40 dark:bg-slate-800/50">
                        <p className="text-slate-500">No upcoming masterclasses scheduled right now. Check back soon!</p>
                    </div>
                )}
            </div>
            
            {/* Concluded Masterclasses */}
            <div>
                <h2 className="text-2xl font-bold mb-6">🎥 Concluded Masterclasses</h2>
                 {concludedMasterclasses.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {concludedMasterclasses.map(mc => (
                            <MasterclassCard key={mc.id} masterclass={mc} onNavigate={onNavigate} isConcluded={true} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 px-6 rounded-xl bg-white/40 dark:bg-slate-800/50">
                        <p className="text-slate-500">No past masterclass recordings are available yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MasterclassesPage;