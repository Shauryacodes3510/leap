
import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import confetti from "https://esm.sh/canvas-confetti@1.9.3";
import { ProjectPlan, PitchGeneratorResponse, LearningPath, CollaboratorProfile, ReelsContentInput, ReelsContentResponse, User, ComplianceInput, ComplianceResponse, View, GrantsFinderInput, GrantsFinderResponse, CompetitorFunnelInput, CompetitorFunnelResponse, LandingPageRebuildInput, LandingPageRebuildResponse, CustomerInterviewInput, InterviewState, InterviewStartApiResponse, InterviewEvaluationApiResponse, ApiResponse, Clarification, ArenaProject, Post, StudentGrowthDashboardResponse, StartupDataInput, Masterclass, InterviewStartResponse, InterviewEvaluation, Prize, ArenaChallenge, LearningResource, Requirement, DirectMessage, Opportunity, Community, CommunityMember, PlatformUpdate, FloatingPromoConfig, AdvertisementConfig, MarqueeConfig, Testimonial, MasterclassApplicant, Notification } from './types';
import { generatePitchContent, generateLearningPath, generateProjectPlan, generateReelsContent, generateComplianceDocs, generateGrantsRecommendations, generateCompetitorAnalysis, generateLandingPageRebuild, refineLandingPageRebuild, startCustomerInterview, evaluateCustomerAnswer, generateGrowthInsights } from './services/geminiService';
import StudentBlueprint from './components/StudentBlueprint';
import CollabMatch from './components/CollabMatch';
import AIStudioModal from './components/AIStudioModal';
import UtopianModeCTA from './components/UtopianModeCTA';
import PitchInputForm from './components/PitchInputForm';
import PitchDisplay from './components/PitchDisplay';
import LearningPathInputForm from './components/LearningPathInputForm';
import LearningPathDisplay from './components/LearningPathDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import FeatureLauncher from './components/FeatureLauncher';
import ReelsInputForm from './components/ReelsInputForm';
import ReelsDisplay from './components/ReelsDisplay';
import Hub from './components/Hub';
import ProfilePage from './components/ProfilePage';
import ComplianceInputForm from './components/ComplianceInputForm';
import ComplianceDisplay from './components/ComplianceDisplay';
import ExploreUsersPage from './components/ExploreUsersPage';
import InterestSetupModal from './components/InterestSetupModal';
import StudentGrowthDashboard from './components/GrowthDashboard';
import AIExaminerPage from './components/AIExaminerPage';
import StartupSetupModal from './components/StartupSetupModal';
import AdminPanel from './components/AdminPanel';
import GrantsFinderInputForm from './components/GrantsFinderInputForm';
import GrantsFinderDisplay from './components/GrantsFinderDisplay';
import CompetitorInputForm from './components/CompetitorInputForm';
import CompetitorDisplay from './components/CompetitorDisplay';
import LandingPageRebuildInputForm from './components/LandingPageRebuildInputForm';
import LandingPageRebuildDisplay from './components/LandingPageRebuildDisplay';
import CustomerInterviewInputForm from './components/CustomerInterviewInputForm';
import CustomerInterviewSimulator from './components/CustomerInterviewSimulator';
import CommandBar from './components/CommandBar';
import StartupSprintPage from './components/StartupSprintPage';
import LeaderboardPage from './components/LeaderboardPage';
import LearnPage from './components/LearnPage';
import GlobalHeader from './components/GlobalHeader';
import ArenaPage from './components/ArenaPage';
import ArenaChallengePage from './components/ArenaChallengePage';
import ArenaCreatePage from './components/ArenaCreatePage';
import PortfoliosPage from './components/PortfoliosPage';
import PublicProfilePage from './components/PublicProfilePage';
import CompletionModal from './components/CompletionModal';
import MasterclassApplyModal from './components/MasterclassApplyModal';
import GroupPage from './components/GroupPage';
import GroupInfoPage from './components/GroupInfoPage';
import ConversationAIModal from './components/AIChatPanel';
import PostRequirementModal from './components/PostRequirementModal';
import OpportunitiesPage from './components/OpportunitiesPage';
import ArenaProjectPage from './components/ArenaProjectPage';
import CollaboratorProfileModal from './components/CollaboratorProfileModal';
import MiniProfileModal from './components/MiniProfileModal';
import { GoogleGenAI } from "@google/genai";
import FloatingCopilotButton from './components/FloatingCopilotButton';
import FloatingPromo from './components/FloatingPromo';
import MasterclassDetailPage from './components/MasterclassDetailPage';
import { useData } from './contexts/DataProvider';
import OpportunityDetailModal from './components/OpportunityDetailModal';
import { allLeapTools } from './mockDB'; 
import DirectMessagePage from './components/DirectMessagePage';
import MasterclassesPage from './components/MasterclassesPage';
import MasterclassLivePage from './components/MasterclassLivePage';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

type ProjectPlanWithRoles = Omit<ProjectPlan, 'collaboratorMatches'> & {
    collaboratorRoles: {
        matchType: string;
        matchReason: string;
        topSkills: string[];
    }[];
};

function isProjectPlan(response: any): response is ProjectPlanWithRoles {
    const p = response as ProjectPlanWithRoles;
    return (
        typeof p === 'object' && p !== null &&
        typeof p.problemUnderstanding === 'object' && p.problemUnderstanding !== null &&
        typeof p.solution === 'object' && p.solution !== null && Array.isArray(p.solution.features) &&
        typeof p.mvpFlowchart === 'string' &&
        typeof p.studentBlueprint === 'object' && p.studentBlueprint !== null &&
        typeof p.techStack === 'object' && p.techStack !== null && Array.isArray(p.techStack.recommendations) &&
        Array.isArray(p.collaboratorRoles)
    );
}
function isClarification(response: ApiResponse): response is Clarification {
  return (response as Clarification).clarificationNeeded !== undefined;
}
function isInterviewStartResponse(response: InterviewStartApiResponse): response is InterviewStartResponse {
    return (response as InterviewStartResponse).persona !== undefined;
}
function isInterviewEvaluationResponse(response: InterviewEvaluationApiResponse): response is InterviewEvaluation {
    return (response as InterviewEvaluation).feedback !== undefined;
}

