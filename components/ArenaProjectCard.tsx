import React from 'react';
import { ArenaProject, User, View } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ArenaProjectCardProps {
    project: ArenaProject;
    author: User;
    onNavigate: (view: View, contextId?: string) => void;
    onUpvote: (projectId: string) => void;
}

const ArenaProjectCard: React.FC<ArenaProjectCardProps> = ({ project, author, onNavigate, onUpvote }) => {
    const { currentUser } = useAuth();
    const isVoted = currentUser?.upvoted_projects?.includes(project.id) || false;

    const handleUpvote = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!currentUser) return;
        
        // The parent component (`App.tsx`) handles all state updates.
        // This component's only job is to signal the intent to upvote.
        onUpvote(project.id);
    };

    return (
        <div 
            onClick={() => onNavigate('arenaProject', project.id)}
            className="group flex flex-col rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white cursor-pointer overflow-hidden"
        >
            <div className="h-40 overflow-hidden relative">
                <img src={project.cover_image_url} alt={project.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{project.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{project.one_liner}</p>
                <div className="flex justify-between items-center mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
                    <div className="flex items-center gap-2">
                        <img src={author.profile_picture_url} alt={author.full_name} className="w-6 h-6 rounded-full" />
                        <span className="text-xs font-semibold">{author.full_name}</span>
                    </div>
                    <button 
                        onClick={handleUpvote}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors ${isVoted ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                    >
                        👍 <span className="pt-px">{project.upvotes}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArenaProjectCard;