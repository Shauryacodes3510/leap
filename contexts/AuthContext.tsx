
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, StartupProfile, StartupBlueprint } from '../types';
import { supabase } from '../supabaseClient';
import { Session, AuthError } from '@supabase/supabase-js';

const PROFILE_CACHE_KEY = 'leap_user_profile';

type SignupData = {
    email: string;
    password?: string;
    options: {
        data: { [key: string]: any };
    }
}

interface AuthContextType {
  currentUser: User | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signup: (userData: SignupData) => Promise<{ user: any | null, error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  logout: () => Promise<void>;
  updateCurrentUser: (updatedData: Partial<User>) => Promise<void>;
  saveStartupProfile: (startupData: Partial<StartupProfile>) => Promise<void>;
  sendNotification: (targetUserId: string | 'all', text: string) => Promise<void>;
  followUser: (userIdToFollow: string) => Promise<void>;
  unfollowUser: (userIdToUnfollow: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const selectQuery = '*, startup:startups(*), blueprint:startup_blueprints!user_id(*), joined_communities:community_members(community_id), following:followers!follower_id(following_id), followers:followers!following_id(follower_id)';

  const fetchUserProfile = async (userId: string) => {
    for (let i = 0; i < 3; i++) {
        try {
            const { data: profile, error } = await supabase
                .from('profiles')
                .select(selectQuery)
                .eq('id', userId)
                .maybeSingle(); 

            if (error) {
                if (error.code !== 'PGRST116') {
                    console.error(`Genuine DB Error fetching user profile (attempt ${i + 1}):`, error);
                }
                if (i === 2) return null;
            }
            
            if (profile) {
                // Ensure array/object structures are handled correctly for joined queries
                const startupData = (profile.startup && Array.isArray(profile.startup)) ? (profile.startup.length > 0 ? profile.startup[0] : undefined) : profile.startup;
                
                // Enhanced blueprint extraction logic
                let blueprintData = undefined;
                if (profile.blueprint) {
                    if (Array.isArray(profile.blueprint)) {
                        if (profile.blueprint.length > 0) {
                            blueprintData = profile.blueprint[0];
                        }
                    } else {
                        blueprintData = profile.blueprint;
                    }
                }
                
                // Validate blueprint data integrity
                if (blueprintData && !blueprintData.blueprint_data) {
                    blueprintData = undefined;
                }
                
                const joinedCommunitiesIds = (profile as any).joined_communities?.map((c: any) => c.community_id) || [];
                const followingIds = (profile as any).following?.map((f: any) => f.following_id) || [];
                const followerIds = (profile as any).followers?.map((f: any) => f.follower_id) || [];
                
                const finalStartupProfile = startupData ? {
                    ...startupData,
                    name: startupData.name || '',
                    one_liner: startupData.one_liner || '',
                    domain: startupData.domain || 'Other',
                    product_type: startupData.product_type || 'Software',
                    target_audience: startupData.target_audience || '',
                    stage: startupData.stage || 'Idea',
                    team_members: startupData.team_members || '',
                    has_tech_team: startupData.has_tech_team ?? false,
                    metrics: startupData.metrics ? {
                        weeklyActiveUsers: startupData.metrics.weeklyActiveUsers || 0,
                        monthlyActiveUsers: startupData.metrics.monthlyActiveUsers || 0,
                        totalUsers: startupData.metrics.totalUsers || 0,
                        monthlyRevenue: startupData.metrics.monthlyRevenue || 0,
                        engagementRate: startupData.metrics.engagementRate || 0,
                        userAcquisition: startupData.metrics.userAcquisition || 0,
                        churnRate: startupData.metrics.churnRate || 0,
                    } : undefined
                } : undefined;

                const userObj = { 
                    ...profile, 
                    username: profile.username || '',
                    full_name: profile.full_name || 'New User',
                    role: profile.role || 'Student Founder',
                    institution: profile.institution || '',
                    degree: profile.degree || '',
                    graduation_year: profile.graduation_year || '',
                    skills: profile.skills || '',
                    interests: profile.interests || '',
                    is_admin: profile.is_admin ?? false,
                    bio: profile.bio || '',
                    profile_picture_url: profile.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${profile.full_name || 'U'}`,
                    location: profile.location || '',
                    
                    startup: finalStartupProfile,
                    blueprint: blueprintData || undefined,
                    joined_communities: joinedCommunitiesIds, 
                    following: followingIds, 
                    followers: followerIds 
                } as User;

                // Cache the profile
                localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(userObj));
                return userObj;
            }
        } catch (err) {
            console.error("Network error fetching profile:", err);
        }

        if (i < 2) {
            await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
        }
    }
    return null; 
  };

  useEffect(() => {
    const getInitialSession = async () => {
        try {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) throw error;

            if (session?.user) {
                setSession(session);
                
                // Try to load from cache first for immediate UI
                const cachedProfileStr = localStorage.getItem(PROFILE_CACHE_KEY);
                let cachedProfile: User | null = null;
                
                if (cachedProfileStr) {
                    try {
                        const parsed = JSON.parse(cachedProfileStr);
                        if (parsed && parsed.id === session.user.id) {
                            // Apply robust defaults to cached object to prevent crashes if cache is stale/partial
                            cachedProfile = {
                                ...parsed,
                                role: parsed.role || 'Student Founder',
                                xp: parsed.xp || 0,
                                is_admin: parsed.is_admin ?? false,
                                badges: parsed.badges || [],
                                upvoted_projects: parsed.upvoted_projects || [],
                                mvp_projects: parsed.mvp_projects || [],
                                joined_communities: parsed.joined_communities || [],
                                followers: parsed.followers || [],
                                following: parsed.following || [],
                                status: parsed.status || 'active',
                            };
                            setCurrentUser(cachedProfile);
                            setLoading(false); // Stop loading immediately if cache hit
                        }
                    } catch (e) {
                        console.error("Failed to parse cached profile", e);
                        localStorage.removeItem(PROFILE_CACHE_KEY);
                    }
                }

                // Fetch fresh data in background (stale-while-revalidate)
                fetchUserProfile(session.user.id).then((profile) => {
                    if (profile) {
                        setCurrentUser(profile);
                    } else if (!cachedProfile) {
                        // If fetch failed and no cache, sign out
                        supabase.auth.signOut();
                    }
                });
            }
        } catch (err) {
            console.error("Error getting initial session:", err);
        } finally {
            // Ensure loading is false if we didn't hit cache
            const cached = localStorage.getItem(PROFILE_CACHE_KEY);
            if (!cached) {
                setLoading(false);
            }
        }
    };
    
    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (_event === 'SIGNED_OUT') {
            setSession(null);
            setCurrentUser(null);
            localStorage.removeItem(PROFILE_CACHE_KEY);
        } else if (_event === 'SIGNED_IN' && session) {
            // Handle explicit sign in if not covered by initial session check
            setSession(session);
        }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) return { error };
        
        if (data.user) {
            const profile = await fetchUserProfile(data.user.id);
            if (profile) {
                setSession(data.session);
                setCurrentUser(profile);
                return { error: null };
            } else {
                await supabase.auth.signOut();
                return { error: { message: "Login successful, but we couldn't load your profile. Please contact support." } as AuthError };
            }
        }
        return { error: { message: "An unknown error occurred during login." } as AuthError };
    } catch (err: any) {
        console.error("Login exception:", err);
        return { error: { message: err.message || "Network error occurred. Please check your connection." } as AuthError };
    }
  };

  const resetPassword = async (email: string) => {
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin,
        });
        return { error };
    } catch (err: any) {
        console.error("Reset password exception:", err);
        return { error: { message: err.message || "Failed to send reset email." } as AuthError };
    }
  };

  const signup = async (userData: SignupData) => {
    const { email, password, options } = userData;
    const data = options.data;
    
    if (!password) {
        return { user: null, error: { message: "Password is required for signup." } as AuthError };
    }

    try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { 
                full_name: data.full_name,
                username: data.username,
            },
          }
        });

        if (authError) {
            return { user: null, error: authError };
        }

        if (authData.user && authData.session) {
            const tempUser: User = {
                id: authData.user.id,
                email: authData.user.email!,
                username: data.username,
                full_name: data.full_name,
                role: data.role,
                institution: data.institution,
                degree: data.degree,
                education_level: data.education_level,
                graduation_year: data.graduation_year,
                skills: data.skills,
                interests: data.interests,
                is_admin: data.is_admin,
                bio: data.bio,
                profile_picture_url: data.profile_picture_url,
                location: data.location,
                xp: 0,
                badges: [],
                upvoted_projects: [],
                mvp_projects: [],
                joined_communities: [],
                followers: [],
                following: [],
                status: 'active',
            };
            
            setCurrentUser(tempUser);
            setSession(authData.session);
            // Cache the new user immediately
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(tempUser));

            const { full_name, username, email: _, password: __, ...profileData } = data;
            const profilePayload = {
                ...profileData, 
                id: authData.user.id,
                email: email,
                updated_at: new Date().toISOString(),
                full_name: full_name, 
                username: username,
            };

            // CRITICAL: Await profile creation to ensure row exists for subsequent updates (like profile pic)
            const { error: profileError } = await supabase
                .from('profiles')
                .upsert(profilePayload, { onConflict: 'id' });

            if (profileError) {
                console.error("Profile creation failed:", profileError);
                // Proceed with caution, but user creation was successful
            }

            return { user: authData.user, error: null };
        }
        
        return { user: null, error: authError || { message: "Signup failed to return a user session." } as AuthError };
    } catch (err: any) {
        console.error("Signup exception:", err);
        return { user: null, error: { message: err.message || "Network error during signup. Please try again." } as AuthError };
    }
  };


  const logout = async () => {
    try {
        await supabase.auth.signOut();
    } catch (e) {
        console.error("Logout error", e);
    }
    setCurrentUser(null);
    setSession(null);
    localStorage.removeItem(PROFILE_CACHE_KEY);
  };
  
  const updateCurrentUser = async (updatedData: Partial<User>) => {
    if (!currentUser) throw new Error("No user is logged in.");
    
    const originalUser = currentUser;
    const newUser = { ...currentUser, ...updatedData };
    
    // Update state and cache immediately
    setCurrentUser(newUser);
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(newUser));

    try {
      const { startup, joined_communities, followers, following, blueprint, ...profileData } = updatedData;
      if (Object.keys(profileData).length > 0) {
          const { error } = await supabase.from('profiles').update(profileData).eq('id', originalUser.id);
          if (error) throw error; 
      }
    } catch (error) {
        // Revert on failure
        setCurrentUser(originalUser);
        localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(originalUser));
        console.error("Failed to update user profile in DB, reverting UI.", error);
        throw error; 
    }
  };

  const saveStartupProfile = async (startupData: Partial<StartupProfile>) => {
    if (!currentUser) throw new Error("No user is logged in.");

    const payload: Partial<StartupProfile> & { user_id: string, team_members?: string[] | string, customer_acquisition_channels?: string[] | string } = {
      ...startupData,
      user_id: currentUser.id,
    };
    
    if (typeof payload.team_members === 'string') {
      payload.team_members = payload.team_members.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (typeof payload.customer_acquisition_channels === 'string') {
      payload.customer_acquisition_channels = payload.customer_acquisition_channels.split(',').map(s => s.trim()).filter(Boolean);
    }

    const { data, error } = await supabase
      .from('startups')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;
    
    if (data) {
      await updateCurrentUser({ startup: data as StartupProfile });
    }
  };
  
  const followUser = async (userIdToFollow: string) => {
    if (!currentUser) throw new Error("User not logged in");
    const { error } = await supabase.from('followers').insert({
      follower_id: currentUser.id,
      following_id: userIdToFollow,
    });
    if (error) throw error;
    const newFollowing = [...(currentUser.following || []), userIdToFollow];
    await updateCurrentUser({ following: newFollowing });
  };
  
  const unfollowUser = async (userIdToUnfollow: string) => {
     if (!currentUser) throw new Error("User not logged in");
    const { error } = await supabase.from('followers').delete().match({
        follower_id: currentUser.id,
        following_id: userIdToUnfollow,
    });
    if (error) throw error;
    const newFollowing = (currentUser.following || []).filter(id => id !== userIdToUnfollow);
    await updateCurrentUser({ following: newFollowing });
  };

  const sendNotification = async (targetUserId: string | 'all', text: string) => {
    if (targetUserId === 'all') {
        const { error } = await supabase.rpc('broadcast_notification', {
            notification_message: text,
        });
        if (error) throw error; 
    } else {
        const { error } = await supabase.rpc('send_notification_to_user', {
            target_user_id: targetUserId,
            notification_message: text,
        });
        if (error) throw error;
    }
  };

  const value = {
    currentUser,
    session,
    loading,
    login,
    signup,
    resetPassword,
    logout,
    updateCurrentUser,
    saveStartupProfile,
    followUser,
    unfollowUser,
    sendNotification,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
