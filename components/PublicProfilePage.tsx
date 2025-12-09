import React from 'react';
import { View, ArenaProject } from '../types';
import { useData } from '../contexts/DataProvider';
import ArenaProjectCard from './ArenaProjectCard';

interface PublicProfilePageProps {
    userId: string;
    onNavigate: (view: View, contextId?: string) => void;
    onUpvoteProject: (projectId: string) => void;
    arenaProjects: ArenaProject[];
}

const PublicProfilePage: React.FC<PublicProfilePageProps> = ({ userId, onNavigate, onUpvoteProject, arenaProjects }) => {
    const { users } = useData();
    const user = users.find(u => u.id === userId);

    if (!user) {
        return <div className="text-center p-10">User not found.</div>;
    }

    const projects = arenaProjects.filter(p => p.author_id === user.id);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 flex flex-col sm:flex-row items-center gap-6">
                <img src={user.profile_picture_url} alt={user.full_name} className="w-24 h-24 rounded-full border-4 border-white/50 dark:border-slate-700"/>
                <div className="flex-1 text-center sm:text-left">
                    <h1 className="text-3xl font-bold">{user.full_name}</h1>
                    <p className="text-slate-500">@{user.username}</p>
                    <p className="mt-2 text-sm">{user.bio}</p>
                </div>
                <button className="px-5 py-2 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Follow</button>
            </div>
            
            {/* Badges */}
            <div>
                 <h2 className="text-2xl font-bold mb-4">Badges & Achievements</h2>
                 <div className="flex flex-wrap gap-4">
                    {(user.badges && user.badges.length > 0) ? user.badges.map(badge => (
                        <div key={badge.id} title={badge.description} className="flex items-center gap-2 p-2 rounded-lg bg-slate-200 dark:bg-slate-800">
                            <span className="text-2xl">{badge.icon}</span>
                            <span className="font-semibold text-sm">{badge.name}</span>
                        </div>
                    )) : <p className="text-sm text-slate-500">No badges earned yet.</p>}
                </div>
            </div>

            {/* Projects Timeline */}
            <div>
                <h2 className="text-2xl font-bold mb-4">Startups Built</h2>
                {projects.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                        {projects.map(project => (
                             <ArenaProjectCard key={project.id} project={project} author={user} onNavigate={onNavigate} onUpvote={onUpvoteProject} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-slate-500 rounded-lg bg-white/40 dark:bg-slate-800/50">
                        <p>{user.full_name} hasn't published any projects yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PublicProfilePage;