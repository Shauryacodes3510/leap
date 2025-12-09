
import React, { useState } from 'react';
import { Requirement, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';
import { TrashIcon } from './Icons';

interface RequirementListItemProps {
  requirement: Requirement;
  onExpressInterest?: (requirementId: string) => void;
  showInterestButton?: boolean;
  onStartChat?: (user: User) => void;
  onDeleteRequirement?: (requirementId: string) => Promise<void>;
}

const RequirementListItem: React.FC<RequirementListItemProps> = ({ requirement, onExpressInterest, showInterestButton, onStartChat, onDeleteRequirement }) => {
    const { users } = useData();
    const { currentUser } = useAuth();
    const author = users.find(u => u.id === requirement.author_id);
    const isAuthor = currentUser?.id === requirement.author_id;
    const [isDeleting, setIsDeleting] = useState(false);

    const handleMessageClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onStartChat && author) {
            onStartChat(author);
        }
    };

    const handleDeleteClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onDeleteRequirement && window.confirm('Are you sure you want to delete this requirement?')) {
            setIsDeleting(true);
            try {
                await onDeleteRequirement(requirement.id);
                // The parent state will update and re-render.
            } catch (error) {
                console.error("Failed to delete requirement:", error);
                alert("Could not delete the requirement. Please try again.");
                setIsDeleting(false);
            }
        }
    }
    
    const daysLeft = requirement.expires_at 
        ? Math.ceil((new Date(requirement.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : null;

    return (
        <div className="p-5 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-transform duration-300 hover:-translate-y-1 flex flex-col h-full">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 line-clamp-1">{requirement.title}</h3>
                    {author && (
                         <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <img src={author.profile_picture_url} alt={author.full_name} className="w-5 h-5 rounded-full" />
                            <span>{author.full_name}</span>
                        </div>
                    )}
                </div>
                 <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">{requirement.interested_user_ids.length} interested</span>
                    {daysLeft !== null && daysLeft > 0 && (
                        <span className="text-xs text-slate-500 mt-1">Expires in {daysLeft} days</span>
                    )}
                 </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 my-3 flex-grow line-clamp-3">{requirement.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
                {requirement.tags.map(tag => (
                    <span key={tag} className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                        {tag}
                    </span>
                ))}
            </div>
            {(showInterestButton || isAuthor) && author && (
                <div className="mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50 flex gap-2">
                    {!isAuthor && onStartChat && (
                        <button
                            onClick={handleMessageClick}
                            className="w-full text-center bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 px-3 py-2 rounded-lg hover:bg-sky-200 dark:hover:bg-sky-500/30 text-sm font-semibold transition-colors"
                        >
                            💬 Message
                        </button>
                    )}
                    {isAuthor && onDeleteRequirement && (
                        <button
                            onClick={handleDeleteClick}
                            disabled={isDeleting}
                            className="w-full flex items-center justify-center gap-2 text-center bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 px-3 py-2 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                            <TrashIcon className="w-4 h-4" />
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default RequirementListItem;
