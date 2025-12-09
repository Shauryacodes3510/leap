import React from 'react';
import { Community, View } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface CommunityCardProps {
    community: Community;
    onNavigate: (view: View, contextId?: string) => void;
    onJoinCommunity: (communityId: string) => void;
}

const CommunityCard: React.FC<CommunityCardProps> = ({ community, onNavigate, onJoinCommunity }) => {
    const { currentUser } = useAuth();
    const isMember = currentUser?.joined_communities?.includes(community.id) || false;

    return (
        <div className="flex flex-col rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 overflow-hidden group transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white">
            <div className="h-24 bg-gradient-to-br from-purple-400 to-indigo-500 relative overflow-hidden">
                <img src={community.cover_image_url} alt={community.name} className="w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110" />
            </div>
            <div className="p-4 flex-grow flex flex-col">
                <h3 className="font-bold text-lg group-hover:text-purple-500 transition-colors">{community.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{community.members.length} Members • {community.category}</p>
                <p className="text-sm my-2 flex-grow text-slate-600 dark:text-slate-300">{community.description}</p>
                <div className="mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                    {isMember ? (
                        <button 
                            onClick={() => onNavigate('groupPage', community.id)}
                            className="w-full py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                        >
                            View Group
                        </button>
                    ) : (
                        <button 
                            onClick={() => onJoinCommunity(community.id)}
                            className="w-full py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                        >
                            + Join Group
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CommunityCard;
