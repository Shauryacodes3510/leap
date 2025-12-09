import React, { useState, useMemo } from 'react';
import { User, Post, Community, CommunityMember } from '../types';
import GroupModal from './GroupModal';
import { MemberManagementModal } from './MemberManagementModal';
import { useData } from '../contexts/DataProvider';
import { useAuth } from '../contexts/AuthContext';
import { LightBulbIcon } from './Icons';

interface CommunityManagementProps {
    posts: Post[];
    handleUpdatePost: (updatedPost: Post) => void;
    communities: Community[];
    onSaveCommunity: (community: Community) => void;
    onDeleteCommunity: (id: string) => void;
    onUpdateCommunityMembers: (communityId: string, updatedMembers: CommunityMember[]) => void;
}

const CommunityManagement: React.FC<CommunityManagementProps> = ({ 
    posts, handleUpdatePost, communities, onSaveCommunity, onDeleteCommunity, onUpdateCommunityMembers 
}) => {
    const { users } = useData();
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState<'moderation' | 'groups'>('groups');
    const [searchTerm, setSearchTerm] = useState('');

    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);

    const pendingPosts = useMemo(() => posts.filter(p => p.status === 'pending'), [posts]);

    const handlePostAction = (post: Post, newStatus: 'published' | 'rejected') => {
        handleUpdatePost({ ...post, status: newStatus });
    };

    const handleOpenGroupModal = (community: Community | null = null) => {
        setSelectedCommunity(community);
        setIsGroupModalOpen(true);
    };

    const handleOpenMemberModal = (community: Community) => {
        setSelectedCommunity(community);
        setIsMemberModalOpen(true);
    };

    const getAiModerationSuggestion = (content: string) => {
        const lowerContent = content.toLowerCase();
        if (lowerContent.includes('looking for') || lowerContent.includes('need help with') || lowerContent.includes('collaborate')) {
            return '#Collaboration';
        }
        if (lowerContent.includes('?') || lowerContent.includes('how do i') || lowerContent.includes('what is')) {
            return '#Question';
        }
        if (lowerContent.includes('just launched') || lowerContent.includes('feedback on') || lowerContent.includes('my new project')) {
            return '#Launch';
        }
        return null;
    }
    
    return (
        <div className="animate-fade-in">
            {isGroupModalOpen && (
                <GroupModal 
                    community={selectedCommunity}
                    onClose={() => setIsGroupModalOpen(false)}
                    onSave={(community) => {
                        const communityToSave = { ...community };
                        if (!communityToSave.id && currentUser) {
                            communityToSave.owner_id = currentUser.id;
                            communityToSave.members = [{ user_id: currentUser.id, role: 'Group Admin' }];
                        }
                        onSaveCommunity(communityToSave as Community);
                        setIsGroupModalOpen(false);
                    }}
                />
            )}
            {isMemberModalOpen && selectedCommunity && (
                <MemberManagementModal 
                    community={selectedCommunity}
                    onClose={() => setIsMemberModalOpen(false)}
                    onSave={(members) => {
                        onUpdateCommunityMembers(selectedCommunity.id, members);
                        setIsMemberModalOpen(false);
                    }}
                />
            )}
            <div className="flex border-b border-slate-700 mb-4">
                <button onClick={() => setActiveTab('moderation')} className={`tab-button ${activeTab === 'moderation' ? 'active' : ''}`}>Post Moderation ({pendingPosts.length})</button>
                <button onClick={() => setActiveTab('groups')} className={`tab-button ${activeTab === 'groups' ? 'active' : ''}`}>Group Management</button>
            </div>
            <style>{`.tab-button { padding: 8px 16px; font-weight: 600; border-bottom: 2px solid transparent; } .tab-button.active { border-color: #8b5cf6; color: #8b5cf6; }`}</style>
            
            {activeTab === 'groups' && (
                <div>
                     <div className="flex justify-end mb-4">
                        <button onClick={() => handleOpenGroupModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 shadow-md">
                            + Add New Group
                        </button>
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 shadow-lg">
                        <table className="min-w-full divide-y divide-slate-800">
                             <thead className="bg-slate-800">
                                <tr>
                                    <th className="th">Group Name</th>
                                    <th className="th">Category</th>
                                    <th className="th">Members</th>
                                    <th className="th">Visibility</th>
                                    <th className="th">Status</th>
                                    <th className="th">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {communities.map(community => (
                                    <tr key={community.id} className="hover:bg-slate-800/50">
                                        <td className="td font-semibold text-slate-100">{community.name}</td>
                                        <td className="td">{community.category}</td>
                                        <td className="td">{community.members.length} / {community.capacity || '∞'}</td>
                                        <td className="td">{community.visibility}</td>
                                        <td className="td">
                                             <span className={`px-2 py-1 text-xs font-bold rounded-full ${community.status === 'Active' ? 'bg-green-900/50 text-green-300' : 'bg-slate-700 text-slate-400'}`}>
                                                {community.status}
                                            </span>
                                        </td>
                                        <td className="td space-x-2 text-xs">
                                            <button onClick={() => handleOpenMemberModal(community)} className="font-semibold text-purple-400 hover:underline">Members</button>
                                            <button onClick={() => handleOpenGroupModal(community)} className="font-semibold text-blue-400 hover:underline">Edit</button>
                                            <button onClick={() => onDeleteCommunity(community.id)} className="font-semibold text-red-400 hover:underline">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <style>{`
                            .th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #94a3b8; } 
                            .td { padding: 12px 16px; font-size: 0.875rem; color: #cbd5e0;}
                        `}</style>
                    </div>
                </div>
            )}

            {activeTab === 'moderation' && (
                <div className="space-y-4">
                    {pendingPosts.length > 0 ? pendingPosts.map(post => {
                        const author = users.find(u => u.id === post.author_id);
                        const suggestion = getAiModerationSuggestion(post.content);
                        return (
                            <div key={post.id} className="p-4 bg-slate-900 rounded-lg border border-slate-800">
                                <p className="text-xs text-slate-500">Posted by {author?.full_name} • {post.timestamp}</p>
                                <p className="my-2 text-slate-300">{post.content}</p>
                                <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-800">
                                    <div className="flex gap-2">
                                        <button onClick={() => handlePostAction(post, 'published')} className="btn-approve">Approve</button>
                                        <button onClick={() => handlePostAction(post, 'rejected')} className="btn-reject">Reject</button>
                                    </div>
                                    {suggestion && (
                                        <div className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-900/50 px-2 py-1 rounded-full">
                                            <LightBulbIcon className="w-4 h-4"/>
                                            AI Suggestion: <span className="font-bold">{suggestion}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    }) : <p className="text-center text-slate-500 py-8">No posts pending review. Great job!</p>}
                     <style>{`
                        .btn-approve { padding: 4px 10px; font-size: 0.75rem; font-weight: 600; border-radius: 99px; background-color: #166534; color: #dcfce7; }
                        .btn-reject { padding: 4px 10px; font-size: 0.75rem; font-weight: 600; border-radius: 99px; background-color: #991b1b; color: #fee2e2; }
                    `}</style>
                </div>
            )}
        </div>
    );
};

export default CommunityManagement;