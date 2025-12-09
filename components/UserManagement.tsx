import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import { useData } from '../contexts/DataProvider';
import { FlagIcon, SparklesIcon } from './Icons';

const UserManagement: React.FC = () => {
    const { users } = useData(); 
    const { currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');

    const handleRoleChange = (userId: string, newRole: User['role']) => {
        if (window.confirm(`Change role to ${newRole}?`)) {
            alert(`Mock Action: Role for user ${userId} changed to ${newRole}.`);
        }
    };

    const handleStatusChange = (userId: string, newStatus: User['status']) => {
        if (window.confirm(`Change status to ${newStatus}?`)) {
            alert(`Mock Action: Status for user ${userId} changed to ${newStatus}.`);
        }
    };

    const handleDelete = (userId: string) => {
        if (window.confirm('PERMANENTLY DELETE user? This cannot be undone.')) {
            alert(`Mock Action: Deleted user ${userId}.`);
        }
    };

    const getAiSuggestion = (user: User) => {
        if ((user.xp || 0) > 1000) {
            return { text: 'High engagement. Consider for "Community Leader" role.', color: 'text-green-400' };
        }
        if (user.status === 'active' && (user.xp || 0) < 50) {
             return { text: 'Low activity. Consider sending a re-engagement notification.', color: 'text-yellow-400' };
        }
        return null;
    }

    const filteredUsers = useMemo(() => {
        return users.filter(user => 
            user.id !== currentUser?.id && (
            (user.full_name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.email ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.username ?? '').toLowerCase().includes(searchTerm.toLowerCase())
        ));
    }, [users, searchTerm, currentUser]);

    const roles: User['role'][] = ['Student Founder', 'founder', 'Investor', 'Admin', 'Designer', 'AI Researcher', 'Mentor', 'Moderator', 'Investor Admin'];
    const statuses: User['status'][] = ['active', 'suspended', 'banned'];

    return (
        <div className="animate-fade-in glass-card p-6">
            <input 
                type="text"
                placeholder="Search by name, email, or username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 mb-6 bg-slate-900 border border-slate-800 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all text-slate-300"
            />

            <div className="overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-800">
                        <thead className="bg-slate-800/50">
                            <tr>
                                <th className="th">User</th>
                                <th className="th">Role</th>
                                <th className="th">Status</th>
                                <th className="th">AI Flag</th>
                                <th className="th">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {filteredUsers.map((user) => {
                                const suggestion = getAiSuggestion(user);
                                return (
                                    <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="td">
                                            <div className="flex items-center">
                                                <img className="h-10 w-10 rounded-full" src={user.profile_picture_url} alt="" />
                                                <div className="ml-4">
                                                    <div className="font-medium text-slate-100">{user.full_name}</div>
                                                    <div className="text-sm text-slate-400">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="td">
                                            <select defaultValue={user.role} onChange={(e) => handleRoleChange(user.id, e.target.value as User['role'])} className="select-field">
                                                {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </td>
                                        <td className="td">
                                             <select defaultValue={user.status || 'active'} onChange={(e) => handleStatusChange(user.id, e.target.value as User['status'])} className="select-field">
                                                 {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>
                                        <td className="td">
                                            {suggestion && (
                                                <div className="group relative flex justify-center">
                                                    <FlagIcon className={`w-5 h-5 ${suggestion.color}`} />
                                                    <div className="absolute bottom-full mb-2 w-48 bg-slate-950 text-white text-xs rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-slate-700 shadow-lg">
                                                        <p className="font-bold flex items-center gap-1"><SparklesIcon className="w-3 h-3"/> AI Suggestion</p>
                                                        {suggestion.text}
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="td">
                                            <button onClick={() => handleDelete(user.id)} className="text-red-500 hover:underline font-semibold text-sm">Delete</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 <style>{`
                    .th { padding: 12px 24px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.5px; } 
                    .td { padding: 16px 24px; font-size: 0.875rem; vertical-align: middle; }
                    .select-field { padding: 4px 8px; border-radius: 6px; background-color: #1e293b; border: 1px solid #334155; font-size: 0.875rem; color: #cbd5e0; }
                `}</style>
            </div>
        </div>
    );
};

export default UserManagement;
