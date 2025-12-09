import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Post, View, Masterclass, Opportunity, Community, CommunityMember, PlatformUpdate, Notification, MarqueeConfig, Testimonial, AdvertisementConfig, MasterclassApplicant, FloatingPromoConfig, ArenaChallenge, Prize, LearningResource, ArenaProject, TeamTask, MasterclassInteraction, MasterclassResponse, MasterclassQnA, User } from '../types';
import DashboardOverview from './DashboardOverview';
import UserManagement from './UserManagement';
import PromptLogsViewer from './PromptLogsViewer';
import UIConfigurator from './UIConfigurator';
import ArenaManagement from './ArenaManagement';
import MasterclassManager from './MasterclassManager';
import PrizeManager from './PrizeManager';
import CommunityManagement from './CommunityManagement';
import LearnResourceManagement from './LearnResourceManagement';
import OpportunityManagement from './OpportunityManagement';
import Workspace from './Workspace';
import { 
    ChartBarSquareIcon, UsersIcon, LightBulbIcon, CommunityIcon, BriefcaseIcon, MegaphoneIcon, BellIcon,
    GiftIcon, AdBannerIcon, NewspaperIcon, QuoteIcon, LogsIcon, ArenaIcon, ProjectsIcon, MasterclassIcon, 
    TrophyIcon, ConfigIcon, ChevronIcon, ResourcesIcon, LogoutIcon, SparklesIcon, DesktopComputerIcon, CloseIcon
} from './Icons';
import PlatformUpdateManager from './PlatformUpdateManager';
import FloatingPromoManager from './FloatingPromoManager';
import NotificationManager from './NotificationManager';
import AdvertisementManager from './AdvertisementManager';
import MarqueeManager from './MarqueeManager';
import TestimonialManager from './TestimonialManager';
import { useData } from '../contexts/DataProvider';
import ArenaProjectManagement from './ArenaProjectManagement';
import StartupProfileManagement from './StartupProfileManagement';
import AICopilotMonitor from './AICopilotMonitor';
import RealtimeMonitor from './RealtimeMonitor';
import { supabase } from '../supabaseClient';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';


// ===================================================================================
// =                             Live Control Modal Component                          =
// ===================================================================================
interface MasterclassLiveControlModalProps {
    masterclass: Masterclass;
    onClose: () => void;
}

const MasterclassLiveControlModal: React.FC<MasterclassLiveControlModalProps> = ({ masterclass, onClose }) => {
    const { users } = useData();
    const [interactions, setInteractions] = useState<MasterclassInteraction[]>([]);
    const [responses, setResponses] = useState<MasterclassResponse[]>([]);
    const [studentQuestions, setStudentQuestions] = useState<MasterclassQnA[]>([]);

    const interactionIds = useMemo(() => interactions.map(i => i.id), [interactions]);

    useEffect(() => {
        const fetchInitialData = async () => {
            const { data: interactionsData } = await supabase.from('masterclass_interactions').select('*').eq('masterclass_id', masterclass.id);
            setInteractions(interactionsData || []);
            
            const initialInteractionIds = (interactionsData || []).map(i => i.id);
            if (initialInteractionIds.length > 0) {
                const { data: responsesData } = await supabase.from('masterclass_responses').select('*').in('interaction_id', initialInteractionIds);
                setResponses(responsesData || []);
            }

            const { data: qnaData } = await supabase.from('masterclass_q_and_a').select('*').eq('masterclass_id', masterclass.id).order('created_at', { ascending: false });
            setStudentQuestions(qnaData || []);
        };

        fetchInitialData();

        const interactionsChannel = supabase.channel(`interactions-mc-${masterclass.id}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'masterclass_interactions', filter: `masterclass_id=eq.${masterclass.id}` }, payload => {
                setInteractions(prev => [...prev, payload.new as MasterclassInteraction]);
            }).subscribe();
        
        const responsesChannel = supabase.channel(`responses-mc-${masterclass.id}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'masterclass_responses' }, payload => {
                if(interactionIds.includes(payload.new.interaction_id)) {
                    setResponses(prev => [...prev, payload.new as MasterclassResponse]);
                }
            }).subscribe();

        const qnaChannel = supabase.channel(`qna-mc-${masterclass.id}`)
             .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'masterclass_q_and_a', filter: `masterclass_id=eq.${masterclass.id}` }, payload => {
                 setStudentQuestions(prev => [payload.new as MasterclassQnA, ...prev]);
             }).subscribe();

        return () => { 
            supabase.removeChannel(interactionsChannel);
            supabase.removeChannel(responsesChannel);
            supabase.removeChannel(qnaChannel);
        };
    }, [masterclass.id, interactionIds]);

    const handlePushPoll = async (question: string, options: string[]) => {
        await supabase.from('masterclass_interactions').insert({ masterclass_id: masterclass.id, type: 'POLL', content: { question, options } });
    };

    const handlePushQuestion = async (question: string) => {
         await supabase.from('masterclass_interactions').insert({ masterclass_id: masterclass.id, type: 'QUESTION', content: { question } });
    };

    return (
         <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-4xl h-[90vh] flex flex-col bg-slate-800 rounded-2xl shadow-2xl border border-slate-700" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center border-b border-slate-700">
                    <h3 className="text-xl font-bold">Live Controls: {masterclass.title}</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-5 h-5"/></button>
                </div>
                <div className="flex-grow p-4 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
                    {/* Interaction Creation */}
                    <div className="space-y-4">
                        <NewPollForm onPush={handlePushPoll} />
                        <NewQuestionForm onPush={handlePushQuestion} />
                    </div>
                     {/* Live Data Display */}
                     <div className="space-y-4">
                        <PollResults interactions={interactions} responses={responses} />
                        <StudentQuestions questions={studentQuestions} users={users} />
                    </div>
                </div>
            </div>
         </div>
    );
};

