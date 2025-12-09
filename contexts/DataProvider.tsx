
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef, useMemo } from 'react';
import { Masterclass, MasterclassApplicant, Community, CommunityMember, Post, ArenaProject, Prize, ArenaChallenge, LearningResource, Requirement, Opportunity, PlatformUpdate, Testimonial, User, FloatingPromoConfig, MarqueeConfig, Notification, TeamTask, TeamChatMessage, WorkspaceActivity, WorkspaceMember, TaskComment, DirectMessage, AdvertisementConfig, AIConversation, AIConversationMessage, Reaction, ActivityFeedItem, View, ProjectPlan, StartupBlueprint, ChallengeProgress } from '../types';
import { useAuth } from './AuthContext';
import { supabase } from '../supabaseClient';
import { RealtimeChannel } from '@supabase/supabase-js';

const CACHE_KEY = 'leap-data-cache';
const CACHE_TIMESTAMP_KEY = 'leap-data-cache-timestamp';
const UI_CONFIG_CACHE_KEY = 'leap_ui_config_cache';
const UI_CONFIG_TTL = 30 * 60 * 1000; // 30 minutes TTL for UI Config
const REQUIREMENTS_CACHE_KEY = 'leap_requirements_cache_v1';
const REQUIREMENTS_TTL = 60 * 60 * 1000; // 1 hour TTL for Requirements
const TESTIMONIALS_CACHE_KEY = 'leap_testimonials_cache';
const TESTIMONIALS_TTL = 24 * 60 * 60 * 1000; // 24 hours TTL for Testimonials
const MARQUEE_CACHE_KEY = 'leap_marquee_config_cache';
const MARQUEE_TTL = 60 * 60 * 1000; // 1 hour TTL
const PLATFORM_UPDATES_CACHE_KEY = 'leap_platform_updates_cache';
const PLATFORM_UPDATES_TTL = 60 * 60 * 1000; // 1 hour TTL

const DB_NAME = 'LeapDataCache';
const DB_VERSION = 2;
const STORES = {
    appData: 'appData',
};

// ... IndexedDB code remains same ...
const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject("Error opening IndexedDB");
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORES.appData)) {
                db.createObjectStore(STORES.appData);
            }
        };
    });
};

const getAppDataFromDB = async (key: string): Promise<any> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORES.appData, 'readonly');
            const store = transaction.objectStore(STORES.appData);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
        return undefined;
    }
};

const saveAppDataToDB = async (key: string, data: any): Promise<boolean> => {
    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORES.appData, 'readwrite');
            const store = transaction.objectStore(STORES.appData);
            const request = store.put(data, key);
            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
         return false;
    }
};

// Helper to update localStorage cache
const updateLocalStorageCache = (key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    } catch (e) {
        console.warn(`Failed to update cache for ${key}`, e);
    }
};

// LocalStorage helpers for messages
const getCachedMessages = (communityId: string) => {
    try {
        const cached = localStorage.getItem(`leap_msg_${communityId}`);
        return cached ? JSON.parse(cached) : null;
    } catch (e) { return null; }
};

const cacheMessages = (communityId: string, messages: Post[]) => {
    try {
        // Only cache the latest 50 to avoid quota issues
        localStorage.setItem(`leap_msg_${communityId}`, JSON.stringify(messages.slice(0, 50)));
    } catch (e) { }
};

const getConversationId = (userId1: string, userId2: string) => {
    return [userId1, userId2].sort().join(':');
};

const defaultConfig = {
    featureFlags: {
        showNavChallenges: true, showNavLearn: true, showNavOpportunities: true, showNavCommunity: true,
        showDashboardMasterclasses: true, showDashboardSprint: true, showDashboardRequirements: true,
        showDashboardLeaderboard: true, showDashboardPrizes: true, showDashboardCommunityFeed: false,
        showDashboardUpdates: true, showDashboardAiCopilot: true, showDashboardAdvertisement: true,
        showToolPitch: true, showToolGrants: true, showToolGrowth: true, showToolInterview: true,
        showToolLearningPath: true, showToolReels: true, showToolFunnel: true, showToolRebuild: true,
        showToolCompliance: true, showPageExaminer: true, showPageExplore: true, showPageLeaderboard: true,
    },
    theme: 'dark',
    welcomeBannerText: 'Welcome to LEAP, the platform for student innovators!'
};

// Cache interface for Community Users
interface CommunityUserCache {
    data: User[];
    timestamp: number;
}

interface DataContextType {
  masterclasses: Masterclass[]; communities: Community[]; posts: Post[]; arenaProjects: ArenaProject[];
  prizes: Prize[]; arenaChallenges: ArenaChallenge[]; learningResources: LearningResource[];
  requirements: Requirement[]; opportunities: Opportunity[]; platformUpdates: PlatformUpdate[];
  testimonials: Testimonial[]; users: User[]; featuredUsers: User[]; notifications: Notification[];
  promoConfig: FloatingPromoConfig | null; uiConfig: typeof defaultConfig;
  marqueeConfig: MarqueeConfig | null; teamTasks: TeamTask[]; teamChatMessages: TeamChatMessage[];
  workspaceActivities: WorkspaceActivity[]; workspaceMembers: WorkspaceMember[];
  directMessages: DirectMessage[]; advertisementConfig: AdvertisementConfig | null;
  aiConversations: AIConversation[]; aiConversationMessages: AIConversationMessage[];
  communityMessages: { [key: string]: Post[] }; directMessagesByConv: { [key: string]: DirectMessage[] };
  messagePagination: { [key: string]: { hasMore: boolean; isLoading: boolean } };
  dmPagination: { [key: string]: { hasMore: boolean; isLoading: boolean } };
  onlineUsersCount: number; onlineUsers: User[]; activityFeed: ActivityFeedItem[];
  platformHotspots: { viewName: string; count: number }[]; isDMLoading: boolean;
  
  // Community specific data
  communityUsers: User[];
  communityUsersLoading: boolean;
  communityTotal: number;
  fetchCommunityUsers: (page: number, limit?: number) => Promise<void>;
  fetchFullUserProfile: (userId: string) => Promise<User | null>;
  fetchMasterclassDetails: (masterclassId: string) => Promise<Masterclass | null>;
  fetchAndMergeMissingUsers: (userIds: string[]) => Promise<void>;

  isLoading: boolean;
  loadCommunityMessages: (communityId: string, beforeTimestamp?: string) => Promise<void>;
  subscribeToCommunityUpdates: (communityId: string) => void;
  unsubscribeFromCommunityUpdates: (communityId: string) => void;
  loadDirectMessages: (otherUserId: string, loadMore?: boolean) => Promise<void>;
  markNotificationsAsRead: () => Promise<void>;
  saveMasterclass: (masterclass: Masterclass) => Promise<void>;
  deleteMasterclass: (id: string) => Promise<void>;
  applyToMasterclass: (application: { masterclass_id: string; user_id: string; motivation: string; }) => Promise<void>;
  updateMasterclassApplicants: (id: string, applicants: Omit<MasterclassApplicant, 'profile'>[]) => Promise<void>;
  saveCommunity: (community: Community) => Promise<void>;
  deleteCommunity: (id: string) => Promise<void>;
  joinCommunity: (communityId: string) => Promise<void>;
  leaveCommunity: (communityId: string) => Promise<void>;
  updateCommunityMembers: (id: string, members: CommunityMember[]) => Promise<void>;
  addPost: (content: string, communityId?: string | null) => Promise<void>;
  updatePost: (updatedPost: Post) => Promise<void>;
  updatePostReaction: (postId: string, reactions: Reaction[]) => Promise<void>;
  upvoteProject: (projectId: string, newUpvotes: number) => Promise<void>;
  publishArenaProject: (project: Omit<ArenaProject, 'id' | 'created_at'>) => Promise<void>;
  saveOpportunity: (opportunity: Opportunity) => Promise<void>;
  deleteOpportunity: (id: string) => Promise<void>;
  addRequirement: (requirementData: Omit<Requirement, 'id' | 'created_at' | 'interested_user_ids' | 'author_id'>) => Promise<void>;
  deleteRequirement: (requirementId: string) => Promise<void>;
  updateRequirements: (updatedRequirements: Requirement[]) => Promise<void>;
  savePlatformUpdate: (update: PlatformUpdate) => Promise<void>;
  deletePlatformUpdate: (id: string) => Promise<void>;
  saveTestimonial: (testimonial: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  saveArenaChallenge: (challenge: ArenaChallenge) => Promise<void>;
  deleteArenaChallenge: (id: string) => Promise<void>;
  savePrize: (prize: Partial<Prize>) => Promise<void>;
  deletePrize: (id: string) => Promise<void>;
  savePromoConfig: (config: FloatingPromoConfig & { enabled: boolean }) => Promise<void>;
  saveUiConfig: (config: typeof defaultConfig) => Promise<void>;
  saveMarqueeConfig: (config: MarqueeConfig) => Promise<void>;
  saveLearningResource: (resource: Partial<LearningResource>) => Promise<void>;
  deleteLearningResource: (id: string) => Promise<void>;
  saveBulkLearningResources: (resources: Partial<LearningResource>[]) => Promise<void>;
  updateArenaProjectStatus: (projectId: string, status: string) => Promise<void>;
  deleteArenaProject: (projectId: string) => Promise<void>;
  saveTeamTask: (task: Partial<TeamTask>) => Promise<void>;
  deleteTeamTask: (id: string) => Promise<void>;
  sendTeamChatMessage: (text: string) => Promise<void>;
  logWorkspaceActivity: (activity: Omit<WorkspaceActivity, 'id' | 'created_at' | 'workspace_id'>) => Promise<void>;
  addWorkspaceMember: (userId: string, role?: 'Admin' | 'Member') => Promise<void>;
  removeWorkspaceMember: (userId: string) => Promise<void>;
  sendDirectMessage: (receiverId: string, content: string, replyToId?: string | null) => Promise<DirectMessage | null>;
  updateDirectMessage: (message: DirectMessage) => Promise<void>;
  markConversationAsRead: (otherUserId: string) => Promise<void>;
  saveAdvertisementConfig: (config: AdvertisementConfig) => Promise<void>;
  createAiConversation: (systemInstruction: string) => Promise<string | null>;
  saveAiMessage: (message: Omit<AIConversationMessage, 'id' | 'created_at'>) => Promise<void>;
  deleteDirectMessage: (messageId: string) => Promise<void>;
  sendCommunityMessage: (communityId: string, content: string, replyToId?: string | null) => Promise<any>;
  deleteCommunityMessage: (messageId: string) => Promise<void>;
  typingStatus: { [channelId: string]: { [userId: string]: { name: string; timestamp: number } } };
  broadcastTyping: (channelId: string) => void;
  trackActivity: (view: View, contextId?: string | null) => Promise<void>;
  saveStartupBlueprint: (plan: ProjectPlan) => Promise<void>;
  fetchChallengeProgress: (challengeId: string) => Promise<ChallengeProgress | null>;
  saveChallengeProgress: (progress: Partial<ChallengeProgress> & { challenge_id: string }) => Promise<void>;
  isUserOnline: (userId: string) => boolean;
  triggerAiProactiveMessage: (message: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser, updateCurrentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isDMLoading, setIsDMLoading] = useState(true);

  // Data states
  const [masterclasses, setMasterclasses] = useState<Masterclass[]>([]);
  const [masterclassDetailsCache, setMasterclassDetailsCache] = useState<Record<string, Masterclass>>({});
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [arenaProjects, setArenaProjects] = useState<ArenaProject[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [arenaChallenges, setArenaChallenges] = useState<ArenaChallenge[]>([]);
  const [learningResources, setLearningResources] = useState<LearningResource[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [platformUpdates, setPlatformUpdates] = useState<PlatformUpdate[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [users, setUsers] = useState<User[]>([]); // Lightweight list for lookups
  const [featuredUsers, setFeaturedUsers] = useState<User[]>([]); // Featured users with bio for Hub
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [promoConfig, setPromoConfig] = useState<FloatingPromoConfig | null>(null);
  const [uiConfig, setUiConfig] = useState<typeof defaultConfig>(defaultConfig);
  const [marqueeConfig, setMarqueeConfig] = useState<MarqueeConfig | null>(null);
  const [advertisementConfig, setAdvertisementConfig] = useState<AdvertisementConfig | null>(null);
  
  // Community / Explore Data State
  const [communityUsers, setCommunityUsers] = useState<User[]>([]);
  const [communityUsersLoading, setCommunityUsersLoading] = useState(false);
  const [communityTotal, setCommunityTotal] = useState(0);
  const [communityCache, setCommunityCache] = useState<Record<number, CommunityUserCache>>({});

  // Derived/Aux states
  const [teamTasks, setTeamTasks] = useState<TeamTask[]>([]);
  const [teamChatMessages, setTeamChatMessages] = useState<TeamChatMessage[]>([]);
  const [workspaceActivities, setWorkspaceActivities] = useState<WorkspaceActivity[]>([]);
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>([]);
  const [aiConversations, setAiConversations] = useState<AIConversation[]>([]);
  const [aiConversationMessages, setAiConversationMessages] = useState<AIConversationMessage[]>([]);
  
  // Presence states
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  const [onlineUsersCount, setOnlineUsersCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const presenceChannelRef = useRef<RealtimeChannel | null>(null);

  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>([]);
  
  // Chat states
  const [communityMessages, setCommunityMessages] = useState<{ [key: string]: Post[] }>({});
  const [messagePagination, setMessagePagination] = useState<{ [key: string]: { hasMore: boolean; isLoading: boolean } }>({});
  const [directMessagesByConv, setDirectMessagesByConv] = useState<{ [convId: string]: DirectMessage[] }>({});
  const [dmPagination, setDmPagination] = useState<{ [convId: string]: { hasMore: boolean; isLoading: boolean } }>({});
  const [typingStatus, setTypingStatus] = useState<{ [channelId: string]: { [userId: string]: { name: string; timestamp: number } } }>({});
  const typingChannelRef = useRef<RealtimeChannel | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const communitySubscriptionsRef = useRef<{ [key: string]: RealtimeChannel }>({});

  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  const directMessages = useMemo(() => Object.values(directMessagesByConv).flat().sort((a: DirectMessage, b: DirectMessage) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()), [directMessagesByConv]);

  // Helper to check if user is online
  const isUserOnline = useCallback((userId: string) => {
      return onlineUserIds.has(userId);
  }, [onlineUserIds]);

  // Internal Helper: Fetch and merge missing users to prevent "Unknown User"
  const fetchAndMergeMissingUsers = useCallback(async (userIds: string[]) => {
      const uniqueIds = [...new Set(userIds)];
      if (uniqueIds.length === 0) return;
      
      const { data } = await supabase
          .from('profiles')
          .select('*')
          .in('id', uniqueIds);

      if (data && data.length > 0) {
           const newUsers = data.map((u: any) => ({
               ...u,
               username: u.username || '',
               full_name: u.full_name || 'New User',
               role: u.role || 'Student Founder',
               institution: u.institution || '', 
               degree: u.degree || '', 
               graduation_year: u.graduation_year || '', 
               skills: u.skills || '', 
               interests: u.interests || '', 
               is_admin: u.is_admin ?? false, 
               bio: u.bio || '', 
               profile_picture_url: u.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${u.full_name || 'U'}`, 
               location: u.location || '',
               xp: u.xp || 0, badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
           })) as User[];

           setUsers(prev => {
               const existingIds = new Set(prev.map(u => u.id));
               const unique = newUsers.filter(u => !existingIds.has(u.id));
               return unique.length > 0 ? [...prev, ...unique] : prev;
           });
      }
  }, []);

  // Presence Effect
  useEffect(() => {
    if (!currentUser) {
        if (presenceChannelRef.current) {
            supabase.removeChannel(presenceChannelRef.current);
            presenceChannelRef.current = null;
        }
        return;
    }

    if (!presenceChannelRef.current) {
        const channel = supabase.channel('online-users', {
            config: {
                presence: {
                    key: currentUser.id,
                },
            },
        });

        channel.on('presence', { event: 'sync' }, () => {
            const newState = channel.presenceState();
            const userIds = new Set(Object.keys(newState));
            setOnlineUserIds(userIds);
            setOnlineUsersCount(userIds.size);
        }).subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                await channel.track({
                    online_at: new Date().toISOString(),
                    user_id: currentUser.id,
                });
            }
        });

        presenceChannelRef.current = channel;
    }
  }, [currentUser]);

  useEffect(() => {
      if (users.length > 0 && onlineUserIds.size > 0) {
          const online = users.filter(u => onlineUserIds.has(u.id));
          setOnlineUsers(online);
      } else {
          setOnlineUsers([]);
      }
  }, [users, onlineUserIds]);

  // Real-time subscription for Direct Messages
  useEffect(() => {
      if (!currentUser) return;

      const handleDMPayload = (payload: any) => {
          const message = payload.new as DirectMessage;
          const otherUserId = message.sender_id === currentUser.id ? message.receiver_id : message.sender_id;
          const convId = getConversationId(currentUser.id, otherUserId);

          if (payload.eventType === 'INSERT') {
              // Ensure we have the user profile
              fetchAndMergeMissingUsers([message.sender_id, message.receiver_id]);

              setDirectMessagesByConv(prev => {
                  const currentMessages = prev[convId] || [];
                  if (currentMessages.some(m => m.id === message.id)) return prev;
                  return {
                      ...prev,
                      [convId]: [...currentMessages, message]
                  };
              });
          } else if (payload.eventType === 'UPDATE') {
              setDirectMessagesByConv(prev => {
                  const currentMessages = prev[convId] || [];
                  return {
                      ...prev,
                      [convId]: currentMessages.map(m => m.id === message.id ? message : m)
                  };
              });
          } else if (payload.eventType === 'DELETE') {
               setDirectMessagesByConv(prev => {
                  const currentMessages = prev[convId] || [];
                  return {
                      ...prev,
                      [convId]: currentMessages.filter(m => m.id !== payload.old.id)
                  };
              });
          }
      };

      const channel = supabase.channel(`dm_updates:${currentUser.id}`)
          .on('postgres_changes', {
              event: '*',
              schema: 'public',
              table: 'direct_messages',
              filter: `receiver_id=eq.${currentUser.id}`
          }, handleDMPayload)
          .on('postgres_changes', {
              event: '*',
              schema: 'public',
              table: 'direct_messages',
              filter: `sender_id=eq.${currentUser.id}`
          }, handleDMPayload)
          .subscribe();

      return () => {
          supabase.removeChannel(channel);
      };
  }, [currentUser, fetchAndMergeMissingUsers]);

  // Helper to safely fetch
  const safeFetch = async <T,>(fetcher: () => Promise<{ data: T | null; error: any }>, fallback: T): Promise<T> => {
      try {
          const { data, error } = await fetcher();
          if (error) throw error;
          return data || fallback;
      } catch (err) {
          console.error("Data Fetch Error:", err);
          return fallback;
      }
  };

  const fetchCommunityUsers = useCallback(async (page: number, limit: number = 20) => {
        setCommunityUsersLoading(true);
        // Strategy 3: Check Cache (5 min TTL)
        const cachedPage = communityCache[page];
        const TTL = 5 * 60 * 1000;
        
        if (cachedPage && (Date.now() - cachedPage.timestamp < TTL)) {
            if (page === 1) {
                setCommunityUsers(cachedPage.data);
            } else {
                setCommunityUsers(prev => {
                    const ids = new Set(prev.map(u => u.id));
                    const newUsers = cachedPage.data.filter(u => !ids.has(u.id));
                    return [...prev, ...newUsers];
                });
            }
            setCommunityUsersLoading(false);
            return;
        }

        const from = (page - 1) * limit;
        const to = from + limit - 1;

        // Strategy 2: Projections & Strategy 1: Pagination
        const { data, count, error } = await supabase
            .from('profiles')
            .select('id, username, full_name, profile_picture_url, bio, role, interests, skills', { count: 'exact' })
            .range(from, to)
            .order('last_active', { ascending: false, nullsFirst: false });

        if (error) {
            console.error("Error fetching community users:", error);
            setCommunityUsersLoading(false);
            return;
        }

        if (data) {
            const mappedUsers = data.map((u: any) => ({
                ...u,
                // defaults to satisfy User type
                email: '', institution: '', degree: '', graduation_year: '', is_admin: false, xp: 0,
                badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
            })) as User[];

            setCommunityCache(prev => ({
                ...prev,
                [page]: { data: mappedUsers, timestamp: Date.now() }
            }));

            if (page === 1) {
                setCommunityUsers(mappedUsers);
            } else {
                setCommunityUsers(prev => {
                    const ids = new Set(prev.map(u => u.id));
                    const newUsers = mappedUsers.filter(u => !ids.has(u.id));
                    return [...prev, ...newUsers];
                });
            }
            if (count !== null) setCommunityTotal(count);
        }
        setCommunityUsersLoading(false);
  }, [communityCache]);

  const fetchFullUserProfile = useCallback(async (userId: string): Promise<User | null> => {
        // First check if current global users has it (unlikely to have deep details now)
        // So always fetch fresh for profile page
        const { data, error } = await supabase
            .from('profiles')
            .select('*, startup:startups(*), blueprint:startup_blueprints!user_id(*), joined_communities:community_members(community_id), following:followers!follower_id(following_id), followers:followers!following_id(follower_id)')
            .eq('id', userId)
            .maybeSingle();

        if (error || !data) return null;

        // Handle potential array responses for joined tables
        const startupData = (data.startup && Array.isArray(data.startup)) ? (data.startup.length > 0 ? data.startup[0] : undefined) : data.startup;
        
        // Handle blueprint array or object
        let blueprintData = undefined;
        if (data.blueprint) {
            if (Array.isArray(data.blueprint)) {
                if (data.blueprint.length > 0) {
                    blueprintData = data.blueprint[0];
                }
            } else {
                blueprintData = data.blueprint;
            }
        }
        
        // Validate
        if (blueprintData && !blueprintData.blueprint_data) {
            blueprintData = undefined;
        }
        
        const finalStartupProfile = startupData ? {
            ...startupData,
            has_tech_team: startupData.has_tech_team ?? false,
            metrics: startupData.metrics || {}
        } : undefined;

        return {
            ...data,
            startup: finalStartupProfile,
            blueprint: blueprintData || undefined,
            joined_communities: data.joined_communities?.map((c: any) => c.community_id) || [],
            following: data.following?.map((f: any) => f.following_id) || [],
            followers: data.followers?.map((f: any) => f.follower_id) || [],
        } as User;
  }, []);

  const fetchMasterclassDetails = useCallback(async (masterclassId: string): Promise<Masterclass | null> => {
        // Check in-memory cache first
        if (masterclassDetailsCache[masterclassId]) {
            return masterclassDetailsCache[masterclassId];
        }

        // Fetch fresh data including nested applicants and profiles
        const { data, error } = await supabase
            .from('masterclasses')
            .select('*, applicants:masterclass_applicants(*, profile:profiles(*))')
            .eq('id', masterclassId)
            .maybeSingle();

        if (error || !data) {
            console.error("Error fetching masterclass details:", error);
            return null;
        }

        const processed = data as Masterclass;
        
        // Update cache
        setMasterclassDetailsCache(prev => ({ ...prev, [masterclassId]: processed }));
        
        return processed;
  }, [masterclassDetailsCache]);

  const fetchAllData = useCallback(async (options: { forceRefetch?: boolean } = {}) => {
        const userForNotifications = currentUserRef.current;

        if (!options.forceRefetch) {
            const cachedData = await getAppDataFromDB(CACHE_KEY);
            if (cachedData) {
                 setMasterclasses(cachedData.masterclasses || []);
                 setCommunities(cachedData.communities || []);
                 setPosts(cachedData.posts || []);
                 setArenaProjects(cachedData.arenaProjects || []);
                 setPrizes(cachedData.prizes || []);
                 setArenaChallenges(cachedData.arenaChallenges || []);
                 setLearningResources(cachedData.learningResources || []);
                 setRequirements(cachedData.requirements || []);
                 setOpportunities(cachedData.opportunities || []);
                 setPlatformUpdates(cachedData.platformUpdates || []);
                 setTestimonials(cachedData.testimonials || []);
                 setUsers(cachedData.users || []);
                 setFeaturedUsers(cachedData.featuredUsers || []); // Restore from cache
                 setPromoConfig(cachedData.promoConfig || null);
                 setUiConfig(cachedData.uiConfig || defaultConfig);
                 setMarqueeConfig(cachedData.marqueeConfig || null);
                 setAdvertisementConfig(cachedData.advertisementConfig || null);
                 setIsLoading(false);
            }
        }

        try {
            // Check Local UI Config Cache
            let cachedUiConfigData = null;
            const storedUiConfig = localStorage.getItem(UI_CONFIG_CACHE_KEY);
            if (storedUiConfig) {
                try {
                    const parsed = JSON.parse(storedUiConfig);
                    // Use cached data if it's within TTL
                    if (Date.now() - parsed.timestamp < UI_CONFIG_TTL) {
                        cachedUiConfigData = parsed.data;
                    }
                } catch(e) {
                    console.warn("Failed to parse cached UI config", e);
                }
            }

            // Check Local Requirements Cache
            let cachedRequirementsData = null;
            if (!options.forceRefetch) {
                const storedRequirements = localStorage.getItem(REQUIREMENTS_CACHE_KEY);
                if (storedRequirements) {
                    try {
                        const parsed = JSON.parse(storedRequirements);
                        if (Date.now() - parsed.timestamp < REQUIREMENTS_TTL) {
                            cachedRequirementsData = parsed.data;
                        }
                    } catch(e) {
                        console.warn("Failed to parse cached requirements", e);
                    }
                }
            }

            // Check Local Testimonials Cache
            let cachedTestimonialsData = null;
            if (!options.forceRefetch) {
                const storedTestimonials = localStorage.getItem(TESTIMONIALS_CACHE_KEY);
                if (storedTestimonials) {
                    try {
                        const parsed = JSON.parse(storedTestimonials);
                        if (Date.now() - parsed.timestamp < TESTIMONIALS_TTL) {
                            cachedTestimonialsData = parsed.data;
                        }
                    } catch(e) {
                        console.warn("Failed to parse cached testimonials", e);
                    }
                }
            }

            // Check Local Marquee Config Cache
            let cachedMarqueeConfigData = null;
            if (!options.forceRefetch) {
                const storedMarquee = localStorage.getItem(MARQUEE_CACHE_KEY);
                if (storedMarquee) {
                    try {
                        const parsed = JSON.parse(storedMarquee);
                        if (Date.now() - parsed.timestamp < MARQUEE_TTL) {
                            cachedMarqueeConfigData = parsed.data;
                        }
                    } catch(e) {
                        console.warn("Failed to parse cached marquee config", e);
                    }
                }
            }

            // Check Local Platform Updates Cache
            let cachedPlatformUpdatesData = null;
            if (!options.forceRefetch) {
                const storedUpdates = localStorage.getItem(PLATFORM_UPDATES_CACHE_KEY);
                if (storedUpdates) {
                    try {
                        const parsed = JSON.parse(storedUpdates);
                        if (Date.now() - parsed.timestamp < PLATFORM_UPDATES_TTL) {
                            cachedPlatformUpdatesData = parsed.data;
                        }
                    } catch(e) {
                        console.warn("Failed to parse cached platform updates", e);
                    }
                }
            }

            // BATCH 1: Lightweight Config & Static Content
            const [
                 prizesData, learningResourcesData, platformUpdatesData, testimonialsData,
                 promoConfigData, uiConfigDataResponse, marqueeConfigData, advertisementConfigData
            ] = await Promise.all([
                safeFetch(() => supabase.from('prizes').select('*'), []),
                safeFetch(() => supabase.from('learning_resources').select('*'), []),
                // Use cached if available
                cachedPlatformUpdatesData
                    ? Promise.resolve(cachedPlatformUpdatesData)
                    : safeFetch(() => supabase.from('platform_updates').select('*'), []),
                // Use cached if available
                cachedTestimonialsData 
                    ? Promise.resolve(cachedTestimonialsData) 
                    : safeFetch(() => supabase.from('testimonials').select('*'), []),
                safeFetch(() => supabase.from('floating_promo_config').select('*').limit(1).maybeSingle(), null),
                // Use cached UI config if available, otherwise fetch from DB
                cachedUiConfigData 
                    ? Promise.resolve(cachedUiConfigData) 
                    : safeFetch(() => supabase.from('ui_config').select('config_data').eq('id', 1).maybeSingle(), null),
                // Use cached if available
                cachedMarqueeConfigData
                    ? Promise.resolve(cachedMarqueeConfigData)
                    : safeFetch(() => supabase.from('marquee_config').select('*').maybeSingle(), null),
                safeFetch(() => supabase.from('advertisement_config').select('*').eq('id', 1).maybeSingle(), null),
            ]);

            // If we fetched new data (and didn't have cache), cache them
            if (!cachedUiConfigData && uiConfigDataResponse) updateLocalStorageCache(UI_CONFIG_CACHE_KEY, uiConfigDataResponse);
            if (!cachedTestimonialsData && testimonialsData) updateLocalStorageCache(TESTIMONIALS_CACHE_KEY, testimonialsData);
            if (!cachedPlatformUpdatesData && platformUpdatesData) updateLocalStorageCache(PLATFORM_UPDATES_CACHE_KEY, platformUpdatesData);
            if (!cachedMarqueeConfigData && marqueeConfigData) updateLocalStorageCache(MARQUEE_CACHE_KEY, marqueeConfigData);

            // BATCH 2: Core Data (Communities, Masterclasses, Challenges, etc.)
            const [
                 masterclassesData, communitiesData, arenaProjectsData,
                 arenaChallengesData, requirementsDataResponse, opportunitiesData
            ] = await Promise.all([
                // Always fetch fresh masterclasses for realtime updates
                safeFetch(() => supabase.from('masterclasses').select('*, applicants:masterclass_applicants(*, profile:profiles(*))'), []),
                safeFetch(() => supabase.from('communities').select('*, members:community_members(*)'), []),
                safeFetch(() => supabase.from('arena_projects').select('*').limit(100), []), // Added limit
                safeFetch(() => supabase.from('challenges').select('*').order('created_at', { ascending: false }), []),
                // Use cached Requirements if available
                cachedRequirementsData
                    ? Promise.resolve(null)
                    : safeFetch(() => supabase.from('requirements').select('id, title, description, tags, author_id, created_at, expires_at, requirement_interests(user_id)'), []),
                safeFetch(() => supabase.from('opportunities').select('*'), []),
            ]);

            // BATCH 3: Heavy User Data (LIGHTWEIGHT VERSION NOW) & Feed & Featured
            const [
                 usersData,
                 usersDataForFeed, projectsDataForFeed,
                 postsData,
                 directMessagesData,
                 featuredUsersData // New fetch result
            ] = await Promise.all([
                // CHANGED: Only fetching essential lookup fields for global user list. No joins.
                // ADDED bio and interests to global list for better search
                safeFetch(() => supabase.from('profiles').select('id, full_name, username, profile_picture_url, role, xp, skills, is_admin, bio, interests').limit(1000), []), 
                safeFetch(() => supabase.from('profiles').select('id, full_name, created_at').order('created_at', { ascending: false }).limit(5), []),
                safeFetch(() => supabase.from('arena_projects').select('id, title, created_at, author_id').order('created_at', { ascending: false }).limit(5), []),
                safeFetch(() => supabase.from('posts').select('*, comments(*), reactions(*)').order('created_at', { ascending: false }).limit(100), []), // Added limit
                safeFetch(() => userForNotifications ? supabase.from('direct_messages').select('*').or(`sender_id.eq.${userForNotifications.id},receiver_id.eq.${userForNotifications.id}`).order('created_at', { ascending: true }) : Promise.resolve({ data: [], error: null }), []),
                // Fetch Featured Users with BIO
                safeFetch(() => supabase.from('profiles').select('id, full_name, username, profile_picture_url, role, xp, skills, interests, bio').in('role', ['Student Founder', 'founder']).limit(8).order('last_active', { ascending: false }), []),
            ]);
            
            if (userForNotifications) {
                const { data: notifs } = await supabase.from('notifications').select('*').eq('user_id', userForNotifications.id).order('created_at', { ascending: false });
                setNotifications(notifs || []);
            }

            const userActivities: ActivityFeedItem[] = ((usersDataForFeed as any[]) || []).map((user: any) => ({ id: `user-${user.id}`, type: 'new_user', text: `${user.full_name} just joined the platform.`, timestamp: user.created_at, user_id: user.id }));
            const projectActivities: ActivityFeedItem[] = ((projectsDataForFeed as any[]) || []).map((project: any) => ({ id: `project-${project.id}`, type: 'new_project', text: `launched a new project: ${project.title}`, timestamp: project.created_at, user_id: project.author_id }));
            const initialFeed = [...userActivities, ...projectActivities].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10);
            setActivityFeed(initialFeed);

            const processedUsers = (usersData || []).map((user: any) => {
                 return {
                     ...user,
                     username: user.username || '',
                     full_name: user.full_name || 'New User',
                     role: user.role || 'Student Founder',
                     // Fillers for fields not fetched in light version
                     institution: '',
                     degree: '',
                     graduation_year: '',
                     skills: user.skills || '',
                     interests: user.interests || '',
                     is_admin: user.is_admin ?? false,
                     bio: user.bio || '', // Ensure bio is populated if available
                     profile_picture_url: user.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${user.full_name || 'U'}`,
                     location: '',
                     startup: undefined,
                     blueprint: undefined,
                     joined_communities: [],
                     following: [],
                     followers: [],
                 };
             }) as User[];
             
             // Process Featured Users
             const processedFeaturedUsers = (featuredUsersData || []).map((user: any) => ({
                 ...user,
                 username: user.username || '',
                 full_name: user.full_name || 'Founder',
                 role: user.role || 'Student Founder',
                 bio: user.bio || '', // Ensure bio is present
                 skills: user.skills || '',
                 interests: user.interests || '',
                 profile_picture_url: user.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${user.full_name || 'U'}`,
                 // Defaults for unused fields in card
                 email: '', institution: '', degree: '', graduation_year: '', is_admin: false, xp: user.xp || 0,
                 badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
             })) as User[];
             
             // Process Requirements
             let finalRequirements = [];
             if (cachedRequirementsData) {
                 finalRequirements = cachedRequirementsData;
             } else {
                 const now = new Date();
                 finalRequirements = (requirementsDataResponse || [])
                    .map((req: any) => ({ 
                        ...req, 
                        interested_user_ids: (req.requirement_interests || []).map((i: any) => i.user_id) 
                    }))
                    .filter((req: any) => {
                        if (!req.expires_at) return true; 
                        return new Date(req.expires_at) > now;
                    });
                 
                 // Cache the processed data
                 updateLocalStorageCache(REQUIREMENTS_CACHE_KEY, finalRequirements);
             }
             
             const uiConfigData = uiConfigDataResponse;
             const finalUiConfig = uiConfigData ? { ...defaultConfig, ...(uiConfigData as any).config_data, featureFlags: {...defaultConfig.featureFlags, ...((uiConfigData as any).config_data?.featureFlags || {})}} : defaultConfig;
             const finalAdConfig = advertisementConfigData ? { enabled: (advertisementConfigData as any).enabled, interval: (advertisementConfigData as any).interval, ads: (advertisementConfigData as any).ads || [] } : null;

             // Process DMs into conversations
             if (userForNotifications && Array.isArray(directMessagesData)) {
                const dms = directMessagesData as DirectMessage[];
                const dmsByConv: { [key: string]: DirectMessage[] } = {};
                
                // Identify all partners in conversations
                const partnerIds = new Set<string>();
                
                dms.forEach(msg => {
                    const otherId = msg.sender_id === userForNotifications.id ? msg.receiver_id : msg.sender_id;
                    partnerIds.add(otherId);
                    
                    const convId = getConversationId(userForNotifications.id, otherId);
                    if (!dmsByConv[convId]) dmsByConv[convId] = [];
                    dmsByConv[convId].push(msg);
                });
                
                // Fetch Missing Users for Inbox
                const loadedIds = new Set(processedUsers.map(u => u.id));
                const missingIds = [...partnerIds].filter(id => !loadedIds.has(id));
                
                if (missingIds.length > 0) {
                    const { data: missingData } = await supabase
                        .from('profiles')
                        .select('id, full_name, username, profile_picture_url, role, xp, skills, is_admin')
                        .in('id', missingIds);
                    
                    if (missingData) {
                        const processedMissing = missingData.map((u: any) => ({
                             ...u,
                             username: u.username || '',
                             full_name: u.full_name || 'New User',
                             role: u.role || 'Student Founder',
                             institution: '', degree: '', graduation_year: '', skills: u.skills || '', interests: '', 
                             is_admin: u.is_admin ?? false, bio: '', profile_picture_url: u.profile_picture_url || `https://api.dicebear.com/8.x/initials/svg?seed=${u.full_name || 'U'}`, location: '',
                             xp: u.xp || 0, badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
                        })) as User[];
                        processedUsers.push(...processedMissing);
                    }
                }

                setDirectMessagesByConv(dmsByConv);
            }
            setIsDMLoading(false);

             setMasterclasses(masterclassesData as Masterclass[]);
             setCommunities(communitiesData as Community[]);
             setPosts(postsData as Post[]);
             setArenaProjects(arenaProjectsData as ArenaProject[]);
             setPrizes(prizesData as Prize[]);
             setArenaChallenges(arenaChallengesData as ArenaChallenge[]);
             setLearningResources(learningResourcesData as LearningResource[]);
             setRequirements(finalRequirements as Requirement[]);
             setOpportunities(opportunitiesData as Opportunity[]);
             setPlatformUpdates(platformUpdatesData as PlatformUpdate[]);
             setTestimonials(testimonialsData as Testimonial[]);
             setUsers(processedUsers);
             setFeaturedUsers(processedFeaturedUsers); // Set state
             setPromoConfig(promoConfigData as any);
             setUiConfig(finalUiConfig);
             setMarqueeConfig(marqueeConfigData as MarqueeConfig);
             setAdvertisementConfig(finalAdConfig);

             const cachePayload = { 
                 masterclasses: masterclassesData, communities: communitiesData, posts: postsData, arenaProjects: arenaProjectsData, 
                 prizes: prizesData, arenaChallenges: arenaChallengesData, learningResources: learningResourcesData, 
                 requirements: finalRequirements, opportunities: opportunitiesData, platformUpdates: platformUpdatesData, 
                 testimonials: testimonialsData, users: processedUsers, featuredUsers: processedFeaturedUsers, promoConfig: promoConfigData, 
                 uiConfig: finalUiConfig, marqueeConfig: marqueeConfigData, advertisementConfig: finalAdConfig 
             };
             saveAppDataToDB(CACHE_KEY, cachePayload);
             localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
             
        } catch (e) {
            console.error("Unexpected error during data fetch:", e);
        } finally {
            setIsLoading(false);
        }

  }, []);

  // Real-time updates for cached entities to ensure fresh data without API refetch
  useEffect(() => {
      const channel = supabase.channel('global-cached-entities')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'masterclasses' }, payload => {
              setMasterclasses(prev => {
                  let updated = [...prev];
                  if (payload.eventType === 'INSERT') {
                      updated.push({ ...payload.new, applicants: [] } as Masterclass);
                  } else if (payload.eventType === 'UPDATE') {
                      // Preserve applicants when updating masterclass details
                      updated = updated.map(m => m.id === payload.new.id ? { ...m, ...payload.new, applicants: m.applicants } : m);
                  } else if (payload.eventType === 'DELETE') {
                      updated = updated.filter(m => m.id !== payload.old.id);
                  }
                  return updated;
              });
          })
          .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'masterclass_applicants' }, payload => {
              setMasterclasses(prev => {
                  const updated = prev.map(mc => {
                      if (mc.id === payload.new.masterclass_id) {
                          const applicants = (mc.applicants || []).map(a => 
                              a.user_id === payload.new.user_id ? { ...a, ...payload.new } : a
                          );
                          return { ...mc, applicants };
                      }
                      return mc;
                  });
                  return updated;
              });
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'marquee_config' }, payload => {
               if (payload.eventType === 'DELETE') {
                   setMarqueeConfig(null);
                   updateLocalStorageCache(MARQUEE_CACHE_KEY, null);
               } else {
                   const newConfig = payload.new as MarqueeConfig;
                   setMarqueeConfig(newConfig);
                   updateLocalStorageCache(MARQUEE_CACHE_KEY, newConfig);
               }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'platform_updates' }, payload => {
              setPlatformUpdates(prev => {
                  let updated = [...prev];
                  if (payload.eventType === 'INSERT') {
                      updated = [payload.new as PlatformUpdate, ...updated];
                  } else if (payload.eventType === 'UPDATE') {
                      updated = updated.map(u => u.id === payload.new.id ? payload.new as PlatformUpdate : u);
                  } else if (payload.eventType === 'DELETE') {
                      updated = updated.filter(u => u.id !== payload.old.id);
                  }
                  // Sort by timestamp desc
                  updated.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
                  
                  updateLocalStorageCache(PLATFORM_UPDATES_CACHE_KEY, updated);
                  return updated;
              });
          })
          .subscribe();

