import React, { useState, useMemo } from 'react';
import { View, User } from '../types';
import { useData } from '../contexts/DataProvider';
import { useAuth } from '../contexts/AuthContext';
import { BackIcon, SearchIcon, SendIcon } from './Icons';

interface GroupInfoPageProps {
    communityId: string;
    onNavigate: (view: View, contextId?: string) => void;
    onStartChat: (user: User) => void;
    onLeaveCommunity: (communityId: string) => Promise<void>;
}

const GroupInfoPage: React.FC<GroupInfoPageProps> = ({ communityId, onNavigate, onStartChat, onLeaveCommunity }) => {
    const { currentUser } = useAuth();
    const { communities, users } = useData();
    const [activeTab, setActiveTab] = useState<'about' | 'members'>('about');
    const [memberSearch, setMemberSearch] = useState('');

    const community = useMemo(() => communities.find(c => c.id === communityId), [communityId, communities]);
    const members = useMemo(() => {
        return community?.members.map(m => users.find(u => u.id === m.user_id)).filter((u): u is User => !!u && !u.is_admin) || [];
    }, [community, users]);
    
    const filteredMembers = useMemo(() => {
        return members.filter(m => m.full_name.toLowerCase().includes(memberSearch.toLowerCase()));
    }, [members, memberSearch]);

    if (!community) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
                <p>Community not found.</p>
                <button onClick={() => onNavigate('hub')} className="ml-4 px-4 py-2 bg-purple-600 rounded-lg">Back to Hub</button>
            </div>
        );
    }

    const handleLeave = async () => {
        if (window.confirm(`Are you sure you want to leave ${community.name}?`)) {
            try {
                await onLeaveCommunity(community.id);
                onNavigate('hub');
            } catch (error) {
                console.error("UI: Failed to leave group", error);
                alert("Could not leave the group. Please try again.");
            }
        }
    };

    return (
        <div className="h-screen flex flex-col bg-slate-900 text-white">
            <header className="flex-shrink-0 flex items-center p-4 gap-4 border-b border-slate-700">
                <button onClick={() => onNavigate('groupPage', community.id)} className="p-2 rounded-full hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <h1 className="text-xl font-bold">Group Info</h1>
            </header>

            <div className="flex-grow overflow-y-auto">
                <div className="p-6 text-center">
                    <img src={community.cover_image_url || `https://api.dicebear.com/8.x/initials/svg?seed=${community.name}`} alt={community.name} className="w-24 h-24 rounded-full mx-auto border-4 border-slate-700" />
                    <h2 className="text-2xl font-bold mt-4">{community.name}</h2>
                    <p className="text-sm text-slate-400 mb-4">{members.length} members</p>
                    <button onClick={handleLeave} className="px-4 py-2 text-sm font-semibold rounded-lg text-red-400 bg-red-900/30 hover:bg-red-900/50">
                        Leave Group
                    </button>
                </div>
                
                <div className="border-b border-slate-700 flex justify-center">
                    <button onClick={() => setActiveTab('about')} className={`px-6 py-3 font-semibold ${activeTab === 'about' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-slate-400'}`}>About</button>
                    <button onClick={() => setActiveTab('members')} className={`px-6 py-3 font-semibold ${activeTab === 'members' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-slate-400'}`}>Members</button>
                </div>

                <div className="p-6">
                    {activeTab === 'about' && (
                        <div className="space-y-6 animate-fade-in">
                             <div>
                                <h3 className="font-bold text-lg mb-2 text-purple-300">Description</h3>
                                <p className="text-slate-300">{community.description}</p>
                            </div>
                            {community.rules && community.rules.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-2 text-purple-300">Rules</h3>
                                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                                        {community.rules.map((rule, i) => <li key={i}>{rule}</li>)}
                                    </ul>
                                </div>
                            )}
                            {community.pinned_announcement && (
                                 <div>
                                    <h3 className="font-bold text-lg mb-2 text-purple-300">Pinned Announcement</h3>
                                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                                        <p className="text-slate-300">{community.pinned_announcement.text}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'members' && (
                        <div className="animate-fade-in">
                             <div className="relative mb-4">
                                <input
                                    type="text"
                                    value={memberSearch}
                                    onChange={(e) => setMemberSearch(e.target.value)}
                                    placeholder="Search members..."
                                    className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-full focus:ring-2 focus:ring-purple-500 transition-all text-sm"
                                />
                                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                            </div>
                            <div className="space-y-3">
                                {filteredMembers.map(member => {
                                    const role = community.members.find(m => m.user_id === member.id)?.role;
                                    const isSelf = member.id === currentUser?.id;
                                    return (
                                        <div key={member.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-slate-800">
                                            <img src={member.profile_picture_url} alt={member.full_name} className="w-10 h-10 rounded-full"/>
                                            <div className="flex-grow">
                                                <p className="font-semibold">{member.full_name} {isSelf && '(You)'}</p>
                                                {role && <p className="text-xs text-slate-400">{role}</p>}
                                            </div>
                                            {!isSelf && (
                                                <button 
                                                    onClick={() => onStartChat(member)} 
                                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-700 hover:bg-slate-600 transition-colors text-slate-200"
                                                >
                                                    <SendIcon className="w-4 h-4" />
                                                    Message
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GroupInfoPage;