const NewPollForm: React.FC<{ onPush: (q: string, o: string[]) => void }> = ({ onPush }) => {
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']);
    const handleOptionChange = (index: number, value: string) => setOptions(opts => opts.map((o, i) => i === index ? value : o));
    const handlePush = () => {
        if (question.trim() && options.every(o => o.trim())) {
            onPush(question, options.map(o => o.trim()));
            setQuestion('');
            setOptions(['', '']);
        }
    };
    return (
        <div className="p-3 bg-slate-900/50 rounded-lg">
            <h4 className="font-bold mb-2">Push New Poll</h4>
            <input type="text" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Poll Question" className="input-field mb-2" />
            {options.map((opt, i) => <input key={i} type="text" value={opt} onChange={e => handleOptionChange(i, e.target.value)} placeholder={`Option ${i+1}`} className="input-field mb-1 text-sm" />)}
            <div className="flex gap-2 mt-1">
                <button onClick={() => setOptions(o => [...o, ''])} className="text-xs">+ Option</button>
                <button onClick={() => setOptions(o => o.length > 2 ? o.slice(0, -1) : o)} className="text-xs text-red-400">- Option</button>
            </div>
            <button onClick={handlePush} className="btn-primary mt-2 w-full">Push Poll</button>
        </div>
    );
};
const NewQuestionForm: React.FC<{ onPush: (q: string) => void }> = ({ onPush }) => {
    const [question, setQuestion] = useState('');
    const handlePush = () => { if (question.trim()) { onPush(question); setQuestion(''); } };
    return (
        <div className="p-3 bg-slate-900/50 rounded-lg">
            <h4 className="font-bold mb-2">Push Open Question</h4>
            <textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask students something..." rows={3} className="input-field mb-2" />
            <button onClick={handlePush} className="btn-primary w-full">Push Question</button>
        </div>
    );
};
const PollResults: React.FC<{ interactions: MasterclassInteraction[], responses: MasterclassResponse[] }> = ({ interactions, responses }) => {
    const polls = interactions.filter(i => i.type === 'POLL').reverse();
    return (
        <div className="p-3 bg-slate-900/50 rounded-lg">
            <h4 className="font-bold mb-2">Poll Results</h4>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                {polls.map(poll => {
                    const pollResponses = responses.filter(r => r.interaction_id === poll.id);
                    const results = poll.content.options?.map(opt => ({
                        name: opt,
                        votes: pollResponses.filter(r => r.response_data.answer === opt).length
                    })) || [];
                    const totalVotes = pollResponses.length;
                    return (
                        <div key={poll.id}>
                            <p className="text-sm font-semibold">{poll.content.question} <span className="text-xs text-slate-400">({totalVotes} votes)</span></p>
                            <div className="h-40 w-full mt-2">
                                <ResponsiveContainer>
                                    <BarChart data={results} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                        <XAxis type="number" hide />
                                        <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                        <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                                        <Bar dataKey="votes" fill="#8b5cf6" background={{ fill: '#475569' }} radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};
const StudentQuestions: React.FC<{ questions: MasterclassQnA[], users: User[] }> = ({ questions, users }) => (
    <div className="p-3 bg-slate-900/50 rounded-lg">
        <h4 className="font-bold mb-2">Student Q&A</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2 text-sm">
            {questions.map(q => {
                const author = users.find(u => u.id === q.user_id);
                return <div key={q.id} className="p-2 bg-slate-800 rounded-md"><strong>{author?.full_name}:</strong> {q.question_text} <span className="text-xs text-purple-400">({q.upvotes} upvotes)</span></div>
            })}
        </div>
    </div>
);


// ===================================================================================
// =                                  Admin Panel                                    =
// ===================================================================================

type AdminView = 'overview' | 'users' | 'startupProfiles' | 'community' | 'prompts' | 'config' | 'arena' | 'projects' | 'masterclasses' | 'prizes' | 'resources' | 'opportunities' | 'updates' | 'promo' | 'notifications' | 'advertisement' | 'marquee' | 'testimonials' | 'workspace' | 'aiMonitor' | 'realtime';

interface AdminPanelProps {
    onNavigate: (view: View, contextId?: string) => void;
    onLogout: () => void;
    posts: Post[];
    handleUpdatePost: (updatedPost: Post) => void;
    masterclasses: Masterclass[];
    onSaveMasterclass: (masterclass: Masterclass) => Promise<void>;
    onDeleteMasterclass: (id: string) => void;
    onUpdateMasterclassApplicants: (masterclassId: string, updatedApplicants: MasterclassApplicant[]) => void;
    opportunities: Opportunity[];
    onSaveOpportunity: (opportunity: Opportunity) => void;
    onDeleteOpportunity: (id: string) => void;
    communities: Community[];
    onSaveCommunity: (community: Community) => void;
    onDeleteCommunity: (id: string) => void;
    onUpdateCommunityMembers: (communityId: string, updatedMembers: CommunityMember[]) => void;
    platformUpdates: PlatformUpdate[];
    onSavePlatformUpdate: (update: PlatformUpdate) => void;
    onDeletePlatformUpdate: (id: string) => void;
    onSendNotification: (targetUserId: string | 'all', text: string) => Promise<void>;
    marqueeConfig: MarqueeConfig | null;
    onSaveMarqueeConfig: (config: MarqueeConfig) => Promise<void>;
    testimonials: Testimonial[];
    onSaveTestimonial: (testimonial: Testimonial) => void;
    onDeleteTestimonial: (id: string) => void;
    advertisementConfig: AdvertisementConfig | null;
    onSaveAdvertisementConfig: (config: AdvertisementConfig) => void;
    learningResources: LearningResource[];
    onSaveLearningResource: (resource: Partial<LearningResource>) => Promise<void>;
    onDeleteLearningResource: (id: string) => Promise<void>;
    saveBulkLearningResources: (resources: Partial<LearningResource>[]) => Promise<void>;
    onUpdateArenaProjectStatus: (projectId: string, status: string) => Promise<void>;
    onDeleteArenaProject: (projectId: string) => Promise<void>;
    onOpenAICopilotWithContext: (context: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = (props) => {
    const { 
        onNavigate, onLogout, posts, handleUpdatePost, masterclasses, 
        onSaveMasterclass, onDeleteMasterclass, onUpdateMasterclassApplicants, opportunities, 
        onSaveOpportunity, onDeleteOpportunity, communities,
        onSaveCommunity, onDeleteCommunity, onUpdateCommunityMembers,
        platformUpdates, onSavePlatformUpdate, onDeletePlatformUpdate,
        onSendNotification, marqueeConfig, onSaveMarqueeConfig,
        testimonials, onSaveTestimonial, onDeleteTestimonial,
        advertisementConfig, onSaveAdvertisementConfig,
        learningResources, onSaveLearningResource, onDeleteLearningResource,
        saveBulkLearningResources,
        onUpdateArenaProjectStatus,
        onDeleteArenaProject,
        onOpenAICopilotWithContext,
    } = props;

    const { currentUser } = useAuth();
    const { users, promoConfig, savePromoConfig, arenaChallenges, saveArenaChallenge, deleteArenaChallenge, prizes, savePrize, deletePrize, arenaProjects, teamTasks, saveTeamTask, deleteTeamTask } = useData();
    const [activeView, setActiveView] = useState<AdminView>('overview');
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isLiveControlModalOpen, setLiveControlModalOpen] = useState(false);
    const [selectedMasterclassForControls, setSelectedMasterclassForControls] = useState<Masterclass | null>(null);

    const handleOpenLiveControls = (masterclass: Masterclass) => {
        setSelectedMasterclassForControls(masterclass);
        setLiveControlModalOpen(true);
    };

    if (!currentUser?.is_admin) {
        onNavigate('home');
        return null;
    }

    const navItems = [
        { id: 'overview', label: 'Overview', icon: <ChartBarSquareIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'realtime', label: 'Real-time Monitor', icon: <DesktopComputerIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'workspace', label: 'Workspace', icon: <BriefcaseIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'aiMonitor', label: 'AI Monitor', icon: <SparklesIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'users', label: 'Users', icon: <UsersIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'startupProfiles', label: 'Startup Profiles', icon: <LightBulbIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'community', label: 'Community', icon: <CommunityIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'opportunities', label: 'Opportunities', icon: <BriefcaseIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'arena', label: 'Challenges', icon: <ArenaIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'projects', label: 'Arena Projects', icon: <ProjectsIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'masterclasses', label: 'Masterclasses', icon: <MasterclassIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'prizes', label: 'Prizes', icon: <TrophyIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'resources', label: 'Learn Resources', icon: <ResourcesIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'updates', label: 'Platform Updates', icon: <MegaphoneIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'notifications', label: 'Notifications', icon: <BellIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'promo', label: 'Floating Promo', icon: <GiftIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'advertisement', label: 'Ad Banner', icon: <AdBannerIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'marquee', label: 'Marquee Ribbon', icon: <NewspaperIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'testimonials', label: 'Testimonials', icon: <QuoteIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'prompts', label: 'Prompt Logs', icon: <LogsIcon className="w-5 h-5 flex-shrink-0" /> },
        { id: 'config', label: 'UI Config', icon: <ConfigIcon className="w-5 h-5 flex-shrink-0" /> }
    ];

    const activeNavItem = navItems.find(item => item.id === activeView);

    const renderContent = () => {
        switch (activeView) {
            case 'overview': return <DashboardOverview onSwitchAdminView={setActiveView} posts={posts} masterclasses={masterclasses} arenaProjects={arenaProjects} />;
            case 'realtime': return <RealtimeMonitor onNavigate={onNavigate} />;
            case 'users': return <UserManagement />;
            case 'startupProfiles': return <StartupProfileManagement onNavigate={onNavigate} onOpenAICopilotWithContext={onOpenAICopilotWithContext} />;
            case 'community': return <CommunityManagement posts={posts} handleUpdatePost={handleUpdatePost} communities={communities} onSaveCommunity={onSaveCommunity} onDeleteCommunity={onDeleteCommunity} onUpdateCommunityMembers={onUpdateCommunityMembers} />;
            case 'prompts': return <PromptLogsViewer />;
            case 'arena': return <ArenaManagement challenges={arenaChallenges} onSave={saveArenaChallenge} onDelete={deleteArenaChallenge} />;
            case 'projects': return <ArenaProjectManagement projects={arenaProjects || []} challenges={arenaChallenges || []} users={users || []} onNavigate={onNavigate} onUpdateStatus={onUpdateArenaProjectStatus} onDelete={onDeleteArenaProject} />;
            case 'masterclasses': return <MasterclassManager masterclasses={masterclasses} onSave={onSaveMasterclass} onDelete={onDeleteMasterclass} onUpdateApplicants={onUpdateMasterclassApplicants as any} onOpenLiveControls={handleOpenLiveControls} />;
            case 'prizes': return <PrizeManager prizes={prizes} onSave={savePrize} onDelete={deletePrize} />;
            case 'resources': return <LearnResourceManagement learningResources={learningResources} onSave={onSaveLearningResource} onDelete={onDeleteLearningResource} onSaveBulk={saveBulkLearningResources} />;
            case 'opportunities': return <OpportunityManagement opportunities={opportunities} onSave={onSaveOpportunity} onDelete={onDeleteOpportunity} />;
            case 'updates': return <PlatformUpdateManager updates={platformUpdates} onSave={onSavePlatformUpdate} onDelete={onDeletePlatformUpdate} />;
            case 'promo': return <FloatingPromoManager config={promoConfig} onSave={savePromoConfig as any} />;
            case 'advertisement': return <AdvertisementManager config={advertisementConfig} onSave={onSaveAdvertisementConfig} />;
            case 'notifications': return <NotificationManager onSend={onSendNotification} users={users} />;
            case 'marquee': return <MarqueeManager config={marqueeConfig} onSave={onSaveMarqueeConfig} />;
            case 'testimonials': return <TestimonialManager testimonials={testimonials} onSave={onSaveTestimonial} onDelete={onDeleteTestimonial} />;
            case 'config': return <UIConfigurator />;
            case 'workspace': return <Workspace />;
            case 'aiMonitor': return <AICopilotMonitor />;
            default: return <DashboardOverview onSwitchAdminView={setActiveView} posts={posts} masterclasses={masterclasses} arenaProjects={arenaProjects} />;
        }
    };

    return (
        <div className="flex h-screen bg-slate-950 text-slate-300 font-sans">
            {isLiveControlModalOpen && selectedMasterclassForControls && <MasterclassLiveControlModal masterclass={selectedMasterclassForControls} onClose={() => setLiveControlModalOpen(false)} />}
            {/* Sidebar */}
            <aside className={`flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-60'}`}>
                <div className={`flex items-center justify-between h-16 border-b border-slate-800 px-4`}>
                    {!isSidebarCollapsed && (
                        <h1 className={`text-2xl font-extrabold tracking-wider transition-opacity duration-200`}>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-400">LEAP</span>
                        </h1>
                    )}
                     <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400">
                        <ChevronIcon className={`w-5 h-5 transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
                    </button>
                </div>
                <nav className="flex-grow px-3 py-4 space-y-1.5 overflow-y-auto">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id as AdminView)}
                            title={isSidebarCollapsed ? item.label : undefined}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${activeView === item.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                        >
                            {item.icon}
                            <span className={`transition-opacity whitespace-nowrap ${isSidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center justify-between h-16 px-6 bg-slate-950 border-b border-slate-800">
                    <h2 className="text-xl font-semibold text-slate-100">{activeNavItem?.label}</h2>
                    <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-full bg-slate-800 hover:bg-slate-700 text-purple-300 transition-colors">
                            <SparklesIcon className="w-4 h-4" />
                            AI Actions
                        </button>
                        <div className="relative">
                            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-2">
                                <img src={currentUser.profile_picture_url} alt="profile" className="w-9 h-9 rounded-full" />
                            </button>
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-md shadow-lg z-10 animate-fade-in">
                                    <div className="p-2 border-b border-slate-700">
                                        <p className="text-sm font-semibold text-slate-100">{currentUser.full_name}</p>
                                        <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                                    </div>
                                    <button onClick={onLogout} className="w-full text-left flex items-center gap-2 p-2 text-sm text-red-400 hover:bg-red-500/10">
                                        <LogoutIcon className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-6">
                    {renderContent()}
                </main>
            </div>
             <style>{`
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.375rem; background-color: #1e293b; border: 1px solid #334155; color: #cbd5e0; }
                .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; }
                .btn-secondary { padding: 8px 16px; background-color: #4b5563; color: #e5e7eb; border-radius: 8px; font-weight: 600; }
                .btn-danger { padding: 8px 16px; background-color: #dc2626; color: white; border-radius: 8px; font-weight: 600; }
            `}</style>
        </div>
    );
};

export default AdminPanel;