      return () => {
          supabase.removeChannel(channel);
      };
  }, []);

  const trackActivity = useCallback(async (view: View, contextId: string | null = null) => {
    if (!currentUser) return;
    const viewName = view.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
    const activity = { view, viewName, contextId, timestamp: new Date().toISOString() };
    try {
        await supabase.from('profiles').update({ last_active: new Date().toISOString(), activity }).eq('id', currentUser.id);
    } catch (e) { console.error(e); }
  }, [currentUser]);

  const broadcastTyping = useCallback((channelId: string) => {
    if (typingChannelRef.current && currentUser) {
        typingChannelRef.current.track({ is_typing: true, typing_in: channelId, name: currentUser.full_name });
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = window.setTimeout(() => { typingChannelRef.current?.track({ is_typing: false }); typingTimeoutRef.current = null; }, 3000);
    }
  }, [currentUser]);

  const platformHotspots = useMemo(() => {
    if (!onlineUsers || onlineUsers.length === 0) return [];
    const hotspots = onlineUsers.reduce((acc, user) => {
        if (user.activity?.viewName) { acc[user.activity.viewName] = (acc[user.activity.viewName] || 0) + 1; }
        return acc;
    }, {} as Record<string, number>);
    return Object.entries(hotspots).map(([viewName, count]) => ({ viewName, count })).sort((a: any, b: any) => b.count - a.count);
  }, [onlineUsers]);

    // --- IMPLEMENTATIONS ---

    const loadCommunityMessages = useCallback(async (communityId: string, beforeTimestamp?: string) => {
        
        // Initial Load: Try Cache First
        if (!beforeTimestamp) {
            const cached = getCachedMessages(communityId);
            if (cached) {
                setCommunityMessages(prev => ({ ...prev, [communityId]: cached }));
            }
        }

        setMessagePagination(prev => ({ ...prev, [communityId]: { ...prev[communityId], isLoading: true } }));

        let query = supabase
            .from('posts')
            .select('*, comments(*), reactions(*)')
            .eq('community_id', communityId)
            .order('created_at', { ascending: false })
            .limit(50); 

        if (beforeTimestamp) {
            query = query.lt('created_at', beforeTimestamp);
        }

        const { data, error } = await query;
        
        if (data) {
             const fetchedMessages = data.reverse() as Post[]; 
             // Polyfill timestamp if needed for consistency
             const processedMessages = fetchedMessages.map(m => ({...m, timestamp: m.timestamp || new Date(m.created_at).toLocaleString()}));
             
             // Ensure authors are loaded to prevent "Unknown User"
             const authorIds = [...new Set(processedMessages.map(m => m.author_id))];
             fetchAndMergeMissingUsers(authorIds);

             setCommunityMessages(prev => {
                 const current = prev[communityId] || [];
                 if (beforeTimestamp) {
                     // Loading older messages: Prepend
                     // Dedup at boundary
                     const currentIds = new Set(current.map(m => m.id));
                     const uniqueFetched = processedMessages.filter(m => !currentIds.has(m.id));
                     return { ...prev, [communityId]: [...uniqueFetched, ...current] };
                 } else {
                     // Initial Load
                     if (current.length === 0) {
                         cacheMessages(communityId, processedMessages);
                         return { ...prev, [communityId]: processedMessages };
                     }

                     const latestFetched = processedMessages[processedMessages.length - 1];
                     const latestFetchedTime = latestFetched ? new Date(latestFetched.created_at).getTime() : 0;
                     
                     // Keep existing messages that are newer than what we fetched
                     const newerLocalMessages = current.filter(m => new Date(m.created_at).getTime() > latestFetchedTime);
                     
                     // Dedup newer local messages against fetched (just in case of clock skew or race)
                     const fetchedIds = new Set(processedMessages.map(m => m.id));
                     const uniqueNewer = newerLocalMessages.filter(m => !fetchedIds.has(m.id));
                     
                     const combined = [...processedMessages, ...uniqueNewer];
                     cacheMessages(communityId, combined);
                     return { ...prev, [communityId]: combined };
                 }
             });

             setMessagePagination(prev => ({ 
                 ...prev, 
                 [communityId]: { 
                     hasMore: data.length === 50, 
                     isLoading: false 
                 } 
             }));
        } else {
             setMessagePagination(prev => ({ ...prev, [communityId]: { ...prev[communityId], isLoading: false } }));
        }
    }, [fetchAndMergeMissingUsers]);

    const subscribeToCommunityUpdates = useCallback((communityId: string) => {
        if (communitySubscriptionsRef.current[communityId]) return; // Already subscribed

        const channel = supabase.channel(`community_chat:${communityId}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts', filter: `community_id=eq.${communityId}` }, (payload) => {
                const newPost = {
                    ...payload.new,
                    comments: [], // Initialize empty comments for new post
                    reactions: [], // Initialize empty reactions for new post
                    timestamp: new Date(payload.new.created_at).toLocaleString() // Polyfill
                } as Post;
                
                // Ensure we have the profile of the new sender
                fetchAndMergeMissingUsers([newPost.author_id]);
                
                setCommunityMessages(prev => {
                    const current = prev[communityId] || [];
                    // Dedup based on ID just in case
                    if (current.some(p => p.id === newPost.id)) return prev;
                    // Append to the end as chat is usually chronological bottom-heavy in render, 
                    // but we store oldest-to-newest in state for the scroll logic.
                    return { ...prev, [communityId]: [...current, newPost] };
                });
            })
            .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'posts', filter: `community_id=eq.${communityId}` }, (payload) => {
                 setCommunityMessages(prev => {
                    const current = prev[communityId] || [];
                    return { ...prev, [communityId]: current.filter(p => p.id !== payload.old.id) };
                 });
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'posts', filter: `community_id=eq.${communityId}` }, (payload) => {
                 setCommunityMessages(prev => {
                    const current = prev[communityId] || [];
                    const updatedPost = payload.new as Post;
                    return { ...prev, [communityId]: current.map(p => p.id === updatedPost.id ? { ...p, ...updatedPost } : p) };
                 });
            })
            .subscribe();

        communitySubscriptionsRef.current[communityId] = channel;
    }, [fetchAndMergeMissingUsers]);

    const unsubscribeFromCommunityUpdates = useCallback((communityId: string) => {
        const channel = communitySubscriptionsRef.current[communityId];
        if (channel) {
            supabase.removeChannel(channel);
            delete communitySubscriptionsRef.current[communityId];
        }
    }, []);

    const loadDirectMessages = useCallback(async (otherUserId: string, loadMore = false) => {
        if (!currentUser) return;
        setIsDMLoading(true);
        const { data, error } = await supabase
            .from('direct_messages')
            .select('*')
            .or(`and(sender_id.eq.${currentUser.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUser.id})`)
            .order('created_at', { ascending: true });

        if (data) {
            const convId = getConversationId(currentUser.id, otherUserId);
            // Ensure partner profile is loaded
            fetchAndMergeMissingUsers([otherUserId]);
            setDirectMessagesByConv(prev => ({ ...prev, [convId]: data as DirectMessage[] }));
        }
        setIsDMLoading(false);
    }, [currentUser, fetchAndMergeMissingUsers]);

    const sendDirectMessage = async (receiverId: string, content: string, replyToId: string | null = null) => {
        if (!currentUser) return null;
        // The message is inserted, and the realtime subscription will handle updating the state for robustness
        const { data, error } = await supabase
            .from('direct_messages')
            .insert({ sender_id: currentUser.id, receiver_id: receiverId, content, reply_to: replyToId })
            .select()
            .single();
        
        if (data) return data as DirectMessage;
        return null;
    };

    const applyToMasterclass = async (application: { masterclass_id: string; user_id: string; motivation: string; }) => {
         const { error } = await supabase.from('masterclass_applicants').insert({
             masterclass_id: application.masterclass_id,
             user_id: application.user_id,
             motivation: application.motivation,
             status: 'Pending',
             applied_at: new Date().toISOString()
         });
         if (error) throw error;
         
         // Optimistic update
         setMasterclasses(prev => {
             const updated = prev.map(mc => {
                 if (mc.id === application.masterclass_id) {
                     const newApplicant = {
                         user_id: application.user_id,
                         motivation: application.motivation,
                         status: 'Pending' as const,
                         applied_at: new Date().toISOString(),
                         profile: currentUser!
                     };
                     return { ...mc, applicants: [...(mc.applicants || []), newApplicant] };
                 }
                 return mc;
             });
             return updated;
         });
    };

    const saveMasterclass = async (masterclass: Masterclass) => {
        const { applicants, created_at, ...dataToSave } = masterclass;
        if (!dataToSave.id) delete (dataToSave as any).id; 
        
        const { data, error } = await supabase.from('masterclasses').upsert(dataToSave).select().single();
        if (error) throw error;
        
        setMasterclasses(prev => {
            const exists = prev.find(m => m.id === data.id);
            const updated = exists ? prev.map(m => m.id === data.id ? { ...m, ...data } : m) : [...prev, { ...data, applicants: [] }];
            return updated;
        });
    };

    const deleteMasterclass = async (id: string) => {
        const { error } = await supabase.from('masterclasses').delete().eq('id', id);
        if (error) throw error;
        setMasterclasses(prev => {
            const updated = prev.filter(m => m.id !== id);
            return updated;
        });
    };

    const updateMasterclassApplicants = async (id: string, applicants: Omit<MasterclassApplicant, 'profile'>[]) => {
         for (const app of applicants) {
             await supabase.from('masterclass_applicants')
                .update({ status: app.status })
                .match({ masterclass_id: id, user_id: app.user_id });
         }
         const { data } = await supabase.from('masterclass_applicants').select('*, profile:profiles(*)').eq('masterclass_id', id);
         if (data) {
             setMasterclasses(prev => {
                 const updated = prev.map(mc => mc.id === id ? { ...mc, applicants: data as any } : mc);
                 return updated;
             });
         }
    };

    const saveCommunity = async (community: Community) => {
         const { members, ...dataToSave } = community;
         if (!dataToSave.id) delete (dataToSave as any).id;
         const { data, error } = await supabase.from('communities').upsert(dataToSave).select().single();
         if (error) throw error;
         setCommunities(prev => {
             const exists = prev.find(c => c.id === data.id);
             if (exists) return prev.map(c => c.id === data.id ? { ...c, ...data } : c);
             return [...prev, { ...data, members: [] }];
         });
    };

    const deleteCommunity = async (id: string) => {
        const { error } = await supabase.from('communities').delete().eq('id', id);
        if (error) throw error;
        setCommunities(prev => prev.filter(c => c.id !== id));
    };

    const joinCommunity = async (communityId: string) => {
        if (!currentUser) return;
        const { error } = await supabase.from('community_members').insert({ community_id: communityId, user_id: currentUser.id, role: 'Member' });
        if (error) throw error;
        setCommunities(prev => prev.map(c => c.id === communityId ? { ...c, members: [...c.members, { user_id: currentUser.id, role: 'Member' }] } : c));
    };

    const leaveCommunity = async (communityId: string) => {
        if (!currentUser) return;
        const { error } = await supabase.from('community_members').delete().match({ community_id: communityId, user_id: currentUser.id });
        if (error) throw error;
        setCommunities(prev => prev.map(c => c.id === communityId ? { ...c, members: c.members.filter(m => m.user_id !== currentUser.id) } : c));
    };

    const updateCommunityMembers = async (id: string, members: CommunityMember[]) => {
        for (const m of members) {
             const { error } = await supabase.from('community_members').upsert({ community_id: id, user_id: m.user_id, role: m.role });
             if (error) console.error(error);
        }
         const { data } = await supabase.from('community_members').select('*').eq('community_id', id);
         if (data) {
             setCommunities(prev => prev.map(c => c.id === id ? { ...c, members: data as CommunityMember[] } : c));
         }
    };

    const addPost = async (content: string, communityId?: string | null) => {
        if (!currentUser) return;
        const { data, error } = await supabase.from('posts').insert({
            author_id: currentUser.id, content, community_id: communityId, status: 'published'
        }).select().single();
        if (error) throw error;
        if (data) setPosts(prev => [data as Post, ...prev]);
    };

    const updatePost = async (updatedPost: Post) => {
        const { comments, reactions, ...postData } = updatedPost;
        const { error } = await supabase.from('posts').update(postData).eq('id', updatedPost.id);
        if (error) throw error;
        setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
    };

    const updatePostReaction = async (postId: string, reactions: Reaction[]) => {
        if (!currentUser) return;
        const myReactions = reactions.filter(r => r.user_id === currentUser.id);
        
        const { error: delError } = await supabase.from('reactions').delete().match({ post_id: postId, user_id: currentUser.id });
        if (delError) throw delError;

        if (myReactions.length > 0) {
            const { error: insError } = await supabase.from('reactions').insert(myReactions.map(r => ({ post_id: postId, user_id: currentUser.id, emoji: r.emoji })));
            if (insError) throw insError;
        }
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, reactions } : p));
    };

    const upvoteProject = async (projectId: string, newUpvotes: number) => {
        if (!currentUser) return;
        await supabase.from('arena_projects').update({ upvotes: newUpvotes }).eq('id', projectId);
        
        const hasUpvoted = currentUser.upvoted_projects?.includes(projectId);
        let newUpvotedList = currentUser.upvoted_projects || [];
        
        if (hasUpvoted) {
             newUpvotedList = newUpvotedList.filter(id => id !== projectId);
        } else {
             newUpvotedList = [...newUpvotedList, projectId];
        }
        
        await supabase.from('profiles').update({ upvoted_projects: newUpvotedList }).eq('id', currentUser.id);
        setArenaProjects(prev => prev.map(p => p.id === projectId ? { ...p, upvotes: newUpvotes } : p));
    };

    const publishArenaProject = async (project: Omit<ArenaProject, 'id' | 'created_at'>) => {
         const { data, error } = await supabase.from('arena_projects').insert(project).select().single();
         if (error) throw error;
         setArenaProjects(prev => [data as ArenaProject, ...prev]);
    };

    const saveOpportunity = async (opportunity: Opportunity) => {
         const { id, created_at, ...dataToSave } = opportunity;
         const { data, error } = await supabase.from('opportunities').upsert(id ? opportunity : dataToSave).select().single();
         if (error) throw error;
         setOpportunities(prev => {
            const exists = prev.find(o => o.id === data.id);
            return exists ? prev.map(o => o.id === data.id ? data : o) : [data, ...prev];
         });
    };

    const deleteOpportunity = async (id: string) => {
        await supabase.from('opportunities').delete().eq('id', id);
        setOpportunities(prev => prev.filter(o => o.id !== id));
    };

    const addRequirement = async (requirementData: Omit<Requirement, 'id' | 'created_at' | 'interested_user_ids' | 'author_id'>) => {
        if (!currentUser) return;
        const { data, error } = await supabase.from('requirements').insert({
            ...requirementData,
            author_id: currentUser.id,
        }).select().single();
        if (error) throw error;
        const newRequirement = { ...data, interested_user_ids: [] };
        
        setRequirements(prev => {
            const updated = [newRequirement as Requirement, ...prev];
            updateLocalStorageCache(REQUIREMENTS_CACHE_KEY, updated);
            return updated;
        });
    };

    const deleteRequirement = async (id: string) => {
         await supabase.from('requirements').delete().eq('id', id);
         setRequirements(prev => {
             const updated = prev.filter(r => r.id !== id);
             updateLocalStorageCache(REQUIREMENTS_CACHE_KEY, updated);
             return updated;
         });
    };

    const updateRequirements = async (updatedRequirements: Requirement[]) => {
    };

    const savePlatformUpdate = async (update: PlatformUpdate) => {
        const { data, error } = await supabase.from('platform_updates').upsert(update).select().single();
        if (error) throw error;
        setPlatformUpdates(prev => {
             const exists = prev.find(u => u.id === data.id);
             const updated = exists ? prev.map(u => u.id === data.id ? data : u) : [data, ...prev];
             updateLocalStorageCache(PLATFORM_UPDATES_CACHE_KEY, updated);
             return updated;
        });
    };

    const deletePlatformUpdate = async (id: string) => {
        await supabase.from('platform_updates').delete().eq('id', id);
        setPlatformUpdates(prev => {
            const updated = prev.filter(u => u.id !== id);
            updateLocalStorageCache(PLATFORM_UPDATES_CACHE_KEY, updated);
            return updated;
        });
    };

    const saveTestimonial = async (testimonial: Testimonial) => {
        const { data, error } = await supabase.from('testimonials').upsert(testimonial).select().single();
         if (error) throw error;
         setTestimonials(prev => {
             const exists = prev.find(t => t.id === data.id);
             const updated = exists ? prev.map(t => t.id === data.id ? data : t) : [data, ...prev];
             // Update Cache
             updateLocalStorageCache(TESTIMONIALS_CACHE_KEY, updated);
             return updated;
        });
    };

    const deleteTestimonial = async (id: string) => {
         await supabase.from('testimonials').delete().eq('id', id);
         setTestimonials(prev => {
             const updated = prev.filter(t => t.id !== id);
             // Update Cache
             updateLocalStorageCache(TESTIMONIALS_CACHE_KEY, updated);
             return updated;
         });
    };

    const saveArenaChallenge = async (challenge: ArenaChallenge) => {
         const { id, ...dataToSave } = challenge;
         const payload = id ? challenge : dataToSave;
         const { data, error } = await supabase.from('challenges').upsert(payload).select().single();
         if (error) throw error;
         setArenaChallenges(prev => {
             const exists = prev.find(c => c.id === data.id);
             return exists ? prev.map(c => c.id === data.id ? data : c) : [data, ...prev];
         });
    };

    const deleteArenaChallenge = async (id: string) => {
         await supabase.from('challenges').delete().eq('id', id);
         setArenaChallenges(prev => prev.filter(c => c.id !== id));
    };

    const savePrize = async (prize: Partial<Prize>) => {
         const { data, error } = await supabase.from('prizes').upsert(prize).select().single();
         if (error) throw error;
         setPrizes(prev => {
             const exists = prev.find(p => p.id === data.id);
             return exists ? prev.map(p => p.id === data.id ? data : p) : [data, ...prev];
         });
    };

    const deletePrize = async (id: string) => {
         await supabase.from('prizes').delete().eq('id', id);
         setPrizes(prev => prev.filter(p => p.id !== id));
    };

    const savePromoConfig = async (config: FloatingPromoConfig & { enabled: boolean }) => {
         if (!config.enabled) {
             await supabase.from('floating_promo_config').delete().neq('id', 0); 
             setPromoConfig(null);
         } else {
             const { data, error } = await supabase.from('floating_promo_config').upsert({ ...config, id: 1 }).select().single();
             if (error) throw error;
             setPromoConfig(data);
         }
    };

    const saveUiConfig = async (config: typeof defaultConfig) => {
         const { data, error } = await supabase.from('ui_config').upsert({ id: 1, config_data: config }).select().single();
         if (error) throw error;
         setUiConfig(config);
         
         // Update Browser Cache
         updateLocalStorageCache(UI_CONFIG_CACHE_KEY, { config_data: config });
    };

    const saveMarqueeConfig = async (config: MarqueeConfig) => {
         if (!config.enabled) {
              await supabase.from('marquee_config').delete().neq('id', 0);
              setMarqueeConfig(null);
              updateLocalStorageCache(MARQUEE_CACHE_KEY, null);
         } else {
              const { data, error } = await supabase.from('marquee_config').upsert({ ...config, id: 1 }).select().single();
              if (error) throw error;
              setMarqueeConfig(data);
              updateLocalStorageCache(MARQUEE_CACHE_KEY, data);
         }
    };

    const saveLearningResource = async (resource: Partial<LearningResource>) => {
         const { data, error } = await supabase.from('learning_resources').upsert(resource).select().single();
         if (error) throw error;
         setLearningResources(prev => {
             const exists = prev.find(r => r.id === data.id);
             return exists ? prev.map(r => r.id === data.id ? data : r) : [data, ...prev];
         });
    };

    const deleteLearningResource = async (id: string) => {
         await supabase.from('learning_resources').delete().eq('id', id);
         setLearningResources(prev => prev.filter(r => r.id !== id));
    };

    const saveBulkLearningResources = async (resources: Partial<LearningResource>[]) => {
         const { data, error } = await supabase.from('learning_resources').insert(resources).select();
         if (error) throw error;
         if (data) setLearningResources(prev => [...data, ...prev]);
    };

    const updateArenaProjectStatus = async (projectId: string, status: string) => {
         const { error } = await supabase.from('arena_projects').update({ status }).eq('id', projectId);
         if (error) throw error;
         setArenaProjects(prev => prev.map(p => p.id === projectId ? { ...p, status: status as any } : p));
    };

    const deleteArenaProject = async (projectId: string) => {
         await supabase.from('arena_projects').delete().eq('id', projectId);
         setArenaProjects(prev => prev.filter(p => p.id !== projectId));
    };

    const saveTeamTask = async (task: Partial<TeamTask>) => {};
    const deleteTeamTask = async (id: string) => {};
    const sendTeamChatMessage = async (text: string) => {};
    const logWorkspaceActivity = async (activity: any) => {};
    const addWorkspaceMember = async (userId: string, role?: any) => {};
    const removeWorkspaceMember = async (userId: string) => {};
    
    const saveAdvertisementConfig = async (config: AdvertisementConfig) => {
        if (!config.enabled) {
             await supabase.from('advertisement_config').delete().neq('id', 0);
             setAdvertisementConfig(null);
        } else {
             const { data, error } = await supabase.from('advertisement_config').upsert({ ...config, id: 1 }).select().single();
             if (error) throw error;
             setAdvertisementConfig(data);
        }
    };
    
    const createAiConversation = async (systemInstruction: string) => {
         if (!currentUser) return null;
         const { data, error } = await supabase.from('ai_conversations').insert({ user_id: currentUser.id, system_instruction: systemInstruction }).select().single();
         if (data) {
             setAiConversations(prev => [data, ...prev]);
             return data.id;
         }
         return null;
    };
    
    const saveAiMessage = async (message: Omit<AIConversationMessage, 'id' | 'created_at'>) => {
         const { data } = await supabase.from('ai_conversation_messages').insert(message).select().single();
         if (data) setAiConversationMessages(prev => [...prev, data]);
    };
    
    const triggerAiProactiveMessage = async (message: string) => {
        if (!currentUser) return;
        
        // Find existing conversation or create new one
        let conversationId = aiConversations.length > 0 ? aiConversations[0].id : null;
        
        if (!conversationId) {
            conversationId = await createAiConversation("You are Leap CoPilot, an AI assistant. You are proactively reaching out to the user based on their recent activity.");
        }
        
        if (conversationId) {
            await saveAiMessage({
                conversation_id: conversationId,
                role: 'model',
                content: message
            });
        }
    };
    
    const deleteDirectMessage = async (messageId: string) => {
        await supabase.from('direct_messages').delete().eq('id', messageId);
        setDirectMessagesByConv(prev => {
            const newMap = { ...prev };
            for (const key in newMap) {
                newMap[key] = newMap[key].filter(m => m.id !== messageId);
            }
            return newMap;
        });
    };

    const sendCommunityMessage = async (communityId: string, content: string, replyToId?: string | null) => {
        if (!currentUser) return;
        
        const { data, error } = await supabase.from('posts').insert({
            author_id: currentUser.id, 
            content, 
            community_id: communityId, 
            status: 'published',
            reply_to: replyToId 
        }).select().single();
        
        if (error) throw error;
        
        // Optimistic-like update using the returned data to ensure instant reflection for the sender
        if (data) {
            const newPost = { 
                ...data, 
                comments: [], 
                reactions: [],
                timestamp: new Date(data.created_at).toLocaleString() 
            } as Post;
            
            // Ensure we have the profile of the user sending the message (current user)
            // Although usually present, safe to call
            fetchAndMergeMissingUsers([newPost.author_id]);

            setCommunityMessages(prev => {
                const current = prev[communityId] || [];
                // Dedup in case subscription fires very quickly
                if (current.some(p => p.id === newPost.id)) return prev;
                return { ...prev, [communityId]: [...current, newPost] };
            });
        }
        return data;
    };
    
    const deleteCommunityMessage = async (messageId: string) => {
        await supabase.from('posts').delete().eq('id', messageId);
        // State update handled by subscription
    };

    const markNotificationsAsRead = async () => {
        if (!currentUser) return;
        await supabase.from('notifications').update({ is_read: true }).eq('user_id', currentUser.id).eq('is_read', false);
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    };

    const saveStartupBlueprint = async (plan: ProjectPlan) => {
        if (!currentUser) return;
        const { data, error } = await supabase.from('startup_blueprints').upsert({
             user_id: currentUser.id,
             title: plan.studentBlueprint.title,
             tagline: plan.studentBlueprint.tagline,
             blueprint_data: plan
        }).select().single();
        if (error) throw error;
        await updateCurrentUser({ blueprint: data as StartupBlueprint });
    };
    
    const updateDirectMessage = async (message: DirectMessage) => {
         await supabase.from('direct_messages').update(message).eq('id', message.id);
    };

    const markConversationAsRead = async (otherUserId: string) => {
        if (!currentUser) return;
        await supabase.from('direct_messages').update({ is_read: true }).match({ sender_id: otherUserId, receiver_id: currentUser.id, is_read: false });
        const convId = getConversationId(currentUser.id, otherUserId);
        setDirectMessagesByConv(prev => ({
            ...prev,
            [convId]: (prev[convId] || []).map(msg => msg.sender_id === otherUserId ? { ...msg, is_read: true } : msg)
        }));
    };

    const fetchChallengeProgress = async (challengeId: string): Promise<ChallengeProgress | null> => {
        if (!currentUser) return null;
        const { data, error } = await supabase
            .from('challenge_progress')
            .select('*')
            .eq('user_id', currentUser.id)
            .eq('challenge_id', challengeId)
            .maybeSingle();
        if (error) {
            console.error("Error fetching challenge progress:", error);
            return null;
        }
        return data as ChallengeProgress;
    };

    const saveChallengeProgress = async (progress: Partial<ChallengeProgress> & { challenge_id: string }) => {
        if (!currentUser) return;
        
        const { error } = await supabase
            .from('challenge_progress')
            .upsert({
                user_id: currentUser.id,
                challenge_id: progress.challenge_id,
                completed_days: progress.completed_days || [],
                day_submissions: progress.day_submissions || {},
                status: progress.status || 'in_progress',
                completed_at: progress.status === 'completed' ? new Date().toISOString() : null,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id, challenge_id' });

        if (error) {
            console.error("Error saving challenge progress:", error);
            throw error;
        }
    };

  useEffect(() => {
      fetchAllData();
  }, [fetchAllData, currentUser]);

  const value = {
    isLoading, isDMLoading, masterclasses, communities, posts, arenaProjects, prizes, arenaChallenges,
    learningResources, requirements, opportunities, platformUpdates, testimonials, users,
    notifications, promoConfig, uiConfig, marqueeConfig, teamTasks, teamChatMessages,
    workspaceActivities, workspaceMembers, directMessages, advertisementConfig,
    aiConversations, aiConversationMessages, communityMessages, messagePagination,
    directMessagesByConv, dmPagination, onlineUsersCount, onlineUsers, activityFeed,
    typingStatus, platformHotspots, featuredUsers,
    communityUsers, communityUsersLoading, communityTotal, fetchCommunityUsers, fetchFullUserProfile, fetchMasterclassDetails, fetchAndMergeMissingUsers,
    loadCommunityMessages, loadDirectMessages, markNotificationsAsRead, subscribeToCommunityUpdates, unsubscribeFromCommunityUpdates,
    saveMasterclass, deleteMasterclass, applyToMasterclass, updateMasterclassApplicants,
    saveCommunity, deleteCommunity, joinCommunity, leaveCommunity, updateCommunityMembers,
    addPost, updatePost, updatePostReaction, upvoteProject, publishArenaProject,
    saveOpportunity, deleteOpportunity, addRequirement, deleteRequirement, updateRequirements,
    savePlatformUpdate, deletePlatformUpdate, saveTestimonial, deleteTestimonial,
    saveArenaChallenge, deleteArenaChallenge, savePrize, deletePrize,
    savePromoConfig, saveUiConfig, saveMarqueeConfig,
    saveLearningResource, deleteLearningResource, saveBulkLearningResources,
    updateArenaProjectStatus, deleteArenaProject,
    saveTeamTask, deleteTeamTask, sendTeamChatMessage, logWorkspaceActivity, addWorkspaceMember, removeWorkspaceMember,
    sendDirectMessage, updateDirectMessage, deleteDirectMessage, markConversationAsRead, saveAdvertisementConfig,
    createAiConversation, saveAiMessage, sendCommunityMessage, deleteCommunityMessage,
    broadcastTyping, trackActivity, saveStartupBlueprint,
    fetchChallengeProgress, saveChallengeProgress,
    isUserOnline, triggerAiProactiveMessage
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within an DataProvider');
  }
  return context;
};
