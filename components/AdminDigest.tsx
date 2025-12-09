import React, { useMemo, useState } from 'react';
import { Post, Masterclass, ArenaProject } from '../types';
import { SparklesIcon, UsersIcon, MegaphoneIcon } from './Icons';

interface AdminDigestProps {
    posts: Post[];
    masterclasses: Masterclass[];
    arenaProjects: ArenaProject[];
}

const AdminDigest: React.FC<AdminDigestProps> = ({ posts, masterclasses, arenaProjects }) => {
    const [isLoading, setIsLoading] = useState(false);
    
    const digestData = useMemo(() => {
        const pendingPostsCount = posts.filter(p => p.status === 'pending').length;
        const newApplicantsCount = masterclasses.reduce((sum, mc) => sum + (mc.applicants?.filter(a => a.status === 'Pending').length || 0), 0);
        const trendingProject = [...arenaProjects].sort((a, b) => b.upvotes - a.upvotes)[0];

        let summary = "✅ All clear! Looks like you're all caught up.";
        const items = [];
        if (pendingPostsCount > 0) items.push(`${pendingPostsCount} posts pending moderation`);
        if (newApplicantsCount > 0) items.push(`${newApplicantsCount} new masterclass applicants`);
        if (trendingProject) items.push(`'${trendingProject.title}' is the top project with ${trendingProject.upvotes} upvotes`);

        if (items.length > 0) {
            summary = "Here's your digest: " + items.join(' • ');
        }
        
        return { summary, pendingPostsCount, newApplicantsCount };
    }, [posts, masterclasses, arenaProjects]);

    const handleRefresh = () => {
        setIsLoading(true);
        // Simulate AI regeneration
        setTimeout(() => setIsLoading(false), 700);
    };

    return (
        <div className="p-5 rounded-xl bg-slate-900 border border-purple-500/30 shadow-lg shadow-purple-500/10">
            <div className="flex justify-between items-center mb-3">
                 <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                    <SparklesIcon className="w-5 h-5 text-purple-400" />
                    AI Admin Digest
                </h3>
                <button onClick={handleRefresh} disabled={isLoading} className="text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-50">
                    {isLoading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>
            {isLoading ? (
                <p className="text-sm text-slate-400 animate-pulse">Generating your daily digest...</p>
            ) : (
                <p className="text-sm text-slate-300">{digestData.summary}</p>
            )}
            <div className="flex flex-wrap gap-4 mt-4">
                {digestData.pendingPostsCount > 0 && <div className="flex items-center gap-2 text-xs"><MegaphoneIcon className="w-4 h-4 text-amber-400"/> {digestData.pendingPostsCount} Pending Posts</div>}
                {digestData.newApplicantsCount > 0 && <div className="flex items-center gap-2 text-xs"><UsersIcon className="w-4 h-4 text-blue-400"/> {digestData.newApplicantsCount} New Applicants</div>}
            </div>
        </div>
    );
};

export default AdminDigest;
