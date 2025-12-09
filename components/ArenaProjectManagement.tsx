import React, { useState, useMemo } from 'react';
import { ArenaProject, User, View, ArenaChallenge } from '../types';

interface ArenaProjectManagementProps {
    projects: ArenaProject[];
    challenges: ArenaChallenge[];
    users: User[];
    onNavigate: (view: View, contextId?: string) => void;
    onUpdateStatus: (projectId: string, status: string) => Promise<void>;
    onDelete: (projectId: string) => Promise<void>;
}

const ArenaProjectManagement: React.FC<ArenaProjectManagementProps> = ({ projects, challenges, users, onNavigate, onUpdateStatus, onDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const projectsWithDetails = useMemo(() => {
        return projects.map(p => ({
            ...p,
            author: users.find(u => u.id === p.author_id),
            challenge: challenges.find(c => c.id === p.challenge_id),
        })).filter(p => 
            p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.author?.full_name || '').toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }, [projects, challenges, users, searchTerm]);

    const handleStatusChange = async (projectId: string, newStatus: string) => {
        try {
            await onUpdateStatus(projectId, newStatus);
            showToast('Status updated successfully!', 'success');
        } catch (error) {
            console.error('Failed to update status:', error);
            showToast('Failed to update status.', 'error');
        }
    };

    const handleDelete = async (projectId: string) => {
        if (window.confirm('Are you sure you want to delete this project permanently? This action is irreversible.')) {
            try {
                await onDelete(projectId);
                showToast('Project deleted successfully!', 'success');
            } catch (error) {
                console.error('Failed to delete project:', error);
                showToast('Failed to delete project.', 'error');
            }
        }
    };

    return (
        <div className="animate-fade-in">
             {toast && (
                <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white font-semibold shadow-lg z-50 ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {toast.message}
                </div>
            )}
            <input 
                type="text"
                placeholder="Search by project title or author name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 mb-6 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all"
            />
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Project</th>
                            <th className="th">Author</th>
                            <th className="th">Source</th>
                            <th className="th">Upvotes</th>
                            <th className="th">Status</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {projectsWithDetails.map(p => (
                            <tr key={p.id} className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-800 dark:even:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="td font-semibold">{p.title}</td>
                                <td className="td">
                                    <button onClick={() => onNavigate('profile', p.author?.id)} className="hover:underline text-purple-600 dark:text-purple-400">
                                        {p.author?.full_name || 'Unknown User'}
                                    </button>
                                </td>
                                <td className="td text-xs">{p.challenge?.title || 'Solo Project'}</td>
                                <td className="td font-bold text-center">{p.upvotes}</td>
                                <td className="td">
                                    <select value={p.status || 'draft'} onChange={(e) => handleStatusChange(p.id, e.target.value)} className="select-field text-xs">
                                        <option value="published">Published</option>
                                        <option value="draft">Draft</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </td>
                                <td className="td space-x-3 text-xs">
                                    <button onClick={() => onNavigate('arenaProject', p.id)} className="font-semibold text-blue-600 hover:underline">View</button>
                                    <button onClick={() => handleDelete(p.id)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <style>{`.th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #64748b; } .dark .th { color: #94a3b8; } .td { padding: 12px 16px; font-size: 0.875rem; vertical-align: middle; } .select-field { padding: 4px 8px; border-radius: 6px; background-color: #f1f5f9; border: 1px solid #e2e8f0; } .dark .select-field { background-color: #334155; border-color: #475569; }`}</style>
        </div>
    );
};

export default ArenaProjectManagement;
