
import React, { useMemo, useEffect, useState } from 'react';
import { Masterclass, View, User } from '../types';
import { BackIcon } from './Icons';
import { useData } from '../contexts/DataProvider';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

interface MasterclassDetailPageProps {
    masterclassId: string;
    onNavigate: (view: View, contextId?: string) => void;
    // These props are less critical now as we fetch details, but keeping signature compatible
    masterclasses: Masterclass[];
    users: User[];
}

const MasterclassDetailPage: React.FC<MasterclassDetailPageProps> = ({ masterclassId, onNavigate }) => {
    const { fetchMasterclassDetails } = useData();
    const { currentUser } = useAuth();
    const [masterclass, setMasterclass] = useState<Masterclass | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadDetails = async () => {
            setIsLoading(true);
            const data = await fetchMasterclassDetails(masterclassId);
            setMasterclass(data);
            setIsLoading(false);
        };
        loadDetails();
    }, [masterclassId, fetchMasterclassDetails]);

    const approvedApplicants = useMemo(() => {
        if (!masterclass?.applicants) return [];
        return masterclass.applicants
            .filter(app => app.status === 'Approved')
            // Safely handle if profile is array or object due to Supabase query quirks
            .map(app => Array.isArray(app.profile) ? app.profile[0] : app.profile)
            .filter((u): u is User => !!u);
    }, [masterclass]);

    if (isLoading) {
        return <LoadingSpinner message="Loading masterclass details..." />;
    }

    if (!masterclass) {
        return (
            <div className="text-center p-8">
                <h2 className="text-2xl font-bold text-red-500">Masterclass Not Found</h2>
                <p className="mt-2 text-slate-500">This masterclass could not be loaded. It might have been removed.</p>
                <button onClick={() => onNavigate('home')} className="mt-6 px-6 py-2 bg-purple-600 text-white rounded-lg">
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const handleJoin = () => {
        if (!masterclass.join_url) return;

        // More robust, case-insensitive check for any YouTube URL format.
        const isYoutubeLink = masterclass.link_type === 'youtube' || /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/i.test(masterclass.join_url);

        if (isYoutubeLink) {
            onNavigate('masterclassLive', masterclass.id);
        } else {
            // For other links (Google Meet, Zoom), open externally.
            window.open(masterclass.join_url, '_blank', 'noopener,noreferrer');
        }
    };
    
    const isConcluded = new Date(masterclass.date_time) < new Date();
    const buttonText = isConcluded ? 'Watch Recording' : 'Join Session Now';
    const buttonClass = isConcluded 
        ? 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30' 
        : 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/30';
    
    return (
        <div className="animate-fade-in space-y-8">
            <header className="flex items-center gap-4">
                <button onClick={() => onNavigate('home')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold">{masterclass.title}</h1>
                    <p className="text-slate-500">with {masterclass.speaker_name}</p>
                </div>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h2 className="font-bold text-xl mb-3">Session Agenda</h2>
                        {masterclass.agenda && masterclass.agenda.length > 0 ? (
                            <ul className="space-y-3">
                                {masterclass.agenda.map((item, index) => (
                                    <li key={index} className="flex items-start">
                                        <div className="flex-shrink-0 w-5 h-5 bg-purple-500 text-white text-xs font-bold rounded-full flex items-center justify-center mr-3 mt-1">{index + 1}</div>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-slate-500">The agenda for this session will be updated soon.</p>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 text-center">
                        <img src={masterclass.speaker_photo_url} alt={masterclass.speaker_name} className="w-24 h-24 rounded-full mx-auto border-4 border-white dark:border-slate-700" />
                        <h3 className="font-bold mt-3 text-lg">{masterclass.speaker_name}</h3>
                        <p className="text-sm text-slate-500 mt-2">
                             📅 {new Date(masterclass.date_time).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}
                        </p>
                         <p className="text-sm text-slate-500 mt-1">
                            ⏳ Approx. {masterclass.duration_minutes || 60} minutes
                        </p>
                        {masterclass.join_url ? (
                            <button onClick={handleJoin} className={`block w-full mt-4 px-4 py-3 text-white font-semibold rounded-lg transition-colors ${buttonClass}`}>
                                {buttonText}
                            </button>
                        ) : (
                             <button disabled className="w-full mt-4 px-4 py-3 bg-slate-400 text-white font-semibold rounded-lg cursor-not-allowed">
                                Join Link Not Available
                            </button>
                        )}
                    </div>
                    <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h3 className="font-bold text-xl mb-3">Fellow Participants ({approvedApplicants.length})</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {approvedApplicants.length > 0 ? approvedApplicants.map(user => (
                                <div key={user.id} className="flex items-center gap-3 hover:bg-white/10 p-2 rounded-lg cursor-pointer" onClick={() => onNavigate('profile', user.id)}>
                                    <img src={user.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${user.full_name}`} alt={user.full_name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="font-semibold text-sm">{user.full_name}</p>
                                        <p className="text-xs text-slate-500">{user.institution}</p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-sm text-slate-500">No participants visible yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MasterclassDetailPage;
