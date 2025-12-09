

import React from 'react';
import { User, View } from '../types';

interface MiniProfileModalProps {
    user: User;
    onClose: () => void;
    onStartChat: (user: User) => void;
    onNavigate: (view: View, contextId?: string) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);


const MiniProfileModal: React.FC<MiniProfileModalProps> = ({ user, onClose, onStartChat, onNavigate }) => {
    
    const handleViewProfile = () => {
        onNavigate('profile', user.id);
        onClose();
    };

    const handleStartChat = () => {
        onStartChat(user);
        onClose();
    }
    
    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-sm bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700 p-6 text-center flex flex-col items-center"
                onClick={e => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <CloseIcon className="h-5 w-5" />
                </button>
                <img src={user.profile_picture_url} alt={user.full_name} className="w-24 h-24 rounded-full mb-4 border-4 border-white dark:border-slate-700" />
                <h3 className="text-2xl font-bold">{user.full_name}</h3>
                <p className="text-slate-500 dark:text-slate-400">{user.degree} @ {user.institution}</p>
                <p className="text-sm mt-3 text-slate-600 dark:text-slate-300">{user.bio}</p>
                
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 w-full">
                    <h4 className="font-semibold text-sm mb-2">Top Skills</h4>
                    <div className="flex flex-wrap justify-center gap-2">
                        {user.skills.split(',').slice(0, 3).map(skill => (
                            <span key={skill} className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                {skill.trim()}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="mt-6 w-full flex flex-col sm:flex-row gap-3">
                    <button onClick={handleViewProfile} className="flex-1 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600">
                        View Full Profile
                    </button>
                    <button onClick={handleStartChat} className="flex-1 px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">
                        Message
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MiniProfileModal;