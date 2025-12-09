
// FIX: Removed incorrect import of 'ProjectPlan' from './App' to resolve a circular dependency. The type is defined in this file.

// === Shared Types ===
export type View = 'home' | 'project' | 'pitch' | 'learning' | 'reels' | 'compliance' | 'hub' | 'profile' | 'explore' | 'growth' | 'examiner' | 'admin' | 'grants' | 'funnel' | 'rebuild' | 'interview' | 'sprint' | 'leaderboard' | 'learn' | 'arena' | 'arenaChallenge' | 'arenaCreate' | 'portfolios' | 'publicProfile' | 'groupPage' | 'groupInfo' | 'opportunities' | 'arenaProject' | 'masterclassDetail' | 'workspace' | 'directMessage' | 'opportunityPage' | 'masterclassLive' | 'masterclasses';
export type StartupStage = 'Idea' | 'Prototype' | 'MVP' | 'Early Traction' | 'Early Revenue' | 'Scaling' | 'Pre-Series A' | 'Series A' | 'Series B' | 'Series C' | 'Fundraising' | 'Monetizing';
export type UserRole = 'Student Founder' | 'Admin' | 'Designer' | 'AI Researcher' | 'Mentor' | 'Moderator' | 'founder' | 'Investor' | 'Investor Admin';

export interface Clarification {
    clarificationNeeded: string;
}

export interface ChallengeProgress {
    id: string;
    user_id: string;
    challenge_id: string;
    completed_days: number[];
    day_submissions: { [day: string]: { githubUrl?: string; figmaUrl?: string; liveDemoUrl?: string; } };
    status: 'in_progress' | 'completed';
    completed_at?: string;
}

export interface FloatingPromoConfig {
  id?: number;
  image_url: string | null;
  button_text: string;
  button_url: string;
  updated_at?: string;
}

export interface Advertisement {
  id: string;
  image_url: string | null;
  link?: string;
  mobile_image_url?: string | null;
  mobile_display_mode?: 'aspect' | 'fixed';
}

export interface AdvertisementConfig {
  enabled: boolean;
  interval: number; // in seconds
  ads: Advertisement[];
}

export interface MarqueeConfig {
  enabled: boolean;
  text: string;
  background_color: string;
  text_color: string;
  direction: 'left' | 'right';
  height: number;
  speed: number; // Animation duration in seconds
}

// --- User & Profile Related ---
export interface UserActivity {
  view: View;
  viewName: string;
  contextId?: string | null;
  timestamp: string;
}

export interface StartupBlueprint {
  id: string;
  user_id: string;
  created_at: string;
  title: string;
  tagline: string;
  blueprint_data: ProjectPlan;
}

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  institution: string;
  degree: string;
  education_level?: string;
  graduation_year: string;
  skills: string;
  interests: string;
  is_admin: boolean;
  bio: string;
  profile_picture_url: string;
  location: string;
  startup?: StartupProfile;
  blueprint?: StartupBlueprint;
  xp?: number;
  badges?: Badge[];
  notifications?: Notification[];
  upvoted_projects?: string[];
  mvp_projects?: MvpProject[];
  total_mvp_score?: number;
  sprint_consistency_score?: number;
  joined_communities?: string[];
  status?: 'active' | 'suspended' | 'banned';
  journey_progress?: UserJourneyProgress;
  last_active?: string;
  activity?: UserActivity;
  // Supabase specific
  created_at?: string;
  updated_at?: string;
  // Local only
  followers?: string[];
  following?: string[];
  password?: string;
}

