
import React from 'react';
import { User, View } from '../types';
import { useData } from '../contexts/DataProvider';

interface UserCardProps {
    user: User;
    onStartChat: (user: User) => void;
    onNavigate: (view: View, profileId?: string) => void;
}

const UserCard: React.FC<UserCardProps> = ({ user, onStartChat, onNavigate }) => {
    const { isUserOnline } = useData();
    // Prioritize skills, fallback to interests if no skills defined
    const tags = (user.skills && user.skills.trim().length > 0)
        ? (user.skills || '').split(',').map(s => s.trim()).slice(0, 3)
        : (user.interests || '').split(',').map(s => s.trim()).slice(0, 3);
        
    const isOnline = isUserOnline(user.id);

    return (
        <div 
            className="flex flex-col p-5 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white cursor-pointer"
            onClick={() => onNavigate('profile', user.id)}
        >
            <div className="flex items-center gap-4 mb-3">
                <div className="relative">
                    {/* FIX: Changed profilePictureUrl to profile_picture_url and fullName to full_name */}
                    <img src={user.profile_picture_url} alt={user.full_name} className="w-16 h-16 rounded-full border-2 border-white/50 dark:border-slate-700" />
                    {isOnline && (
                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" title="Online"></div>
                    )}
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{user.full_name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{user.role}</p>
                </div>
            </div>
            
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 h-10 overflow-hidden line-clamp-2">{user.bio}</p>
            
            <div className="flex flex-wrap gap-2 mb-4">
                {tags.map(tag => (
                    tag && <span key={tag} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                        {tag}
                    </span>
                ))}
            </div>

            <div className="mt-auto pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                <button 
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent card's onClick from firing
                        onStartChat(user);
                    }} 
                    className="w-full text-center bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 px-3 py-2 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-500/30 text-sm font-semibold transition-colors"
                >
                    💬 Message
                </button>
            </div>
        </div>
    );
};

// FIX: Add default export to make the component importable in other files.
export default UserCard;
