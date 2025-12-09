
import React, { useMemo } from 'react';
import { Masterclass, View } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface MasterclassesProps {
    onApply: (masterclass: Masterclass) => void;
    masterclasses: Masterclass[];
    onNavigate: (view: View, contextId?: string) => void;
}

const MasterclassCard: React.FC<{ masterclass: Masterclass; onApply: (masterclass: Masterclass) => void; onNavigate: (view: View, contextId?: string) => void; }> = ({ masterclass, onApply, onNavigate }) => {
    const { currentUser } = useAuth();
    const statusColors = {
        'Open': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'Limited Seats': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Closed': 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400',
    };
    
    const sessionTypeColors = {
        'LIVE': 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
        'RECORDING': 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300'
    };

    const userApplication = currentUser ? masterclass.applicants?.find(app => app.user_id === currentUser.id) : null;
    const isClosed = masterclass.status === 'Closed';
    const isConcluded = new Date(masterclass.date_time) < new Date();

    let buttonContent: { text: string; action: () => void; disabled: boolean; className: string; };

    if (isConcluded) {
        if (masterclass.join_url) {
            buttonContent = {
                text: 'Watch Recording',
                action: () => {
                     const isYoutube = masterclass.link_type === 'youtube' || /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/i.test(masterclass.join_url || '');
                     if (isYoutube) {
                         onNavigate('masterclassLive', masterclass.id);
                     } else {
                         window.open(masterclass.join_url, '_blank', 'noopener,noreferrer');
                     }
                },
                disabled: false,
                className: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/30'
            };
        } else {
            buttonContent = {
                text: 'Recording Unavailable',
                action: () => {},
                disabled: true,
                className: 'bg-slate-500/50 text-slate-300 cursor-not-allowed'
            };
        }
    } else if (userApplication?.status === 'Approved') {
        buttonContent = {
            text: 'Join Now',
            action: () => onNavigate('masterclassDetail', masterclass.id),
            disabled: false,
            className: 'bg-green-500 text-white hover:bg-green-600 group-hover:shadow-[0_0_20px_rgba(34,197,94,0.4)]'
        };
    } else if (userApplication?.status === 'Pending') {
        buttonContent = {
            text: 'Applied (Pending)',
            action: () => {},
            disabled: true,
            className: 'bg-slate-400/50 text-slate-200/80 cursor-not-allowed'
        };
    } else { // Not applied, rejected, or closed
        buttonContent = {
            text: isClosed ? 'Applications Closed' : 'Apply Now',
            action: () => onApply(masterclass),
            disabled: isClosed,
            className: 'bg-white/90 text-slate-900 backdrop-blur-sm hover:bg-white disabled:bg-slate-400/50 disabled:text-slate-200/80 disabled:cursor-not-allowed group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]'
        };
    }

    return (
        <div className="group relative w-72 h-96 flex-shrink-0 snap-start overflow-hidden rounded-2xl shadow-lg transition-all duration-300 hover:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800 z-0">
                <img src={masterclass.speaker_photo_url} alt={masterclass.speaker_name} className="absolute inset-0 w-full h-full object-cover opacity-20 transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
            </div>
            <div className="relative z-10 flex flex-col h-full p-5 text-white">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <img src={masterclass.speaker_photo_url} alt={masterclass.speaker_name} className="w-12 h-12 rounded-full border-2 border-white/50 object-cover" />
                        <h3 className="font-bold text-lg leading-tight">{masterclass.speaker_name}</h3>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                         <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${sessionTypeColors[masterclass.session_type]}`}>{masterclass.session_type}</span>
                         <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${statusColors[masterclass.status]}`}>{masterclass.status}</span>
                    </div>
                </div>

                <div className="mt-auto">
                    <p className="text-2xl font-extrabold leading-tight">{masterclass.title}</p>
                    <p className="text-sm font-medium opacity-80 mt-2">
                        📅 {new Date(masterclass.date_time).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} - {new Date(masterclass.date_time).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                    </p>
                    <button 
                        onClick={buttonContent.action}
                        disabled={buttonContent.disabled}
                        className={`w-full mt-4 py-3 font-semibold rounded-lg transition-all duration-300 ${buttonContent.className}`}
                    >
                        {buttonContent.text}
                    </button>
                </div>
            </div>
        </div>
    );
};

const Masterclasses: React.FC<MasterclassesProps> = ({ onApply, masterclasses, onNavigate }) => {
    const sortedMasterclasses = useMemo(() => {
        const now = new Date();
        return [...masterclasses].sort((a, b) => {
            const dateA = new Date(a.date_time);
            const dateB = new Date(b.date_time);
            
            const isAFuture = dateA >= now;
            const isBFuture = dateB >= now;

            // Prioritize future events
            if (isAFuture && !isBFuture) return -1;
            if (!isAFuture && isBFuture) return 1;

            if (isAFuture) {
                // Both future: Ascending (nearest first)
                return dateA.getTime() - dateB.getTime();
            } else {
                // Both past: Descending (most recent first)
                return dateB.getTime() - dateA.getTime();
            }
        });
    }, [masterclasses]);

    return (
        <div className="my-16 animate-fade-in relative isolate">
             <div className="absolute inset-x-0 top-[-5rem] -z-10 h-[30rem] bg-gradient-to-tr from-purple-300/30 via-blue-300/30 to-teal-300/30 dark:from-purple-900/20 dark:via-blue-800/20 dark:to-teal-700/20 rounded-full blur-3xl opacity-50 transform-gpu"></div>
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🔥 Live Masterclasses by Renowned Industry Experts</h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Learn from India’s top founders, pitch-ready insights delivered live.</p>
            </div>
            <div className="relative -mx-4">
                <div 
                    className="flex gap-6 pb-6 px-4 overflow-x-auto scroll-smooth snap-x snap-mandatory" 
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {sortedMasterclasses.map(mc => <MasterclassCard key={mc.id} masterclass={mc} onApply={onApply} onNavigate={onNavigate} />)}
                </div>
                 <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
            </div>
        </div>
    );
};

export default Masterclasses;
