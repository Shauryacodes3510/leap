
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { View, Post, ArenaProject, StudentGrowthDashboardResponse, User } from '../types';
import PostCard from './PostCard';
import ArenaProjectCard from './ArenaProjectCard';
import { useData } from '../contexts/DataProvider';
import StartupProfileDisplay from './StartupProfileDisplay';
import { supabase } from '../supabaseClient';
import StartupBlueprintDisplay from './StartupBlueprintDisplay';
import { ImageCropperModal } from './ImageCropper';
import { LogoutIcon, LaunchIcon, InformationCircleIcon, FlagIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface ProfilePageProps {
    userId: string;
    onNavigate: (view: View, profileId?: string) => void;
    onStartChat: (user: any) => void;
    arenaProjects: ArenaProject[];
    onUpvoteProject: (projectId: string) => void;
    posts: Post[];
    handleUpdatePost: (updatedPost: Post) => void;
    onEditStartupProfile: () => void;
    growthData: StudentGrowthDashboardResponse | null;
    isGrowthLoading: boolean;
    onGenerateGrowth: () => void;
}

const EditUserModal: React.FC<{ user: User; onClose: () => void; onSave: (data: Partial<User>) => Promise<void> }> = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<User>>({
        full_name: user.full_name,
        bio: user.bio,
        institution: user.institution,
        degree: user.degree,
        graduation_year: user.graduation_year,
        skills: user.skills,
        interests: user.interests,
        location: user.location,
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to update profile.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-700 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Edit Profile</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                    <div><label className="label">Full Name</label><input id="full_name" value={formData.full_name} onChange={handleChange} className="input-field" /></div>
                    <div><label className="label">Bio</label><textarea id="bio" value={formData.bio} onChange={handleChange} className="input-field" rows={3} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="label">Institution</label><input id="institution" value={formData.institution} onChange={handleChange} className="input-field" /></div>
                        <div><label className="label">Graduation Year</label><input id="graduation_year" value={formData.graduation_year} onChange={handleChange} className="input-field" /></div>
                    </div>
                    <div><label className="label">Degree</label><input id="degree" value={formData.degree} onChange={handleChange} className="input-field" /></div>
                    <div><label className="label">Location</label><input id="location" value={formData.location} onChange={handleChange} className="input-field" /></div>
                    <div><label className="label">Skills (comma separated)</label><input id="skills" value={formData.skills} onChange={handleChange} className="input-field" /></div>
                    <div><label className="label">Interests (comma separated)</label><input id="interests" value={formData.interests} onChange={handleChange} className="input-field" /></div>
                    
                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">Cancel</button>
                        <button type="submit" disabled={isLoading} className="px-4 py-2 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:opacity-50">{isLoading ? 'Saving...' : 'Save Changes'}</button>
                    </div>
                </form>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; color: #64748b; } .dark .label { color: #94a3b8; } .input-field { width: 100%; padding: 0.5rem; border-radius: 0.375rem; background-color: rgba(255,255,255,0.5); border: 1px solid #cbd5e1; } .dark .input-field { background-color: rgba(30,41,59,0.5); border-color: #475569; color: #f1f5f9; }`}</style>
        </div>
    );
};


const ProfilePage: React.FC<ProfilePageProps> = ({ userId, onNavigate, onStartChat, arenaProjects, onUpvoteProject, posts, handleUpdatePost, onEditStartupProfile, growthData, isGrowthLoading, onGenerateGrowth }) => {
    const { currentUser, followUser, unfollowUser, updateCurrentUser, logout } = useAuth();
    const { users, fetchFullUserProfile } = useData();
    const [isEditing, setIsEditing] = useState(false);
    const [isFollowLoading, setIsFollowLoading] = useState(false);
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Cropper State
    const [showCropper, setShowCropper] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);
    
    // Determine which user to show and load detailed data
    useEffect(() => {
        const loadUser = async () => {
            setLoadingProfile(true);
            
            // Check if it's the current user
            if (currentUser && currentUser.id === userId) {
                setProfileUser(currentUser);
                setLoadingProfile(false);
                return;
            }

            // Try to find in global list first (might be partial)
            let foundUser = users.find(u => u.id === userId);
            
            // If we have a user but they might be missing deep data (like startup details), fetch fresh
            if (foundUser) {
                // If it's a basic object from the lightweight list, we might want more details for the profile page
                // But for immediate render, use what we have.
                setProfileUser(foundUser);
            }

            // Always fetch fresh full profile to ensure we have startup/blueprints
            try {
                const fullProfile = await fetchFullUserProfile(userId);
                if (fullProfile) {
                    setProfileUser(fullProfile);
                } else if (!foundUser) {
                    // If not found in list AND fetch failed
                    setProfileUser(null);
                }
            } catch (error) {
                console.error("Error loading profile:", error);
            } finally {
                setLoadingProfile(false);
            }
        };

        loadUser();
    }, [userId, currentUser, users, fetchFullUserProfile]);

    if (loadingProfile) return <LoadingSpinner message="Loading profile..." />;
    if (!profileUser) return <div className="text-center p-10 text-slate-500">User not found.</div>;

    const isOwnProfile = currentUser?.id === profileUser.id;
    const isFollowing = currentUser?.following?.includes(profileUser.id);

    const handleFollowToggle = async () => {
        if (!currentUser || isFollowLoading) return;
        setIsFollowLoading(true);
        try {
            if (isFollowing) {
                await unfollowUser(profileUser!.id);
            } else {
                await followUser(profileUser!.id);
            }
        } catch (error) {
            console.error("Failed to follow/unfollow user:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsFollowLoading(false);
        }
    };

    const handleProfilePictureUpload = () => {
        if (!currentUser || !isOwnProfile) return;
        fileInputRef.current?.click();
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!currentUser || !isOwnProfile) return;
        
        const file = event.target.files?.[0];
        if (!file) return;

        // Check file size (5MB limit for initial selection)
        if (file.size > 5 * 1024 * 1024) {
            alert("File is too large. Please select an image under 5MB.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setTempImageSrc(reader.result as string);
            setShowCropper(true);
            // Reset file input to allow re-selection of same file
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        };
        reader.readAsDataURL(file);
    };

    const handleCropComplete = async (croppedBlob: Blob) => {
        setShowCropper(false);
        setTempImageSrc(null);
        
        if (!currentUser) return;

        // Generate a unique file path
        const fileExt = 'jpg';
        const filePath = `${currentUser.id}-${Date.now()}.${fileExt}`;
        
        // Create a File object from the Blob
        const file = new File([croppedBlob], `profile.${fileExt}`, { type: "image/jpeg" });

        try {
            // Upload file to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('avatar')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            // Get public URL of the uploaded file
            const { data } = supabase.storage
                .from('avatar')
                .getPublicUrl(filePath);

            if (!data.publicUrl) {
                throw new Error("Could not get public URL for the uploaded image.");
            }

            // Update user profile with the new URL
            await updateCurrentUser({ profile_picture_url: data.publicUrl });
            alert('Profile picture updated successfully!');

        } catch (error: any) {
            console.error("Error uploading profile picture:", error);
            alert(`Failed to upload profile picture: ${error.message}`);
        }
    };

    const userPosts = posts.filter(p => p.author_id === profileUser.id);
    const userArenaProjects = arenaProjects.filter(p => p.author_id === profileUser.id);

    return (
        <div className="space-y-8">
            {showCropper && tempImageSrc && (
                <ImageCropperModal 
                    imageSrc={tempImageSrc} 
                    onCancel={() => { setShowCropper(false); setTempImageSrc(null); }} 
                    onCropComplete={handleCropComplete} 
                />
            )}
            
            {/* Edit User Modal */}
            {isEditing && profileUser && (
                <EditUserModal 
                    user={profileUser} 
                    onClose={() => setIsEditing(false)} 
                    onSave={async (data) => {
                        await updateCurrentUser(data);
                        // Optimistically update local state if viewing own profile
                        if (isOwnProfile) {
                            setProfileUser(prev => prev ? ({ ...prev, ...data }) : null);
                        }
                    }} 
                />
            )}

            <header className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative group flex-shrink-0">
                    <img src={profileUser.profile_picture_url} alt={profileUser.full_name} className="w-28 h-28 rounded-full border-4 border-white/50 dark:border-slate-700 object-cover" />
                    {isOwnProfile && (
                        <>
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                style={{ display: 'none' }}
                                accept="image/png, image/jpeg, image/gif"
                            />
                            <button 
                                onClick={handleProfilePictureUpload}
                                className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                aria-label="Change profile picture"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </>
                    )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                    <h1 className="text-3xl font-bold">{profileUser.full_name}</h1>
                    <p className="text-slate-500">@{profileUser.username}</p>
                    <p className="mt-2 text-sm max-w-lg">{profileUser.bio}</p>
                    <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-4 text-sm">
                        <p><strong>{profileUser.followers?.length || 0}</strong> Followers</p>
                        <p><strong>{profileUser.following?.length || 0}</strong> Following</p>
                    </div>
                    {isOwnProfile ? (
                        <button onClick={() => setIsEditing(true)} className="mt-4 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                            Edit Profile
                        </button>
                    ) : (
                        <div className="flex items-center justify-center sm:justify-start gap-4 mt-4">
                            <button 
                                onClick={handleFollowToggle}
                                disabled={isFollowLoading}
                                className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${isFollowing ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600' : 'text-white bg-purple-600 hover:bg-purple-700'}`}
                            >
                                {isFollowLoading ? '...' : (isFollowing ? 'Following' : 'Follow')}
                            </button>
                            <button 
                                onClick={() => onStartChat(profileUser)} 
                                className="px-6 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-all"
                            >
                                Message
                            </button>
                        </div>
                    )}
                </div>
            </header>
            
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-6">
                    
                    {/* Quick Actions Menu for Own Profile */}
                    {isOwnProfile && (
                         <div className="p-4 rounded-xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                            <h3 className="font-bold mb-3 text-slate-800 dark:text-slate-100">⚡ Quick Actions</h3>
                            <div className="space-y-2">
                                <button onClick={() => onNavigate('arenaCreate')} className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors text-sm font-medium text-slate-700 dark:text-slate-200">
                                    <LaunchIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    <span>Launch Project</span>
                                </button>
                                <button onClick={() => onNavigate('arena')} className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors text-sm font-medium text-slate-700 dark:text-slate-200">
                                    <FlagIcon className="w-5 h-5 text-orange-500 dark:text-orange-400" />
                                    <span>Browse Arena</span>
                                </button>
                                <a href="https://ai.google.dev/docs/gemini_api_overview" target="_blank" rel="noopener noreferrer" className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors text-sm font-medium text-slate-700 dark:text-slate-200">
                                    <InformationCircleIcon className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                                    <span>Help Center</span>
                                </a>
                                <button onClick={logout} className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-medium text-red-600 dark:text-red-400">
                                    <LogoutIcon className="w-5 h-5" />
                                    <span>Logout</span>
                                </button>
                            </div>
                         </div>
                    )}

                    <div className="p-4 rounded-xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h3 className="font-bold mb-2">🎓 Education</h3>
                        <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{profileUser.institution}</p>
                            <p className="text-sm text-slate-600 dark:text-slate-300">{profileUser.degree} {profileUser.education_level ? `(${profileUser.education_level})` : ''}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Graduating {profileUser.graduation_year}</p>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h3 className="font-bold mb-2">🛠️ Skills</h3>
                        <div className="flex flex-wrap gap-2">
                            {(profileUser.skills || '').split(',').map(skill => (
                                skill.trim() && <span key={skill} className="tag">{skill.trim()}</span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="p-4 rounded-xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                        <h3 className="font-bold mb-2">💡 Interests</h3>
                        <div className="flex flex-wrap gap-2">
                            {(profileUser.interests || '').split(',').map(interest => (
                                interest.trim() && <span key={interest} className="tag">{interest.trim()}</span>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="md:col-span-2 space-y-8">
                     {profileUser.startup && Object.keys(profileUser.startup).length > 1 && (
                        <StartupProfileDisplay
                            startup={profileUser.startup}
                            isOwnProfile={isOwnProfile}
                            onEditStartupProfile={onEditStartupProfile}
                            onNavigate={onNavigate}
                            growthData={growthData}
                            isGrowthLoading={isGrowthLoading}
                            onGenerateGrowth={onGenerateGrowth}
                        />
                    )}

                    {profileUser.blueprint && (
                        <StartupBlueprintDisplay blueprint={profileUser.blueprint} />
                    )}

                     <h2 className="text-2xl font-bold">Activity Feed</h2>
                     {userPosts.length > 0 ? userPosts.map(post => (
                        <PostCard key={post.id} post={post} author={profileUser!} onNavigate={onNavigate} handleUpdatePost={handleUpdatePost} />
                     )) : <p>No posts yet.</p>}

                     <h2 className="text-2xl font-bold">Projects</h2>
                     {userArenaProjects.length > 0 ? userArenaProjects.map(project => (
                        <ArenaProjectCard key={project.id} project={project} author={profileUser!} onNavigate={onNavigate} onUpvote={onUpvoteProject} />
                     )) : <p>No projects published yet.</p>}

                </div>
            </div>
             <style>{`
                .tag { padding: 4px 8px; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; }
                .metric-card { display: flex; flex-direction: column; align-items: center; padding: 8px; background-color: rgba(241, 245, 249, 0.5); border-radius: 8px; }
                .dark .metric-card { background-color: rgba(30, 41, 59, 0.5); }
                .metric-value { font-weight: 700; font-size: 1.125rem; color: #f1f5f9; }
                .metric-label { font-size: 0.75rem; color: #94a3b8; }
            `}</style>
        </div>
    );
};

export default ProfilePage;
