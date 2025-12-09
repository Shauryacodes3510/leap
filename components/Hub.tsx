
import React from 'react';
import { View, Community, User, Requirement } from '../types';
import CommunityCard from './CommunityCard';
import UserCard from './UserCard';
import { useAuth } from '../contexts/AuthContext';
import RequirementListItem from './RequirementListItem';

interface HubProps {
    onNavigate: (view: View, contextId?: string) => void;
    communities: Community[];
    onJoinCommunity: (communityId: string) => void;
    users: User[];
    featuredUsers: User[]; // New prop
    onStartChat: (user: User) => void;
    requirements: Requirement[];
    onPostRequirement: () => void;
    onExpressInterest: (requirementId: string) => void;
    onDeleteRequirement: (requirementId: string) => Promise<void>;
    featureFlags: { [key: string]: boolean };
}

const Hub: React.FC<HubProps> = ({ onNavigate, communities, onJoinCommunity, users, featuredUsers, onStartChat, requirements, onPostRequirement, onExpressInterest, onDeleteRequirement, featureFlags }) => {
    const { currentUser } = useAuth();
    
    // Use the specific featuredUsers list which contains bio, filtering out current user
    const displayFounders = (featuredUsers || []).filter(user => user.id !== currentUser?.id).slice(0, 6);
    
    const featuredRequirements = requirements.slice(0, 4);

    return (
        <div className="space-y-12">
            {/* Find Your Community Section */}
            <div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Find Your Community</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Join groups, collaborate with peers, and build together.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {communities.map(community => (
                        <CommunityCard key={community.id} community={community} onNavigate={onNavigate} onJoinCommunity={onJoinCommunity} />
                    ))}
                </div>
            </div>
            
            {/* Founder's Board Section */}
            <div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Founder's Board</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Find collaborators, beta testers, or share your own needs.</p>
                </div>
                {featuredRequirements.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                        {featuredRequirements.map(req => (
                            <RequirementListItem
                                key={req.id}
                                requirement={req}
                                showInterestButton={true}
                                onStartChat={onStartChat}
                                onDeleteRequirement={onDeleteRequirement}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center p-8 bg-slate-100 dark:bg-slate-800/50 rounded-xl">
                        <p className="font-semibold text-slate-700 dark:text-slate-200">The board is empty right now.</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Be the first to post a requirement and find your next collaborator!</p>
                    </div>
                )}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                    {featureFlags.showNavCommunity && (
                        <button
                            onClick={() => onNavigate('explore')}
                            className="font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                        >
                            View all offers →
                        </button>
                    )}
                    <button
                        onClick={onPostRequirement}
                        className="futuristic-button px-6 py-3 font-semibold rounded-lg text-white"
                    >
                        + Post a Requirement
                    </button>
                </div>
            </div>

            {/* Global Founders Network Section */}
            <div>
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Global Founders Network</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Connect with fellow student builders from across the LEAP ecosystem.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayFounders.map(user => (
                        <UserCard key={user.id} user={user} onStartChat={onStartChat} onNavigate={onNavigate} />
                    ))}
                </div>
                <div className="text-center mt-8">
                    {featureFlags.showNavCommunity && (
                        <button
                            onClick={() => onNavigate('explore')}
                            className="futuristic-button px-6 py-3 font-semibold rounded-lg text-white"
                        >
                            Explore Global Network
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Hub;