type AuthView = 'login' | 'signup';

const FeatureDisabled = () => (
    <div className="text-center py-16">
        <h2 className="text-2xl font-bold">Feature Disabled</h2>
        <p className="mt-2 text-slate-500">This feature is currently disabled by an administrator.</p>
    </div>
);

const AccessDenied: React.FC<{ message: string }> = ({ message }) => (
    <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-red-500">Access Denied</h2>
        <p className="mt-2 text-slate-500">{message}</p>
    </div>
);

const App: React.FC = () => {
  const { currentUser, session, updateCurrentUser, logout, sendNotification } = useAuth();
  const { 
      masterclasses, communities, posts, arenaProjects, prizes, arenaChallenges,
      learningResources, requirements, opportunities, platformUpdates, testimonials, users, featuredUsers, notifications,
      directMessages, directMessagesByConv, sendDirectMessage, updateDirectMessage, markConversationAsRead, deleteDirectMessage, 
      saveMasterclass, deleteMasterclass, applyToMasterclass, updateMasterclassApplicants,
      saveCommunity, deleteCommunity, joinCommunity, leaveCommunity, updateCommunityMembers, addPost, updatePost,
      upvoteProject, publishArenaProject, saveOpportunity, deleteOpportunity,
      updateRequirements, savePlatformUpdate, deletePlatformUpdate, saveTestimonial, deleteTestimonial,
      promoConfig, uiConfig, marqueeConfig, saveMarqueeConfig, addRequirement, markNotificationsAsRead,
      saveLearningResource, deleteLearningResource, saveBulkLearningResources, updateArenaProjectStatus, deleteArenaProject,
      isDMLoading, saveAdvertisementConfig, advertisementConfig,
      trackActivity, sendCommunityMessage, deleteCommunityMessage, updatePostReaction, saveStartupBlueprint, deleteRequirement
  } = useData();

  const [authView, setAuthView] = useState<AuthView>('login');
  const [activeView, setActiveView] = useState<View>('home');
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [activeCommunityId, setActiveCommunityId] = useState<string | null>(null);
  const [activeMasterclassId, setActiveMasterclassId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInterestModalOpen, setIsInterestModalOpen] = useState(false);
  const [isStartupSetupModalOpen, setIsStartupSetupModalOpen] = useState(false);
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [selectedMasterclass, setSelectedMasterclass] = useState<Masterclass | null>(null);
  const [isConversationAIOpen, setIsConversationAIOpen] = useState(false);
  const [aiCopilotContext, setAiCopilotContext] = useState<string | null>(null);
  const [isPostRequirementModalOpen, setIsPostRequirementModalOpen] = useState(false);
  const [viewingCollaborator, setViewingCollaborator] = useState<CollaboratorProfile | null>(null);
  const [acceptedRequirementAuthor, setAcceptedRequirementAuthor] = useState<User | null>(null);
  const [activeOpportunity, setActiveOpportunity] = useState<Opportunity | null>(null);
  const [isPromoVisible, setIsPromoVisible] = useState(false);
  const [idea, setIdea] = useState<string>('');
  const [projectPlan, setProjectPlan] = useState<ProjectPlan | null>(null);
  const [isProjectLoading, setIsProjectLoading] = useState<boolean>(false);
  const [projectGenerated, setProjectGenerated] = useState<boolean>(false);
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState<boolean>(false);
  const [activeChatInfo, setActiveChatInfo] = useState<User | CollaboratorProfile | null>(null);
  
  const chatHistories = useMemo((): { [partnerId: string]: { messages: DirectMessage[], unreadCount: number, partner: User | CollaboratorProfile } } => {
    if (!currentUser || !directMessagesByConv || !users) return {};
    const conversations: { [partnerId: string]: { messages: DirectMessage[], unreadCount: number, partner: User | CollaboratorProfile } } = {};

    Object.values(directMessagesByConv).flat().forEach((msg: unknown) => {
        const m = msg as DirectMessage;
        const partnerId = m.sender_id === currentUser.id ? m.receiver_id : m.sender_id;
        
        if (!conversations[partnerId]) {
            const partner = users.find(u => u.id === partnerId);
            if (!partner) return; 
            conversations[partnerId] = { messages: [], unreadCount: 0, partner: partner };
        }
        conversations[partnerId].messages.push(m);
        if (!m.is_read && m.receiver_id === currentUser.id) {
            conversations[partnerId].unreadCount += 1;
        }
    });

    for (const partnerId in conversations) {
        conversations[partnerId].messages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
    return conversations;
  }, [directMessagesByConv, currentUser, users]);

  const totalUnreadCount = useMemo(() => {
    if (!currentUser || !directMessages) return 0;
    return directMessages.filter(msg => msg.receiver_id === currentUser.id && !msg.is_read).length;
  }, [directMessages, currentUser]);
  
  const [pitchContent, setPitchContent] = useState<PitchGeneratorResponse | null>(null);
  const [isPitchLoading, setIsPitchLoading] = useState<boolean>(false);
  const [learningPathContent, setLearningPathContent] = useState<LearningPath | null>(null);
  const [isLearningPathLoading, setIsLearningPathLoading] = useState<boolean>(false);
  const [reelsContent, setReelsContent] = useState<ReelsContentResponse | null>(null);
  const [isReelsLoading, setIsReelsLoading] = useState<boolean>(false);
  const [complianceContent, setComplianceContent] = useState<ComplianceResponse | null>(null);
  const [isComplianceLoading, setIsComplianceLoading] = useState<boolean>(false);
  const [growthData, setGrowthData] = useState<StudentGrowthDashboardResponse | null>(null);
  const [isGrowthLoading, setIsGrowthLoading] = useState<boolean>(false);
  const [grantsContent, setGrantsContent] = useState<GrantsFinderResponse | null>(null);
  const [isGrantsLoading, setIsGrantsLoading] = useState<boolean>(false);
  const [competitorData, setCompetitorData] = useState<CompetitorFunnelResponse | null>(null);
  const [isCompetitorLoading, setIsCompetitorLoading] = useState<boolean>(false);
  const [rebuildContent, setRebuildContent] = useState<LandingPageRebuildResponse | null>(null);
  const [isRebuildingLoading, setIsRebuildingLoading] = useState<boolean>(false);
  const [isRefiningLoading, setIsRefiningLoading] = useState<boolean>(false);
  const [latestRebuildInput, setLatestRebuildInput] = useState<LandingPageRebuildInput | null>(null);
  const [interviewState, setInterviewState] = useState<InterviewState | null>(null);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const hasSetInitialView = useRef(false);

    useEffect(() => {
        if (currentUser && !currentUser.is_admin && activeView === 'home' && promoConfig && !sessionStorage.getItem('promoDismissed')) {
            const timer = setTimeout(() => { setIsPromoVisible(true); }, 1500);
            return () => clearTimeout(timer);
        }
    }, [activeView, promoConfig, currentUser]);
  
  useEffect(() => {
    if (!currentUser) { setActiveView('home'); hasSetInitialView.current = false; return; }
    if (!hasSetInitialView.current) {
      setActiveView(currentUser.is_admin ? 'admin' : 'home');
      hasSetInitialView.current = true;
      if (!currentUser.interests || currentUser.interests.trim() === '') { setIsInterestModalOpen(true); }
      if (!currentUser.is_admin && (!currentUser.startup || Object.keys(currentUser.startup).length === 0)) { setIsStartupSetupModalOpen(true); }
    }
  }, [currentUser]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'k') { event.preventDefault(); setIsCommandBarOpen(prev => !prev); }
             if (event.key === 'Escape') { setIsCommandBarOpen(false); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleNavigate = (view: View, contextId?: string) => {
    if (view !== activeView) {
      setProjectPlan(null); setPitchContent(null); setLearningPathContent(null); setReelsContent(null); 
      setComplianceContent(null); setGrantsContent(null); setCompetitorData(null); setRebuildContent(null);
      setInterviewState(null); setGrowthData(null); setCompletedDays([]);
    }
    
    if (view === 'arenaChallenge') { setActiveChallengeId(contextId || null); } 
    else if (view === 'publicProfile' || view === 'profile') { setViewingProfileId(contextId || null); } 
    else if (view === 'groupPage' || view === 'groupInfo') { setActiveCommunityId(contextId || null); } 
    else if (view === 'arenaProject') { setActiveProjectId(contextId || null); }
    else if (view === 'masterclassDetail' || view === 'masterclassLive') { setActiveMasterclassId(contextId || null); }
    else if (view !== 'directMessage') { setActiveChatInfo(null); }
    
    setActiveView(view);
    setProjectGenerated(false);
    setError(null);
  };
  
    const handleSearchPlatform = (query: string): string => {
        const q = query.toLowerCase();
        const toolResults = allLeapTools.filter(t => t.name.toLowerCase().includes(q)).map(t => ({ type: 'Tool', name: t.name, view: t.view }));
        const userResults = users.filter(u => (u.full_name ?? '').toLowerCase().includes(q) || (u.username ?? '').toLowerCase().includes(q)).map(u => ({ type: 'User', name: u.full_name, view: 'profile' as View, id: u.id }));
        const startupResults = users.filter(u => u.startup && (u.startup.name ?? '').toLowerCase().includes(q)).map(u => ({ type: 'Startup', name: u.startup!.name, view: 'profile' as View, id: u.id }));
        const results = [...toolResults, ...userResults, ...startupResults];
        if (results.length === 0) { return "No results found matching your query."; }
        return JSON.stringify(results);
    };

  const handleDayCompletion = () => {
    if (!activeChallengeId) return "No active challenge.";
    const challenge = arenaChallenges.find(c => c.id === activeChallengeId);
    if (!challenge) return "Challenge not found.";
    const dayToComplete = completedDays.length + 1;
    if (dayToComplete > challenge.sprint_plan.length) return "Challenge already completed!";
    setCompletedDays(prev => [...prev, dayToComplete]);
    if (dayToComplete === challenge.sprint_plan.length) { setIsPublishModalOpen(true); }
    return `Marked Day ${dayToComplete} as complete! Great job!`;
  };

  const handlePublishProject = (details: { title: string, oneLiner: string, challengeId?: string, dailySubmissions?: any }) => {
    if (!currentUser) return;
    const newProject: Omit<ArenaProject, 'id' | 'created_at'> = {
        challenge_id: details.challengeId,
        title: details.title,
        one_liner: details.oneLiner,
        problem: 'User-defined problem',
        persona_description: 'User-defined persona',
        features: [],
        stack: [],
        learnings: 'Completed a LEAP challenge!',
        status: 'published',
        upvotes: 0,
        author_id: currentUser.id,
        cover_image_url: `https://images.placeholders.dev/?width=400&height=200&text=${encodeURIComponent(details.title)}&bgColor=%238B5CF6&textColor=%23FFFFFF`,
        daily_submissions: details.dailySubmissions,
    };
    publishArenaProject(newProject);
  };

  // New function to handle publishing blueprint to community
  const handlePublishBlueprintToCommunity = async () => {
    if (!projectPlan || !currentUser) return;

    // Construct a graphical/structured template for the post
    const template = `🚀 New Project Launch: ${projectPlan.studentBlueprint.title}
    
    💡 The Big Idea: ${projectPlan.studentBlueprint.tagline}
    
    🎯 Solving: ${projectPlan.problemUnderstanding.rephrased} for ${projectPlan.problemUnderstanding.targetAudience}
    
    🛠️ Stack: ${projectPlan.techStack.recommendations.map(t => t.tool).join(', ')}
    
    Looking for feedback and collaborators! #StudentBuilder #LEAP`;

    try {
        await addPost(template);
        handleNavigate('hub');
    } catch (e) {
        console.error("Failed to publish blueprint to community:", e);
        setError("Failed to share with community. Please try again.");
    }
  };
    
  const handleStartChat = (partner: User | CollaboratorProfile) => {
    setActiveChatInfo(partner);
    handleNavigate('directMessage');
    if (currentUser) { markConversationAsRead(partner.id); }
  };

  const handleOpenInbox = () => { setActiveChatInfo(null); handleNavigate('directMessage'); };

    const handleGenerateBlueprint = async (idea: string) => {
        setIsProjectLoading(true); setError(null);
        try {
            const response = await generateProjectPlan(idea);
            if (isProjectPlan(response)) {
                // --- IMPROVED MATCHING ALGORITHM ---
                // 1. Collect all AI-suggested required skills into a single set
                const allRequiredSkills = new Set<string>();
                response.collaboratorRoles.forEach(role => {
                    role.topSkills.forEach(skill => allRequiredSkills.add(skill.toLowerCase().trim()));
                });

                // 2. Filter eligible users (exclude current user and admins)
                const eligibleUsers = users.filter(u => u.id !== currentUser?.id && !u.is_admin);

                // 3. Score each user against the *entire* set of required skills
                const userScores = eligibleUsers.map(user => {
                    const userSkills = (user.skills || '').toLowerCase().split(',').map(s => s.trim());
                    
                    // Calculate intersection count
                    let matches = 0;
                    userSkills.forEach(us => {
                         if ([...allRequiredSkills].some(req => us.includes(req) || req.includes(us))) {
                             matches++;
                         }
                    });

                    // Calculate match percentage based on total unique required skills
                    // Prevent division by zero
                    const maxPossible = allRequiredSkills.size || 1; 
                    const percent = Math.min(100, Math.round((matches / maxPossible) * 100));

                    // Find the "Best Fit Role" for display purposes
                    // We check which specific role bucket they contribute to most
                    let bestRoleLabel = 'Collaborator';
                    let maxRoleScore = -1;

                    response.collaboratorRoles.forEach(role => {
                        const roleSkills = role.topSkills.map(s => s.toLowerCase().trim());
                        const roleMatches = userSkills.filter(us => roleSkills.some(rs => us.includes(rs) || rs.includes(us))).length;
                        if (roleMatches > maxRoleScore) {
                            maxRoleScore = roleMatches;
                            bestRoleLabel = role.matchType;
                        }
                    });
                    
                    // Fallback reason if no specific role logic overrides
                    const matchReason = `Matches ${matches} skills required for this project.`;

                    return {
                        user,
                        percent,
                        bestRoleLabel,
                        matchReason: response.collaboratorRoles.find(r => r.matchType === bestRoleLabel)?.matchReason || matchReason
                    };
                });

                // 4. Filter users with significant match (>0%) and Sort by percentage descending
                const realCollaboratorMatches: CollaboratorProfile[] = userScores
                    .filter(scoreData => scoreData.percent > 0)
                    .sort((a, b) => b.percent - a.percent)
                    .map(scoreData => ({
                        id: scoreData.user.id,
                        name: scoreData.user.full_name,
                        avatarUrl: scoreData.user.profile_picture_url,
                        topSkills: scoreData.user.skills.split(',').map(s => s.trim()).slice(0, 3),
                        matchReason: scoreData.matchReason,
                        matchType: scoreData.bestRoleLabel,
                        matchPercent: scoreData.percent, // New field
                        leapScore: scoreData.user.xp || 0,
                        location: scoreData.user.location || 'Remote',
                        availability: "Available",
                        icebreaker: `Hey ${scoreData.user.full_name.split(' ')[0]}! I saw you're a ${scoreData.percent}% match for my new project idea.`
                    }));

                // Fallback: If no real users found, generate *one* AI placeholder to show UI state, or leave empty
                if (realCollaboratorMatches.length === 0) {
                     // Optional: Add a generic "Community" placeholder if list is empty
                     // For now, we'll just let the list be empty and the UI handle "No matches found yet"
                }

                const planForState: ProjectPlan = {
                    ...response,
                    collaboratorMatches: realCollaboratorMatches
                };
                setProjectPlan(planForState);
                await saveStartupBlueprint(planForState); 
                setProjectGenerated(true);
            } else if (isClarification(response)) { setError(response.clarificationNeeded); }
        } catch (e: any) { setError(e.message); }
        setIsProjectLoading(false);
    };
    
    const handleGeneratePitch = async () => {
        if (!currentUser?.startup) { setError("Please set up your startup profile first."); return; }
        setIsPitchLoading(true); setError(null);
        try {
            const response = await generatePitchContent(currentUser.startup);
            if ('nameSuggestions' in response) setPitchContent(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch(e: any) { setError(e.message) }
        setIsPitchLoading(false);
    }

    const handleGenerateLearningPath = async (inputs: { idea: string, domain: string }) => {
        setIsLearningPathLoading(true); setError(null);
        try {
            const response = await generateLearningPath(inputs.idea, inputs.domain);
            if ('youtubePlaylist' in response) setLearningPathContent(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch(e: any) { setError(e.message) }
        setIsLearningPathLoading(false);
    }

    const handleGenerateReels = async (inputs: ReelsContentInput) => {
        setIsReelsLoading(true); setError(null);
        try {
            const response = await generateReelsContent(inputs);
            if (Array.isArray(response)) setReelsContent(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch(e: any) { setError(e.message) }
        setIsReelsLoading(false);
    };
    
     const handleGenerateCompliance = async (inputs: ComplianceInput) => {
        setIsComplianceLoading(true); setError(null);
        try {
            const response = await generateComplianceDocs(inputs);
            if ('registrationGuide' in response) setComplianceContent(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch(e: any) { setError(e.message) }
        setIsComplianceLoading(false);
    };
    
    const handleGenerateGrowth = async () => {
        if (!currentUser?.startup?.metrics) { setError("Please fill in your startup's metrics in your profile to generate a growth plan."); return; }
        setIsGrowthLoading(true); setError(null);
        try {
            const response = await generateGrowthInsights(currentUser.startup as StartupDataInput);
            if ('weeklyTarget' in response) setGrowthData(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch(e: any) { setError(e.message) }
        setIsGrowthLoading(false);
    };
    
    const handleGenerateGrants = async (inputs: GrantsFinderInput) => {
        setIsGrantsLoading(true); setError(null);
        try {
            const response = await generateGrantsRecommendations(inputs);
            if ('recommendedFundingOptions' in response) setGrantsContent(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch (e: any) { setError(e.message) }
        setIsGrantsLoading(false);
    };

    const handleGenerateCompetitorFunnel = async (inputs: CompetitorFunnelInput) => {
        setIsCompetitorLoading(true); setError(null);
        try {
            const response = await generateCompetitorAnalysis(inputs);
            if ('competitorName' in response) setCompetitorData(response);
            else setError((response as Clarification).clarificationNeeded);
        } catch (e: any) { setError(e.message) }
        setIsCompetitorLoading(false);
    };

     const handleGenerateLandingPage = async (inputs: LandingPageRebuildInput) => {
        setIsRebuildingLoading(true); setError(null);
        try {
            const response = await generateLandingPageRebuild(inputs);
            if ('fullHtml' in response) { setRebuildContent(response); setLatestRebuildInput(inputs); } else { setError((response as Clarification).clarificationNeeded); }
        } catch (e: any) { setError(e.message); }
        setIsRebuildingLoading(false);
    };
    
    const handleRefineLandingPage = async (refinementRequest: string) => {
        if (!rebuildContent || !latestRebuildInput) return;
        setIsRefiningLoading(true); setError(null);
        try {
            const response = await refineLandingPageRebuild({
                originalHtml: rebuildContent.fullHtml,
                refinementRequest,
                startupName: latestRebuildInput.startupName,
                primaryGoal: latestRebuildInput.primaryGoal,
            });
            if ('fullHtml' in response) { setRebuildContent(response); } else { setError((response as Clarification).clarificationNeeded); }
        } catch (e: any) { setError(e.message); }
        setIsRefiningLoading(false);
    };
    
    const handleStartInterview = async (inputs: CustomerInterviewInput) => {
        setInterviewState({ status: 'generating_persona', persona: null, questions: [], currentQuestionIndex: 0, history: [], finalScore: 0, error: null, mode: inputs.mode });
        try {
            const response = await startCustomerInterview(inputs);
            if (isInterviewStartResponse(response)) {
                setInterviewState(prev => ({ ...prev!, status: 'asking_question', persona: response.persona, questions: response.questions }));
            } else { setInterviewState(prev => ({ ...prev!, status: 'error', error: (response as Clarification).clarificationNeeded })); }
        } catch (e: any) { setInterviewState(prev => ({ ...prev!, status: 'error', error: e.message })); }
    };
    
     const handleInterviewAnswer = async (answer: string) => {
        if (!interviewState || interviewState.status !== 'asking_question') return;
        setInterviewState(prev => ({ ...prev!, status: 'evaluating_answer' }));
        try {
            const response = await evaluateCustomerAnswer(
                interviewState.questions[interviewState.currentQuestionIndex],
                answer,
                interviewState.persona!.name,
                interviewState.persona!.attitude
            );
            if (isInterviewEvaluationResponse(response)) {
                const newHistory = [...interviewState.history, { question: interviewState.questions[interviewState.currentQuestionIndex], answer, evaluation: response }];
                const nextIndex = interviewState.currentQuestionIndex + 1;
                if (nextIndex >= interviewState.questions.length) {
                    const finalScore = newHistory.reduce((sum, item) => sum + item.evaluation.score, 0) / newHistory.length;
                    setInterviewState(prev => ({ ...prev!, status: 'finished', history: newHistory, finalScore: parseFloat(finalScore.toFixed(1)) }));
                } else { setInterviewState(prev => ({ ...prev!, status: 'asking_question', history: newHistory, currentQuestionIndex: nextIndex })); }
            } else { setInterviewState(prev => ({ ...prev!, status: 'error', error: (response as Clarification).clarificationNeeded })); }
        } catch (e: any) { setInterviewState(prev => ({ ...prev!, status: 'error', error: e.message })); }
    };
    
    const handleUpvoteProject = (projectId: string) => {
        if (!currentUser) return;
        const project = arenaProjects.find(p => p.id === projectId);
        if (!project) return;
        const isCurrentlyUpvoted = (currentUser.upvoted_projects || []).includes(projectId);
        const currentUpvotes = Math.max(0, project.upvotes ?? 0);
        if (isCurrentlyUpvoted) {
            upvoteProject(projectId, Math.max(0, currentUpvotes - 1));
            updateCurrentUser({ upvoted_projects: (currentUser.upvoted_projects || []).filter(id => id !== projectId) });
        } else {
            upvoteProject(projectId, currentUpvotes + 1);
            updateCurrentUser({ upvoted_projects: [...(currentUser.upvoted_projects || []), projectId] });
        }
    };

    const handleApplyMasterclass = (masterclass: Masterclass) => { setSelectedMasterclass(masterclass); };
    
    const handleConfirmApplication = async (masterclassId: string, motivation: string) => {
        if (!currentUser) { throw new Error("You must be logged in to apply."); }
        setError(null); 
        try {
            await applyToMasterclass({ masterclass_id: masterclassId, user_id: currentUser.id, motivation: motivation });
        } catch (err: any) { console.error("Failed to apply:", err); throw err; }
    };

    const handleJoinCommunity = async (communityId: string) => {
        if (!currentUser) return;
        try {
            await joinCommunity(communityId);
            const newJoined = Array.from(new Set([...(currentUser.joined_communities || []), communityId]));
            await updateCurrentUser({ joined_communities: newJoined });
            setError(null);
        } catch (err: any) {
            console.error("Community Join Failed:", err); 
            setError(err.message || "Failed to join community.");
            alert(`Error: ${err.message}`);
        }
    };
    
    const handleLeaveCommunity = async (communityId: string) => {
        if (!currentUser) return;
        try {
            await leaveCommunity(communityId);
            const newJoined = (currentUser.joined_communities || []).filter(id => id !== communityId);
            await updateCurrentUser({ joined_communities: newJoined });
            setError(null);
        } catch (err: any) {
            console.error("Failed to leave community:", err);
            setError(err.message || "Failed to leave community.");
            throw err;
        }
    };

    const handlePostRequirement = () => { setIsPostRequirementModalOpen(true); };

    const handleExpressInterest = (requirementId: string) => {
        if (!currentUser) return;
        const requirement = requirements.find(r => r.id === requirementId);
        if (requirement) {
            const isInterested = requirement.interested_user_ids.includes(currentUser.id);
            const newInterested = isInterested ? requirement.interested_user_ids.filter(id => id !== currentUser.id) : [...requirement.interested_user_ids, currentUser.id];
            updateRequirements(requirements.map(r => r.id === requirementId ? { ...r, interested_user_ids: newInterested } : r));
        }
    };

    const handleAcceptRequirement = (authorId: string) => {
        const author = users.find(u => u.id === authorId);
        if (author) { setAcceptedRequirementAuthor(author); }
    };
    
    const handleOpenAICopilotWithContext = (context: string) => {
        setAiCopilotContext(context);
        setIsConversationAIOpen(true);
    };

    const handleOpportunityClick = (opportunity: Opportunity) => {
        setActiveOpportunity(opportunity);
    };

    const renderContent = () => {
      const renderTool = (InputFormComponent: any, DisplayComponent: any, content: any, isLoading: boolean, handleSubmit: any, formProps = {}) => (
        <>
            {!content && <InputFormComponent onSubmit={handleSubmit} isLoading={isLoading} {...formProps} />}
            {isLoading && <LoadingSpinner />}
            {content && <DisplayComponent content={content} />}
        </>
      );
      
      const renderToolWithRefine = (InputFormComponent: any, DisplayComponent: any, content: any, isLoading: boolean, isRefining: boolean, handleSubmit: any, handleRefine: any, formProps = {}) => (
          <>
            {!content && <InputFormComponent onSubmit={handleSubmit} isLoading={isLoading} {...formProps} />}
            {isLoading && <LoadingSpinner />}
            {content && <DisplayComponent content={content} onRefine={handleRefine} isRefining={isRefining} />}
          </>
      );

        switch (activeView) {
            case 'home':
                return (
                    projectGenerated ? 
                    (projectPlan ? (
                        <>
                            <StudentBlueprint plan={projectPlan} />
                            <CollabMatch plan={projectPlan} onStartChat={handleStartChat} />
                            <UtopianModeCTA onNavigate={handleNavigate} onPublishToCommunity={handlePublishBlueprintToCommunity} />
                        </>
                    ) : (isProjectLoading ? <LoadingSpinner /> : <p className="text-center text-red-500">{error}</p>))
                    : <FeatureLauncher 
                        onNavigate={handleNavigate} idea={idea} setIdea={setIdea} onGenerateBlueprint={handleGenerateBlueprint} isGenerating={isProjectLoading}
                        arenaProjects={arenaProjects} onApplyMasterclass={handleApplyMasterclass} onUpvoteProject={handleUpvoteProject}
                        masterclasses={masterclasses} weeklyPrizes={prizes} requirements={requirements} opportunities={opportunities}
                        onExpressInterest={handleExpressInterest} onPostRequirement={handlePostRequirement} onAcceptRequirement={handleAcceptRequirement}
                        arenaChallenges={arenaChallenges} platformUpdates={platformUpdates} featureFlags={uiConfig.featureFlags}
                        advertisementConfig={uiConfig.featureFlags.showDashboardAdvertisement ? advertisementConfig : null} onOpportunityClick={handleOpportunityClick}
                     />
                );
            case 'pitch': return uiConfig.featureFlags.showToolPitch ? renderTool(PitchInputForm, PitchDisplay, pitchContent, isPitchLoading, handleGeneratePitch) : <FeatureDisabled />;
            case 'learning': return uiConfig.featureFlags.showToolLearningPath ? renderTool(LearningPathInputForm, LearningPathDisplay, learningPathContent, isLearningPathLoading, handleGenerateLearningPath) : <FeatureDisabled />;
            case 'reels': return uiConfig.featureFlags.showToolReels ? renderTool(ReelsInputForm, ReelsDisplay, reelsContent, isReelsLoading, handleGenerateReels) : <FeatureDisabled />;
            case 'compliance': return uiConfig.featureFlags.showToolCompliance ? renderTool(ComplianceInputForm, ComplianceDisplay, complianceContent, isComplianceLoading, handleGenerateCompliance) : <FeatureDisabled />;
            case 'hub': return uiConfig.featureFlags.showNavCommunity ? <Hub onNavigate={handleNavigate} communities={communities} onJoinCommunity={handleJoinCommunity} users={users} featuredUsers={featuredUsers} onStartChat={handleStartChat} requirements={requirements} onPostRequirement={handlePostRequirement} onExpressInterest={handleExpressInterest} onDeleteRequirement={deleteRequirement} featureFlags={uiConfig.featureFlags} /> : <FeatureDisabled />;
            case 'profile': return <ProfilePage userId={viewingProfileId || currentUser!.id} onNavigate={handleNavigate} onStartChat={handleStartChat} arenaProjects={arenaProjects} onUpvoteProject={handleUpvoteProject} posts={posts} handleUpdatePost={updatePost} growthData={growthData} onGenerateGrowth={handleGenerateGrowth} isGrowthLoading={isGrowthLoading} onEditStartupProfile={() => setIsStartupSetupModalOpen(true)} />;
            case 'explore': return uiConfig.featureFlags.showNavCommunity ? <ExploreUsersPage onNavigate={handleNavigate} onStartChat={handleStartChat} requirements={requirements} onPostRequirement={handlePostRequirement} onExpressInterest={handleExpressInterest} onDeleteRequirement={deleteRequirement} /> : <FeatureDisabled />;
            case 'growth': return uiConfig.featureFlags.showToolGrowth ? <StudentGrowthDashboard onNavigate={handleNavigate} growthData={growthData} error={error} onGenerate={handleGenerateGrowth} isLoading={isGrowthLoading} /> : <FeatureDisabled />;
            case 'examiner': return uiConfig.featureFlags.showPageExaminer ? <AIExaminerPage onNavigate={handleNavigate} /> : <FeatureDisabled />;
            case 'admin': return <AccessDenied message="You do not have administrative privileges." />;
            case 'grants': return uiConfig.featureFlags.showToolGrants ? renderTool(GrantsFinderInputForm, GrantsFinderDisplay, grantsContent, isGrantsLoading, handleGenerateGrants) : <FeatureDisabled />;
            case 'funnel': return uiConfig.featureFlags.showToolFunnel ? renderTool(CompetitorInputForm, CompetitorDisplay, competitorData, isCompetitorLoading, handleGenerateCompetitorFunnel) : <FeatureDisabled />;
            case 'rebuild': return uiConfig.featureFlags.showToolRebuild ? renderToolWithRefine(LandingPageRebuildInputForm, LandingPageRebuildDisplay, rebuildContent, isRebuildingLoading, isRefiningLoading, handleGenerateLandingPage, handleRefineLandingPage) : <FeatureDisabled />;
            case 'interview': return uiConfig.featureFlags.showToolInterview ? (interviewState ? <CustomerInterviewSimulator interviewState={interviewState} onAnswerSubmit={handleInterviewAnswer} onRestart={handleStartInterview} /> : <CustomerInterviewInputForm onSubmit={handleStartInterview} />) : <FeatureDisabled />;
            case 'sprint': return <StartupSprintPage onNavigate={handleNavigate} projectPlanIdea={projectPlan?.studentBlueprint.title} />;
            case 'leaderboard': return uiConfig.featureFlags.showPageLeaderboard ? <LeaderboardPage onNavigate={handleNavigate} arenaProjects={arenaProjects} weeklyPrizes={prizes} /> : <FeatureDisabled />;
            case 'learn': return <LearnPage onNavigate={handleNavigate} learningResources={learningResources} />;
            case 'arena': return <ArenaPage onNavigate={handleNavigate} arenaChallenges={arenaChallenges} />;
            case 'arenaChallenge': return activeChallengeId ? <ArenaChallengePage challengeId={activeChallengeId} onNavigate={handleNavigate} onPublishProject={handlePublishProject} arenaChallenges={arenaChallenges} completedDays={completedDays} setCompletedDays={setCompletedDays} onStartChat={handleStartChat} /> : <div>No challenge selected.</div>;
            case 'arenaCreate': return <ArenaCreatePage onNavigate={handleNavigate} />;
            case 'portfolios': return <PortfoliosPage onNavigate={handleNavigate} arenaProjects={arenaProjects} onUpvoteProject={handleUpvoteProject} />;
            case 'publicProfile': return viewingProfileId ? <PublicProfilePage userId={viewingProfileId} onNavigate={handleNavigate} onUpvoteProject={handleUpvoteProject} arenaProjects={arenaProjects} /> : <div>No profile selected.</div>;
            case 'groupPage': return <GroupPage communities={communities} activeCommunityId={activeCommunityId} onSendMessage={sendCommunityMessage} onDeleteMessage={deleteCommunityMessage} onUpdateReaction={updatePostReaction} onNavigate={handleNavigate} onJoinCommunity={joinCommunity} handleLeaveCommunity={handleLeaveCommunity} onStartChat={handleStartChat} />;
            case 'groupInfo': return activeCommunityId ? <GroupInfoPage communityId={activeCommunityId} onNavigate={handleNavigate} onStartChat={handleStartChat} onLeaveCommunity={handleLeaveCommunity} /> : <div>No community selected.</div>;
            case 'opportunities': return <OpportunitiesPage opportunities={opportunities} onOpportunityClick={handleOpportunityClick} />;
            case 'arenaProject': return activeProjectId ? <ArenaProjectPage projectId={activeProjectId} onNavigate={handleNavigate} arenaProjects={arenaProjects} arenaChallenges={arenaChallenges} users={users} onUpvoteProject={handleUpvoteProject} /> : <div>No project selected.</div>;
            case 'masterclassDetail': return activeMasterclassId ? <MasterclassDetailPage masterclassId={activeMasterclassId} onNavigate={handleNavigate} masterclasses={masterclasses} users={users} /> : <div>No masterclass selected.</div>;
            case 'masterclassLive': return activeMasterclassId ? <MasterclassLivePage masterclassId={activeMasterclassId} onNavigate={handleNavigate} masterclasses={masterclasses} /> : <div>No masterclass selected.</div>;
            case 'masterclasses': return <MasterclassesPage masterclasses={masterclasses} onNavigate={handleNavigate} />;
            case 'directMessage': return <DirectMessagePage activePartner={activeChatInfo} onSelectChat={handleStartChat} onNavigate={handleNavigate} />;
            default: return <h2>Page not found</h2>;
        }
    };
    
    if (!session) {
        return authView === 'login' 
            ? <LoginPage onSwitchToSignup={() => setAuthView('signup')} testimonials={testimonials} />
            : <SignupPage onSwitchToLogin={() => setAuthView('login')} />;
    }
    
    if (!currentUser || !uiConfig) {
        return <LoadingSpinner message="Loading your profile..." />;
    }

    if (currentUser.is_admin && activeView === 'admin') {
        return (
            <AdminPanel 
                onNavigate={handleNavigate} onLogout={logout} posts={posts} handleUpdatePost={updatePost} 
                masterclasses={masterclasses} onSaveMasterclass={saveMasterclass} onDeleteMasterclass={deleteMasterclass} 
                onUpdateMasterclassApplicants={updateMasterclassApplicants} opportunities={opportunities} 
                onSaveOpportunity={saveOpportunity} onDeleteOpportunity={deleteOpportunity} communities={communities} 
                onSaveCommunity={saveCommunity} onDeleteCommunity={deleteCommunity} onUpdateCommunityMembers={updateCommunityMembers} 
                platformUpdates={platformUpdates} onSavePlatformUpdate={savePlatformUpdate} onDeletePlatformUpdate={deletePlatformUpdate} 
                onSendNotification={sendNotification} marqueeConfig={marqueeConfig} onSaveMarqueeConfig={saveMarqueeConfig} 
                testimonials={testimonials} onSaveTestimonial={saveTestimonial} onDeleteTestimonial={deleteTestimonial} 
                advertisementConfig={advertisementConfig} onSaveAdvertisementConfig={saveAdvertisementConfig}
                learningResources={learningResources} onSaveLearningResource={saveLearningResource} onDeleteLearningResource={deleteLearningResource}
                saveBulkLearningResources={saveBulkLearningResources} onUpdateArenaProjectStatus={updateArenaProjectStatus}
                onDeleteArenaProject={deleteArenaProject} onOpenAICopilotWithContext={handleOpenAICopilotWithContext}
            />
        );
    }

    const isFullPageGroupView = (activeView === 'groupPage' || activeView === 'groupInfo') && activeCommunityId;

    return (
        <>
            {isInterestModalOpen && <InterestSetupModal onClose={() => setIsInterestModalOpen(false)} />}
            {isStartupSetupModalOpen && <StartupSetupModal onClose={() => setIsStartupSetupModalOpen(false)} />}
            {isCommandBarOpen && <CommandBar onClose={() => setIsCommandBarOpen(false)} onNavigate={(view, id) => { handleNavigate(view, id); setIsCommandBarOpen(false); }} />}
            {selectedMasterclass && <MasterclassApplyModal masterclass={selectedMasterclass} onClose={() => setSelectedMasterclass(null)} onConfirmApplication={handleConfirmApplication} />}
            {isPublishModalOpen && <CompletionModal challengeId={activeChallengeId || undefined} onClose={() => setIsPublishModalOpen(false)} onNavigate={handleNavigate} onPublish={handlePublishProject} submissions={completedDays.reduce((acc, day) => ({ ...acc, [day]: {} }), {})} />}
            {isConversationAIOpen && <ConversationAIModal isOpen={isConversationAIOpen} onClose={() => { setIsConversationAIOpen(false); setAiCopilotContext(null); }} onNavigate={handleNavigate} onGenerateBlueprint={handleGenerateBlueprint} onGeneratePitch={handleGeneratePitch} onGenerateLearningPath={handleGenerateLearningPath} onGenerateReelsContent={handleGenerateReels} onGenerateComplianceDocs={handleGenerateCompliance} onGenerateGrants={handleGenerateGrants} onGenerateCompetitorFunnel={handleGenerateCompetitorFunnel} onGenerateLandingPage={handleGenerateLandingPage} onStartInterview={handleStartInterview} onGenerateGrowthPlan={handleGenerateGrowth} onMarkDayComplete={handleDayCompletion} onOpenCommandBar={() => setIsCommandBarOpen(true)} onLogout={logout} onSearchPlatform={handleSearchPlatform} activeView={activeView} activeChallengeId={activeChallengeId} completedDays={completedDays} arenaChallenges={arenaChallenges} masterclasses={masterclasses} weeklyPrizes={prizes} requirements={requirements} opportunities={opportunities} communities={communities} platformUpdates={platformUpdates} allLeapTools={allLeapTools} users={users} arenaProjects={arenaProjects} activeCommunityId={activeCommunityId} viewingProfileId={viewingProfileId} activeMasterclassId={activeMasterclassId} activeProjectId={activeProjectId} aiCopilotContext={aiCopilotContext} activeOpportunityId={activeOpportunity?.id || null} />}
            {isPostRequirementModalOpen && <PostRequirementModal 
                onClose={() => setIsPostRequirementModalOpen(false)} 
                onPostRequirement={async (newReq) => {
                    if (!currentUser) { throw new Error("You must be logged in to post a requirement."); }
                    try { 
                        await addRequirement(newReq); 
                        setIsPostRequirementModalOpen(false); 
                    } 
                    catch (err: any) { 
                        console.error("Failed to post requirement:", err); 
                        // Throwing so the modal can catch and display it
                        throw err;
                    }
                }} 
            />}
            {activeOpportunity && <OpportunityDetailModal opportunity={activeOpportunity} onClose={() => setActiveOpportunity(null)} />}
            {acceptedRequirementAuthor && <MiniProfileModal user={acceptedRequirementAuthor} onClose={() => setAcceptedRequirementAuthor(null)} onStartChat={(user) => { handleStartChat(user); setAcceptedRequirementAuthor(null); }} onNavigate={(view, id) => { handleNavigate(view, id); setAcceptedRequirementAuthor(null); }} />}
            {viewingCollaborator && <CollaboratorProfileModal collaborator={viewingCollaborator} onClose={() => setViewingCollaborator(null)} />}
            {isPromoVisible && promoConfig && <FloatingPromo onClose={() => { setIsPromoVisible(false); sessionStorage.setItem('promoDismissed', 'true'); }} config={promoConfig} />}
             
            {!isFullPageGroupView && (
                <GlobalHeader 
                    onNavigate={handleNavigate} activeView={activeView} onOpenChatList={handleOpenInbox}
                    unreadCount={totalUnreadCount} featureFlags={uiConfig.featureFlags} marqueeConfig={marqueeConfig}
                    notifications={notifications} markNotificationsAsRead={markNotificationsAsRead}
                />
            )}

            <main className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isFullPageGroupView ? 'hidden' : ''}`}>
                {error && <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 dark:bg-red-200 dark:text-red-800" role="alert">{error}</div>}
                {renderContent()}
            </main>
            
             {isFullPageGroupView && renderContent()}

            {!isFullPageGroupView && !currentUser.is_admin && <FloatingCopilotButton onClick={() => setIsConversationAIOpen(true)} />}
        </>
    );
};

export default App;
