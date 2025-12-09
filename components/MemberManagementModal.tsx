

import React, { useState, useMemo } from 'react';
import { Community, CommunityMember, User } from '../types';
import { useData } from '../contexts/DataProvider';

interface MemberManagementModalProps {
    community: Community;
    onClose: () => void;
    onSave: (members: CommunityMember[]) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

export const MemberManagementModal: React.FC<MemberManagementModalProps> = ({ community, onClose, onSave }) => {
    const { users } = useData();
    const [members, setMembers] = useState<CommunityMember[]>(community.members);
    const [addUserInput, setAddUserInput] = useState('');
    
    const memberDetails = useMemo(() => {
        return members.map(m => {
            const user = users.find(u => u.id === m.user_id);
            return { ...user, role: m.role };
        }).filter((u): u is User & { role: CommunityMember['role']} => !!u.id);
    }, [members, users]);

    const potentialMembersToAdd = useMemo(() => {
        const memberIds = members.map(m => m.user_id);
        const searchInput = addUserInput.toLowerCase();
        return users.filter(u => 
            !memberIds.includes(u.id) && 
            ((u.full_name ?? '').toLowerCase().includes(searchInput) || (u.email ?? '').toLowerCase().includes(searchInput))
        );
    }, [addUserInput, users, members]);

    const handleRoleChange = (userId: string, newRole: CommunityMember['role']) => {
        setMembers(prev => prev.map(m => m.user_id === userId ? { ...m, role: newRole } : m));
    };

    const handleRemoveMember = (userId: string) => {
        setMembers(prev => prev.filter(m => m.user_id !== userId));
    };

    const handleAddMember = (user: User) => {
        if (community.capacity && members.length >= community.capacity) {
            alert('Group is at full capacity.');
            return;
        }
        setMembers(prev => [...prev, { user_id: user.id, role: 'Member' }]);
        setAddUserInput('');
    };

    const progress = community.capacity ? (members.length / community.capacity) * 100 : 0;

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center rounded-t-2xl">
                    <h3 className="text-xl font-bold">Manage Members for "{community.name}"</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    {/* Add Member */}
                    <div className="relative">
                        <input 
                            type="text"
                            value={addUserInput}
                            onChange={e => setAddUserInput(e.target.value)}
                            placeholder="Add member by name or email..."
                            className="input-field"
                        />
                        {addUserInput && potentialMembersToAdd.length > 0 && (
                            <div className="absolute top-full left-0 w-full bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md mt-1 z-10 max-h-48 overflow-y-auto">
                                {potentialMembersToAdd.map(user => (
                                    <button key={user.id} type="button" onClick={() => handleAddMember(user as User)} className="w-full text-left p-2 hover:bg-slate-100 dark:hover:bg-slate-600">
                                        {user.full_name} ({user.email})
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Capacity */}
                    {community.capacity && community.capacity > 0 && (
                        <div>
                            <div className="flex justify-between text-sm font-semibold mb-1">
                                <span>Capacity</span>
                                <span>{members.length} / {community.capacity}</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    )}
                    
                    {/* Member List */}
                    <div className="space-y-2">
                        {memberDetails.map(member => (
                            <div key={member.id} className="flex items-center justify-between p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <img src={member.profile_picture_url} className="w-8 h-8 rounded-full" />
                                    <span className="font-semibold text-sm">{member.full_name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                     <select value={member.role} onChange={e => handleRoleChange(member.id!, e.target.value as CommunityMember['role'])} className="text-xs p-1 rounded-md bg-white dark:bg-slate-600">
                                        <option>Member</option>
                                        <option>Moderator</option>
                                        <option>Group Admin</option>
                                    </select>
                                    <button onClick={() => handleRemoveMember(member.id!)} className="text-xs font-semibold text-red-500 hover:underline">Remove</button>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
                 <div className="p-4 bg-slate-100 dark:bg-slate-700/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-600">Cancel</button>
                    <button onClick={() => onSave(members)} className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-purple-600">Save Changes</button>
                </div>
            </div>
             <style>{`.input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};