export interface StartupProfile {
    id?: string;
    user_id?: string;
    name: string;
    one_liner: string;
    domain: 'EdTech' | 'FinTech' | 'D2C' | 'AgriTech' | 'B2B SaaS' | 'Web3' | 'HealthTech' | 'Other';
    product_type: 'Software' | 'Marketplace' | 'B-school' | 'AI tool' | 'NGO' | 'Service-based' | 'Other';
    target_audience: string;
    stage: StartupStage;
    team_members: string | string[];
    has_tech_team: boolean;
    website?: string;
    logo?: string;
    customer_acquisition_channels?: string | string[];
    metrics?: {
        weeklyActiveUsers: number;
        monthlyActiveUsers: number;
        totalUsers: number;
        monthlyRevenue: number;
        engagementRate: number;
        userAcquisition: number;
        churnRate: number;
        cac?: number;
        ltv?: number;
    };
    created_at?: string;
    updated_at?: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Notification {
  id: string;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  link: string | null;
  type: string;
  sender_id: string | null;
  sender_type: 'user' | 'system';
}

export interface MvpProject {
    sprint_id: string;
    project_name: string;
    submission_date: string;
    status: 'In-progress' | 'Submitted' | 'Rated' | 'Winner';
    submission_details: SprintSubmission;
    evaluation: SprintEvaluation;
    ai_summary: string;
    public: boolean;
    earned_xp: number;
}

export interface UserJourneyProgress {
  ideaGenerated?: boolean;
  pitchGenerated?: boolean;
  growthPlanGenerated?: boolean;
  startupPromptDismissed?: boolean;
}

// --- Project Builder ---
export interface ProjectPlan {
  problemUnderstanding: { rephrased: string; targetAudience: string; };
  solution: { description: string; features: string[]; };
  businessModel: { revenueStreams: { stream: string; description: string; }[]; pricingStrategy: string; };
  goToMarketStrategy: { channels: { channel: string; description: string; }[]; first1000UsersPlan: string; };
  mvpRoadmap: { phase: string; duration: string; features: string[]; }[];
  mvpFlowchart: string;
  techStack: { description: string; recommendations: { name: string; tool: string; reason: string; }[]; };
  codeSnippet: { title: string; language: string; code: string; };
  geminiIntegration: { suggestion: string; apiEndpoint: string; };
  learningResources: { title: string; url: string; }[];
  studentBlueprint: { title: string; tagline: string; };
  collaboratorMatches: CollaboratorProfile[];
}

export interface CollaboratorProfile {
  id: string;
  name: string;
  leapScore: number;
  location: string;
  matchType: string;
  matchReason: string;
  matchPercent?: number; // Added for percentage display
  topSkills: string[];
  availability?: string;
  icebreaker: string;
  avatarUrl: string;
}

export type ApiResponse = ProjectPlan | Clarification;

// --- Pitch Generator ---
export interface PitchGeneratorResponse {
    nameSuggestions: { name: string; rationale: string; domains: string[]; }[];
    oneLiner: string;
    elevatorPitch: string;
    pitchDeck: PitchDeckSlide[];
    videoScript: string;
    linkedInPost: string;
}

export interface PitchDeckSlide {
    title: string;
    content: string[];
}

export interface PDFOptions {
  logo: string | null;
  accentColor: string;
  companyName: string;
  tagline: string;
}

export type PitchDeckTemplate = 'modern' | 'classic' | 'trendy';
export type PitchApiResponse = PitchGeneratorResponse | Clarification;

// --- Learning Path ---
export interface LearningPath {
  youtubePlaylist: { title: string; url: string; description: string; }[];
  techStackCrashCourse: { name: string; description: string; url: string; }[];
  caseStudies: { startupName: string; summary: string; keyTakeaways: string[]; }[];
  roadmap: { week: number; title: string; tasks: string[]; }[];
}

export type LearningPathApiResponse = LearningPath | Clarification;

// --- Reels-to-Riches AI ---
export interface ReelsContentInput {
  startupName: string;
  domain: string;
  stage: 'Idea' | 'MVP' | 'Launch' | 'Revenue';
  platforms: ('Instagram' | 'LinkedIn' | 'YouTube Shorts')[];
  language: 'English' | 'Hindi' | 'Hinglish';
}

export interface ContentIdea {
    platform: 'Instagram' | 'LinkedIn' | 'YouTube Shorts';
    idea: { hook: string; purpose: string; title: string; };
    script: { shortCaption: string; longDescription: string; hashtags: string[]; };
    audio: { recommendation: string; };
    storyboard: { scenes: string[]; moodboard: string; transitions: string; };
    cta: { suggestion: string; };
}

export type ReelsContentResponse = ContentIdea[];
export type ReelsContentApiResponse = ReelsContentResponse | Clarification;

// --- Startup Compliance AI ---
export interface ComplianceInput {
    startupName: string;
    numFounders: number;
    businessType: string;
    targetCustomers: 'India' | 'International';
    registrationType: 'Not registered yet' | 'Individual' | 'Partnership' | 'Private Limited (Pvt Ltd)' | 'LLP';
}

export interface ComplianceResponse {
    registrationGuide: { title: string; summary: string; steps: { step: number; title: string; description: string; link: string; notes: string; }[]; estimatedTime: string; estimatedCost: string; };
    cofounderAgreement: { title: string; description: string; template: string; };
    nda: { title: string; description: string; template: string; };
    taxChecklist: { title: string; items: { title: string; details: string; link: string; }[]; };
    pitchSafeDeck: { title: string; footerText: string; disclaimerText: string; sharingTips: string[]; };
}

export type ComplianceApiResponse = ComplianceResponse | Clarification;

// --- AI Growth Dashboard ---
export type StartupDataInput = StartupProfile & NonNullable<StartupProfile['metrics']>;

export interface StudentGrowthDashboardResponse {
  weeklyTarget: { metric: string; targetValue: string; rationale: string; };
  sprintPlan: { day: number; task: string; focus: string; }[];
  kpisToTrack: { metric: string; reason: string; }[];
  mentorUpdateEmail: { subject: string; body: string; };
}

export type StudentGrowthDashboardApiResponse = StudentGrowthDashboardResponse | Clarification;

// --- Grants & Funding Finder ---
export interface GrantsFinderInput {
    startupIdea: string;
    startupStage: 'Idea' | 'Prototype' | 'MVP' | 'Post-Revenue' | 'Scaling';
    industryDomain: 'EdTech' | 'FinTech' | 'HealthTech' | 'AgriTech' | 'SaaS' | 'DeepTech' | 'D2C' | 'Other';
}

export interface FundingOption {
    title: string;
    type: 'Government Grant' | 'CSR Grant' | 'Angel Funding' | 'VC Funding' | 'Competition';
    amount: string;
    eligibility: string;
    applicationDeadline: string;
    applicationLink: string;
    autoFilledFields: { [key: string]: string };
}

export interface GrantsFinderResponse {
    recommendedFundingOptions: FundingOption[];
    notes: string;
}

export type GrantsFinderApiResponse = GrantsFinderResponse | Clarification;

// --- Competitor Funnel AI ---
export interface CompetitorFunnelInput {
    competitorName: string;
    websiteUrl: string;
    industry: string;
    userStartupStage: 'Idea' | 'MVP' | 'Growing' | 'Funded';
}

export interface CompetitorFunnelResponse {
    competitorName: string;
    overview: string;
    acquisitionFunnel: { awareness: { channel: string; description: string; }[]; conversion: { step: string; description: string; }[]; retention: { channel: string; description: string; }[]; funnelFlowchart: string; };
    adSpend: { totalMonthlyEstimate: number; channels: { platform: string; spend: number; }[]; };
    topLandingPages: { url: string; screenshotUrl: string; estimatedCtr: string; estimatedBounceRate: string; analysis: string; }[];
    techStack: { category: string; tools: { name: string; logoUrl: string; }[]; }[];
    suggestedLandingPage: { headline: string; subheadline: string; ctaButtonText: string; sections: { name: string; content: string[]; }[]; earlyUserCallout: string; };
}

export type CompetitorFunnelApiResponse = CompetitorFunnelResponse | Clarification;

// --- Landing Page Rebuild AI ---
export interface LandingPageRebuildInput {
    startupName: string;
    domain: 'EdTech' | 'FinTech' | 'SaaS' | 'D2C' | 'HealthTech' | 'Other';
    targetAudience: string;
    inspirationUrl: string;
    primaryGoal: 'Signups' | 'Waitlist' | 'App Download' | 'Sales';
}

export interface LandingPageRebuildResponse {
    pageTitle: string;
    fullHtml: string;
    conversionStrategy: string;
    inspirationSource: string;
}

export type LandingPageRebuildApiResponse = LandingPageRebuildResponse | Clarification;

export interface LandingPageRefineInput {
    originalHtml: string;
    refinementRequest: string;
    startupName: string;
    primaryGoal: string;
}

// --- Customer Interview Simulator ---
export type InterviewMode = 'Soft' | 'Realistic' | 'Tough';

export interface CustomerInterviewInput {
    startupName: string;
    pitch: string;
    targetUser: string;
    industry: string;
    mode: InterviewMode;
}

export interface InterviewState {
    status: 'generating_persona' | 'asking_question' | 'evaluating_answer' | 'finished' | 'error';
    persona: { name: string; occupation: string; attitude: string; avatarUrl: string; } | null;
    questions: string[];
    currentQuestionIndex: number;
    history: { question: string; answer: string; evaluation: InterviewEvaluation; }[];
    finalScore: number;
    error: string | null;
    mode: InterviewMode;
}

export interface InterviewStartResponse {
    persona: { name: string; occupation: string; attitude: string; avatarUrl: string; };
    questions: string[];
}

export type InterviewStartApiResponse = InterviewStartResponse | Clarification;

export interface InterviewEvaluation {
    feedback: string;
    score: number;
    customerMood: 'Skeptical' | 'Neutral' | 'Interested';
}

export type InterviewEvaluationApiResponse = InterviewEvaluation | Clarification;

// --- Community & Arena ---
export interface ArenaProject {
    id: string;
    challenge_id?: string;
    title: string;
    one_liner: string;
    problem: string;
    persona_description: string;
    features: string[];
    stack: string[];
    demo_url?: string;
    learnings: string;
    status: 'published' | 'draft' | 'approved' | 'rejected';
    upvotes: number;
    author_id: string;
    created_at: string;
    cover_image_url: string;
    daily_submissions?: { [day: string]: { githubUrl?: string; figmaUrl?: string; liveDemoUrl?: string; } };
}

export interface Reaction {
  emoji: string;
  user_id: string;
}

export interface Post {
    id: string;
    author_id: string;
    content: string;
    timestamp: string; // Kept for display, created_at is source of truth
    created_at: string;
    reactions?: Reaction[];
    comments: Comment[];
    community_id?: string;
    status?: 'published' | 'pending' | 'rejected';
    reply_to?: string | null;
}

export interface Requirement {
  id: string;
  title: string;
  description: string;
  tags: string[];
  author_id: string;
  interested_user_ids: string[];
  created_at: string;
  expires_at?: string;
}

export interface Comment {
    id: string;
    author_id: string;
    content: string;
    created_at: string;
}

// --- AI Examiner ---
export interface AIEvaluation {
  overallScore: number;
  strengths: string[];
  areasForImprovement: { area: string; suggestion: string; }[];
  suggestedResources: { title: string; url: string; description: string; }[];
}
export type AIEvaluationApiResponse = AIEvaluation | Clarification;

// --- Startup Sprint ---
export interface SprintSubmission {
    projectName: string;
    ideaSummary: string;
    designLink: string;
    buildLink: string;
    demoLink: string;
    teamInfo: string;
    noCodeTool: string;
    features: string[];
}

export interface SprintEvaluation {
    startupReadinessScore: number;
    strengthWeaknessReport: {
        strengths: string[];
        weaknesses: string[];
    };
    investorQuestions: string[];
    growthSuggestions: {
        nextWeekActions: string[];
        pitchImprovements: string[];
        toolRecommendations: { name: string; url: string }[];
    }
}
export type SprintEvaluationApiResponse = SprintEvaluation | Clarification;

export interface SprintChallenge {
    id: string;
    title: string;
    problemBrief: string;
    targetUser: string;
    mvpBrief: string;
    durationHours: number;
    endDate: string;
}
export type SprintChallengeApiResponse = SprintChallenge | Clarification;

// --- Internal Workspace ---
export interface TeamTask {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  status: 'To Do' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  assignee_id: string | null;
  reporter_id: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  comments: TaskComment[]; // This is a client-side joined property
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string;
  text: string;
  created_at: string;
}

export interface TeamChatMessage {
  id: string;
  workspace_id: string;
  author_id: string;
  text: string;
  created_at: string;
}

export interface WorkspaceActivity {
  id: string;
  workspace_id: string;
  actor_id: string;
  action: string;
  task_id?: string | null;
  details?: { [key: string]: any } | null;
  created_at: string;
  // Client-side joined properties
  task_title?: string;
}

export interface WorkspaceMember {
    workspace_id: string;
    user_id: string;
    role: 'Admin' | 'Member';
    joined_at: string;
}


// --- MockDB specific types (some are now DB types) ---
export interface TrendingIdea {
    emoji: string;
    title: string;
    description: string;
    domain: string;
}

export interface Testimonial {
    id: string;
    name: string;
    role: string;
    quote: string;
    avatar_url: string;
}

export interface PromptLog {
    id: string;
    user_id: string;
    timestamp: string;
    tool: string;
    prompt: string;
    response: string;
}

export interface ActivityFeedItem {
    id: string;
    type: string;
    timestamp: string;
    text: string;
    user_id?: string;
}

export interface CommunityMember {
  user_id: string;
  role: 'Member' | 'Moderator' | 'Group Admin';
}

export type CommunityCategory = 'Startup' | 'Tech' | 'Marketing' | 'Investment' | 'General';

export interface Community {
    id: string;
    name: string;
    description: string;
    category: CommunityCategory;
    cover_image_url?: string;
    capacity?: number;
    visibility: 'Public' | 'Private';
    status: 'Active' | 'Inactive';
    pinned?: boolean;
    members: CommunityMember[];
    campus: string;
    rules?: string[];
    creation_date?: string;
    pinned_announcement?: {
        text: string;
        author_id: string;
    };
    owner_id?: string;
}


export interface LearningResource {
    id: string;
    title: string;
    url: string;
    category: 'Fundraising' | 'No-Code' | 'Growth' | 'AI' | 'General';
    type: 'Video' | 'Tool' | 'Article' | 'Tutorial';
    description?: string;
    tags?: string[];
    visibility?: 'public' | 'private' | 'draft';
    release_date?: string;
    created_at?: string;
    updated_at?: string;
}

export interface ToolRecommendation {
    name: string;
    icon: string;
    description: string;
    view: View;
}

export interface MasterclassApplicant {
  user_id: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  motivation: string;
  applied_at: string;
  profile: User;
}

export interface Masterclass {
    id: string;
    speaker_name: string;
    speaker_photo_url: string;
    title: string;
    date_time: string;
    session_type: 'LIVE' | 'RECORDING';
    status: 'Open' | 'Closed' | 'Limited Seats';
    seat_limit: number;
    brief_url?: string;
    applicants?: MasterclassApplicant[];
    join_url?: string;
    agenda?: string[];
    duration_minutes?: number;
    created_at?: string;
    link_type?: 'youtube' | 'external';
}

export interface Prize {
    id: string;
    rank: string;
    icon: string;
    title: string;
    subtitle: string;
    tag: string;
}

export interface PlatformUpdate {
    id: string;
    tag: string;
    icon: string;
    title: string;
    description: string;
    timestamp: string;
    cta: { text: string; view?: View; };
    is_new?: boolean;
}

export interface ArenaChallenge {
    id: string;
    title: string;
    duration: string;
    mode: 'Team' | 'Solo';
    prize_pool: string;
    topics: string[];
    brief: string;
    sprint_plan: {
        day: number;
        title: string;
        objective: string;
        tools: ToolRecommendation[];
        actionableTask: string;
        resources: { title: string; type: 'Video' | 'Article'; url: string }[];
        communityPrompt: string;
    }[];
    submissions: { [userId: string]: SprintSubmission };
    feedback: CommunityFeedback[];
    prizes?: { title: string; description: string; icon: string; }[];
}

export interface CommunityFeedback {
    id: string;
    author_id: string;
    comment: string;
    rating: number;
    timestamp: string;
}

// --- Opportunities ---
export type OpportunityCategory = 'Internship' | 'Event' | 'Funding' | 'Collaboration' | 'Update';

export interface Opportunity {
    id: string;
    title: string;
    description: string;
    image_url?: string;
    external_link?: string;
    category: OpportunityCategory;
    status: 'Active' | 'Inactive';
    created_at: string;
    updated_at: string;
    // New fields for page builder
    display_type?: 'modal' | 'page';
    headline?: string;
    body_content?: string;
    cta_text?: string;
    cta_action?: 'link' | 'apply_masterclass' | 'join_community';
    cta_target_id?: string; // ID of masterclass or community
}

// --- Real-time Messaging ---
export interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
  reactions?: Reaction[];
  reply_to?: string | null;
}

// --- AI Conversation Logging ---
export interface AIConversation {
  id: string;
  user_id: string;
  created_at: string;
  summary?: string;
  system_instruction: string;
}

export interface AIConversationMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'model';
  content: string;
  created_at: string;
  function_calls?: any;
  function_responses?: any;
}

// --- Masterclass Live Features ---
export interface MasterclassInteraction {
  id: string;
  masterclass_id: string;
  type: 'POLL' | 'QUESTION';
  content: {
    question: string;
    options?: string[]; // For POLL
  };
  is_active: boolean;
  created_at: string;
}

export interface MasterclassResponse {
  id: number;
  interaction_id: string;
  user_id: string;
  response_data: {
    answer: string; // For POLL, the option selected. For QUESTION, the text answer.
  };
  created_at: string;
}

export interface MasterclassQnA {
  id: string;
  masterclass_id: string;
  user_id: string;
  question_text: string;
  upvotes: number;
  is_answered: boolean;
  created_at: string;
  upvoted_by?: string[]; // Client-side helper
}