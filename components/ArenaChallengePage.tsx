
import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from "https://esm.sh/canvas-confetti@1.9.3";
import { View, ArenaChallenge, CommunityFeedback, User, ChallengeProgress } from '../types';
import { useAuth } from '../contexts/AuthContext';
import CompletionModal from './CompletionModal';
import { GitHubIcon, FigmaIcon, BackIcon, PinnedIcon, SendIcon, ExpandIcon, CloseIcon, UserPlusIcon, ChatBubbleLeftIcon, CheckIcon } from './Icons';
import { useData } from '../contexts/DataProvider';
import LoadingSpinner from './LoadingSpinner';

interface ArenaChallengePageProps {
    challengeId: string;
    onNavigate: (view: View, contextId?: string) => void;
    onPublishProject: (details: { challengeId: string; title: string; oneLiner: string; dailySubmissions?: any }) => void;
    arenaChallenges: ArenaChallenge[];
    // Removed completedDays/setCompletedDays props as state is now managed internally via DB
    // completedDays: number[]; 
    // setCompletedDays: React.Dispatch<React.SetStateAction<number[]>>;
    onStartChat: (user: User) => void;
}

type FullscreenComponent = 'vitals' | 'team' | 'plan' | 'submissions' | 'resources' | 'feedback';

const ArenaChallengePage: React.FC<ArenaChallengePageProps> = ({ challengeId, onNavigate, onPublishProject, arenaChallenges, onStartChat }) => {
    const { currentUser } = useAuth();
    const { users, fetchChallengeProgress, saveChallengeProgress } = useData();
    const challenge = arenaChallenges.find(c => c.id === challengeId);
    
    const [isLoading, setIsLoading] = useState(true);
    const [progressStatus, setProgressStatus] = useState<'in_progress' | 'completed'>('in_progress');
    const [completedDays, setCompletedDays] = useState<number[]>([]);
    const [activeDay, setActiveDay] = useState<number | null>(1);
    const [submissions, setSubmissions] = useState<{ [key: string]: { githubUrl?: string; figmaUrl?: string; liveDemoUrl?: string; } }>({});
    
    const [feedback, setFeedback] = useState<CommunityFeedback[]>(challenge?.feedback || []);
    const [newFeedback, setNewFeedback] = useState('');
    const [isCompletionModalOpen, setCompletionModalOpen] = useState(false);
    const [fullscreenComponent, setFullscreenComponent] = useState<FullscreenComponent | null>(null);

    // Team Collaboration State
    const [teamMembers, setTeamMembers] = useState<User[]>(currentUser ? [currentUser] : []);
    const [searchQuery, setSearchQuery] = useState('');
    const [assignments, setAssignments] = useState<{ [userId: string]: number }>({});
    const [isTeamSectionOpen, setIsTeamSectionOpen] = useState(false);
    
    // Load progress from DB on mount
    useEffect(() => {
        const loadProgress = async () => {
            if (!challengeId) return;
            setIsLoading(true);
            try {
                const data = await fetchChallengeProgress(challengeId);
                if (data) {
                    setCompletedDays(data.completed_days || []);
                    setSubmissions(data.day_submissions || {});
                    setProgressStatus(data.status || 'in_progress');
                    
                    // Set active day to next available
                    const nextDay = (data.completed_days?.length || 0) + 1;
                    setActiveDay(nextDay <= (challenge?.sprint_plan.length || 0) ? nextDay : (challenge?.sprint_plan.length || 1));
                }
            } catch (err) {
                console.error("Failed to load challenge progress", err);
            } finally {
                setIsLoading(false);
            }
        };
        loadProgress();
    }, [challengeId, fetchChallengeProgress, challenge]);

    const filteredUsers = useMemo(() => {
        if (!searchQuery) return [];
        const teamMemberIds = teamMembers.map(tm => tm.id);
        return users.filter(user => 
            !teamMemberIds.includes(user.id) &&
            user.full_name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, users, teamMembers]);
    
    const handleAddMember = (user: User) => {
        if (!teamMembers.some(tm => tm.id === user.id)) {
            setTeamMembers(prev => [...prev, user]);
            setSearchQuery('');
        }
    };
    
    const handleRemoveMember = (userId: string) => {
        setTeamMembers(prev => prev.filter(tm => tm.id !== userId));
    };

    const handleAssignTask = (userId: string, day: number) => {
        setAssignments(prev => ({...prev, [userId]: day}));
    };

    const allResources = useMemo(() => challenge?.sprint_plan.flatMap(day => day.resources) || [], [challenge]);

    useEffect(() => {
        if (fullscreenComponent) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [fullscreenComponent]);

    if (!challenge) {
        return <div className="text-center p-8">Challenge not found.</div>;
    }
    
    if (isLoading) {
        return <LoadingSpinner message="Loading your challenge progress..." />;
    }

    // If challenge is completed, show a summary/locked view
    if (progressStatus === 'completed' && !isCompletionModalOpen) {
        return (
            <div className="max-w-3xl mx-auto text-center py-12 animate-fade-in">
                <div className="text-6xl mb-4">🏆</div>
                <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-4">
                    Challenge Completed!
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
                    You have successfully completed <strong>{challenge.title}</strong>. Great work!
                </p>
                <div className="p-6 rounded-xl bg-white/40 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-left mb-8">
                    <h3 className="font-bold text-lg mb-4">Your Submissions</h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                         {challenge.sprint_plan.map(day => {
                             const sub = submissions[day.day];
                             if (!sub) return null;
                             return (
                                 <div key={day.day} className="border-b border-slate-200 dark:border-slate-700 pb-2">
                                     <p className="text-sm font-semibold">Day {day.day}: {day.title}</p>
                                     <div className="flex gap-2 mt-1 text-xs">
                                         {sub.githubUrl && <a href={sub.githubUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">GitHub</a>}
                                         {sub.figmaUrl && <a href={sub.figmaUrl} target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:underline">Figma</a>}
                                         {sub.liveDemoUrl && <a href={sub.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">Demo</a>}
                                     </div>
                                 </div>
                             )
                         })}
                    </div>
                </div>
                <div className="flex justify-center gap-4">
                    <button onClick={() => onNavigate('arena')} className="px-6 py-3 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 font-semibold">
                        Back to Arena
                    </button>
                    <button onClick={() => onNavigate('portfolios')} className="px-6 py-3 rounded-lg bg-purple-600 text-white hover:bg-purple-700 font-semibold">
                        View Portfolio
                    </button>
                </div>
            </div>
        );
    }

    const progressPercent = (completedDays.length / challenge.sprint_plan.length) * 100;

    const handleMarkComplete = async (day: number) => {
        let newCompletedDays = completedDays;
        if (!completedDays.includes(day)) {
            newCompletedDays = [...completedDays, day];
            setCompletedDays(newCompletedDays);
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }
        
        const isFinished = newCompletedDays.length >= challenge.sprint_plan.length;
        const newStatus = isFinished ? 'completed' : 'in_progress';
        
        if (newStatus === 'completed') {
            setProgressStatus('completed');
            setCompletionModalOpen(true);
        } else {
            setActiveDay(day + 1);
        }

        // Persist to DB
        try {
            await saveChallengeProgress({
                challenge_id: challenge.id,
                completed_days: newCompletedDays,
                day_submissions: submissions,
                status: newStatus
            });
        } catch (e) {
            console.error("Failed to save progress", e);
            alert("Failed to save progress. Please try again.");
        }
    };
    
    const handleSubmissionChange = (day: number, type: string, value: string) => {
        const newSubmissions = {
            ...submissions,
            [day]: {
                ...(submissions[day] || {}),
                [type]: value,
            }
        };
        setSubmissions(newSubmissions);
        
        // Debounced save could be implemented here, but for now saving on 'Mark Complete' is safer/simpler
        // However, to prevent data loss on refresh before completion, let's save periodically or on blur/change if critical.
        // For simplicity in this request context, we will update local state and rely on 'Mark Complete' 
        // OR add a manual 'Save Draft' button. 
        // Let's do auto-save on change with a small timeout to avoid excessive API calls.
        
        // Note: In a real app, use debouncing. Here we'll just let local state update and rely on explicit save points or navigation guards, 
        // but to meet the prompt "save info if day 1 completed", the `handleMarkComplete` covers the day completion. 
        // To save draft submissions *before* completion, we can add a 'Save Progress' button or auto-save.
    };
    
    const handleSaveDraft = async () => {
        try {
            await saveChallengeProgress({
                challenge_id: challenge.id,
                completed_days: completedDays,
                day_submissions: submissions,
                status: progressStatus
            });
            alert("Draft saved successfully!");
        } catch (e) {
            alert("Failed to save draft.");
        }
    }
    
    const handleAddFeedback = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFeedback.trim() || !currentUser) return;
        const feedbackToAdd: CommunityFeedback = {
            id: `fb-${Date.now()}`,
            author_id: currentUser.id,
            comment: newFeedback,
            rating: 5,
            timestamp: new Date().toISOString(),
        };
        setFeedback(prev => [feedbackToAdd, ...prev]);
        setNewFeedback('');
    };

    const VitalsContent = () => (
        <div className="space-y-2 text-sm">
            <p><strong>Prize Pool:</strong> <span className="text-green-500 font-semibold">{challenge.prize_pool}</span></p>
            <p><strong>Mode:</strong> {challenge.mode}</p>
            <p><strong>Duration:</strong> {challenge.duration}</p>
        </div>
    );

    const TeamContent = () => (
        <div className="mt-4 space-y-4">
            <div>
                <h4 className="font-semibold text-sm mb-2">Current Team</h4>
                {teamMembers.map(member => (
                    <div key={member.id} className="flex items-center gap-2 mb-2 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                        <img src={member.profile_picture_url} alt={member.full_name} className="w-8 h-8 rounded-full" />
                        <div className="flex-grow">
                            <p className="text-sm font-semibold">{member.full_name} {member.id === currentUser?.id ? '(You)' : ''}</p>
                            <p className="text-xs text-purple-500">{assignments[member.id] ? `Assigned: Day ${assignments[member.id]}` : 'No task assigned'}</p>
                        </div>
                        <select onChange={(e) => handleAssignTask(member.id, parseInt(e.target.value))} value={assignments[member.id] || ''} className="text-xs p-1 rounded-md bg-white dark:bg-slate-700">
                            <option value="">Assign...</option>
                            {challenge.sprint_plan.map(day => <option key={day.day} value={day.day}>Day {day.day}</option>)}
                        </select>
                    </div>
                ))}
            </div>
            <div>
                <h4 className="font-semibold text-sm mb-2">Invite Members</h4>
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search users..." className="input-field mb-2" />
                <div className="max-h-32 overflow-y-auto space-y-1">
                    {filteredUsers.map(user => (
                        <div key={user.id} className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-md">
                            <img src={user.profile_picture_url} alt={user.full_name} className="w-6 h-6 rounded-full" />
                            <p className="text-xs flex-grow">{user.full_name}</p>
                            <button onClick={() => onStartChat(user)} className="p-1"><ChatBubbleLeftIcon className="w-4 h-4 text-slate-500"/></button>
                            <button onClick={() => handleAddMember(user)} className="p-1"><UserPlusIcon className="w-4 h-4 text-green-500"/></button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
    
    const SprintPlanContent = () => (
        <>
        {/* Horizontal Timeline */}
        <div className="mb-8 w-full overflow-x-auto pb-4 horizontal-scroll-container" style={{ scrollbarWidth: 'none' }}>
            <div className="flex items-start" style={{ minWidth: `${challenge.sprint_plan.length * 11}rem` }}>
                {challenge.sprint_plan.map((dayPlan, index) => {
                    const isCompleted = completedDays.includes(dayPlan.day);
                    const isActive = activeDay === dayPlan.day;
                    const isUpcoming = !isCompleted && !isActive;

                    return (
                        <React.Fragment key={dayPlan.day}>
                            <div 
                                className="flex flex-col items-center text-center cursor-pointer flex-shrink-0 w-36 px-2"
                                onClick={() => setActiveDay(prev => prev === dayPlan.day ? null : dayPlan.day)}
                            >
                                <p className={`text-xs font-semibold h-8 mb-2 flex items-center transition-colors ${isActive ? 'text-purple-400' : 'text-slate-400'}`}>{dayPlan.title}</p>
                                <div className={`relative w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300
                                    ${isCompleted ? 'bg-green-500 text-white' : ''}
                                    ${isActive ? 'bg-purple-500 text-white ring-4 ring-purple-500/30' : ''}
                                    ${isUpcoming ? 'bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-200' : ''}
                                `}>
                                    {isCompleted ? <div className="animate-check-in"><CheckIcon className="w-4 h-4"/></div> : dayPlan.day}
                                </div>
                            </div>
                            {index < challenge.sprint_plan.length - 1 && (
                                <div className={`flex-grow h-0.5 mt-12 transition-colors duration-500 ${isCompleted ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-700'}`}></div>
                            )}
                        </React.Fragment>
                    )
                })}
            </div>
        </div>

        {/* Active Day Details */}
        {(() => {
            const activeDayPlan = challenge.sprint_plan.find(d => d.day === activeDay);
            if (!activeDayPlan) return (
                <div className="p-6 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-center">
                    <p className="text-slate-500">Select a day to see the details.</p>
                </div>
            );
            return (
                <div className="p-6 rounded-xl bg-slate-100/50 dark:bg-slate-900/30 animate-fade-in" key={activeDay}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-xl">Day {activeDayPlan.day}: {activeDayPlan.title}</h3>
                        <button onClick={handleSaveDraft} className="text-xs font-semibold text-purple-500 hover:underline">Save Draft</button>
                    </div>
                    <div className="space-y-6">
                        <div><h4 className="font-semibold mb-2">🎯 Objective</h4><p className="text-sm">{activeDayPlan.objective}</p></div>
                        <div>
                            <h4 className="font-semibold mb-2">🛠️ LEAP Tools to Use</h4>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {activeDayPlan.tools.length > 0 ? activeDayPlan.tools.map(tool => (
                                    <button key={tool.name} onClick={() => onNavigate(tool.view)} className="flex-shrink-0 p-2 text-left rounded-lg bg-white/70 dark:bg-slate-700/70 w-48 border border-slate-200 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-700">
                                        <p className="text-2xl">{tool.icon}</p>
                                        <p className="font-semibold text-xs">{tool.name}</p>
                                    </button>
                                )) : <p className="text-sm text-slate-500">No specific tools for this day. Keep building!</p>}
                            </div>
                        </div>
                        <div><h4 className="font-semibold mb-2">📥 Actionable Task</h4><p className="text-sm p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">{activeDayPlan.actionableTask}</p></div>
                        
                        <div>
                            <h4 className="font-semibold mb-2">📚 Resources for this task</h4>
                            {activeDayPlan.resources.length > 0 ? (
                                <div className="space-y-2">
                                    {activeDayPlan.resources.map((resource, index) => (
                                        <a 
                                            key={index} 
                                            href={resource.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="flex items-center gap-3 p-3 rounded-lg bg-white/70 dark:bg-slate-700/70 hover:bg-white dark:hover:bg-slate-700 transition-colors group"
                                        >
                                            <span className="text-xl">{resource.type === 'Video' ? '🎥' : '📄'}</span>
                                            <span className="text-sm font-medium text-sky-600 dark:text-sky-400 group-hover:underline">
                                                {resource.title}
                                            </span>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 ml-auto text-slate-400 group-hover:text-sky-500">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                            </svg>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">No specific resources for this day. Explore the Learn tab for more!</p>
                            )}
                        </div>
                        
                        <div>
                            <h4 className="font-semibold mb-2">📎 Submit Your Work for Day {activeDayPlan.day}</h4>
                            <div className="space-y-2">
                                <input type="url" placeholder="GitHub Link" value={submissions[activeDayPlan.day]?.githubUrl || ''} onChange={e => handleSubmissionChange(activeDayPlan.day, 'githubUrl', e.target.value)} className="input-field" />
                                <input type="url" placeholder="Figma Link" value={submissions[activeDayPlan.day]?.figmaUrl || ''} onChange={e => handleSubmissionChange(activeDayPlan.day, 'figmaUrl', e.target.value)} className="input-field" />
                                <input type="url" placeholder="Live Demo Link" value={submissions[activeDayPlan.day]?.liveDemoUrl || ''} onChange={e => handleSubmissionChange(activeDayPlan.day, 'liveDemoUrl', e.target.value)} className="input-field" />
                            </div>
                        </div>

                        {!completedDays.includes(activeDayPlan.day) && (
                            <button onClick={() => handleMarkComplete(activeDayPlan.day)} className="btn-primary w-full mt-4">
                                Mark Day {activeDayPlan.day} as Complete
                            </button>
                        )}
                    </div>
                </div>
            );
        })()}
        </>
    );

    const SubmissionsContent = () => (
         <div className="space-y-3">
            {challenge.sprint_plan.map(dayPlan => (
                <div key={dayPlan.day}>
                    <label className="text-sm font-semibold">Day {dayPlan.day}</label>
                    <div className="space-y-1 mt-1">
                        <input type="url" placeholder="GitHub Link" value={submissions[dayPlan.day]?.githubUrl || ''} onChange={e => handleSubmissionChange(dayPlan.day, 'githubUrl', e.target.value)} className="input-field" />
                        <input type="url" placeholder="Figma Link" value={submissions[dayPlan.day]?.figmaUrl || ''} onChange={e => handleSubmissionChange(dayPlan.day, 'figmaUrl', e.target.value)} className="input-field" />
                        <input type="url" placeholder="Live Demo Link" value={submissions[dayPlan.day]?.liveDemoUrl || ''} onChange={e => handleSubmissionChange(dayPlan.day, 'liveDemoUrl', e.target.value)} className="input-field" />
                    </div>
                </div>
            ))}
             <button onClick={handleSaveDraft} className="w-full mt-4 py-2 bg-purple-600 rounded-lg text-white font-semibold">Save All Drafts</button>
        </div>
    );
    
    const ResourcesContent = () => (
        <div className="space-y-2">
            {allResources.map((res, i) => (<a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="block text-sm p-2 rounded-lg bg-white/70 dark:bg-slate-700/70 hover:bg-white dark:hover:bg-slate-700">{res.type === 'Video' ? '🎥' : '📄'} {res.title}</a>))}
        </div>
    );

    const FeedbackContent = () => (
        <div className="flex flex-col h-full">
            <div className="space-y-2 flex-grow overflow-y-auto pr-2">
                {feedback.map(fb => {
                    const author = users.find(u => u.id === fb.author_id);
                    return ( <div key={fb.id} className="flex gap-2 text-xs p-2 bg-white dark:bg-slate-800 rounded-md"><img src={author?.profile_picture_url} className="w-6 h-6 rounded-full" /><div><p><strong>{author?.full_name}:</strong> {fb.comment}</p></div></div> )
                })}
            </div>
            <form onSubmit={handleAddFeedback} className="flex gap-2 mt-3 flex-shrink-0">
                <input type="text" value={newFeedback} onChange={e => setNewFeedback(e.target.value)} placeholder="Give feedback..." className="input-field text-xs flex-1" />
                <button type="submit" className="text-xs px-2 py-1 bg-purple-500 text-white rounded-md">Post</button>
            </form>
        </div>
    );
    
    const fullscreenContentMap: { [key in FullscreenComponent]: { title: string, content: React.ReactNode } } = {
        vitals: { title: 'Challenge Vitals', content: <VitalsContent /> },
        team: { title: 'Team Collaboration', content: <TeamContent /> },
        plan: { title: 'Your Sprint Plan', content: <SprintPlanContent /> },
        submissions: { title: 'My Submissions', content: <SubmissionsContent /> },
        resources: { title: 'Key Resources', content: <ResourcesContent /> },
        feedback: { title: 'Peer Feedback', content: <FeedbackContent /> },
    };

    return (
        <div className="space-y-8">
            {isCompletionModalOpen && <CompletionModal challengeId={challenge.id} onPublish={onPublishProject} onClose={() => setCompletionModalOpen(false)} onNavigate={onNavigate} submissions={submissions} />}
            
            <header className="pb-4 border-b border-slate-300 dark:border-slate-700">
                <div className="flex flex-wrap gap-2 text-xs font-semibold mb-2">
                    {challenge.topics.map(topic => <span key={topic} className="tag bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">{topic}</span>)}
                    <span className="tag bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">{challenge.duration}</span>
                </div>
                <h1 className="text-3xl font-bold mb-1">{challenge.title}</h1>
                <p className="text-slate-500">{challenge.brief}</p>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                     <div className="p-4 rounded-xl bg-white/40 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between text-sm font-semibold mb-1"><span>Sprint Progress</span><span>{Math.round(progressPercent)}%</span></div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5"><div className="bg-gradient-to-r from-purple-500 to-blue-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div></div>
                    </div>
                    <div className="relative p-6 rounded-xl bg-white/40 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold">Your Sprint Plan</h2>
                            <button onClick={() => setFullscreenComponent('plan')} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                        </div>
                        <SprintPlanContent />
                    </div>
                </div>

                 <div className="lg:col-span-1 space-y-6">
                    <div className="relative p-4 rounded-xl shadow-lg bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="font-bold text-xl">Challenge Vitals</h3>
                            <button onClick={() => setFullscreenComponent('vitals')} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                        </div>
                        <VitalsContent />
                    </div>
                    <div className="relative p-4 rounded-xl shadow-lg bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                        <details open={isTeamSectionOpen} onToggle={(e) => setIsTeamSectionOpen((e.target as HTMLDetailsElement).open)}>
                            <summary className="font-bold text-xl cursor-pointer flex justify-between items-center">
                                Team Collaboration ({teamMembers.length})
                                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFullscreenComponent('team'); }} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                            </summary>
                            <TeamContent />
                        </details>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <h2 className="text-2xl font-bold mb-4">Challenge Assets & Feedback</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="relative p-4 rounded-xl shadow-lg bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 flex flex-col h-80">
                        <div className="flex justify-between items-center mb-3 flex-shrink-0">
                            <h3 className="font-bold text-xl">My Submissions</h3>
                            <button onClick={() => setFullscreenComponent('submissions')} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                        </div>
                        <div className="flex-grow overflow-y-auto pr-2">
                             <SubmissionsContent />
                        </div>
                    </div>
                    <div className="relative p-4 rounded-xl shadow-lg bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 flex flex-col h-80">
                        <div className="flex justify-between items-center mb-3 flex-shrink-0">
                            <h3 className="font-bold text-xl">Key Resources</h3>
                            <button onClick={() => setFullscreenComponent('resources')} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                        </div>
                        <div className="flex-grow overflow-y-auto pr-2">
                             <ResourcesContent />
                        </div>
                    </div>
                    <div className="relative p-4 rounded-xl shadow-lg bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 flex flex-col h-80">
                        <div className="flex justify-between items-center mb-3 flex-shrink-0">
                            <h3 className="font-bold text-xl">Peer Feedback</h3>
                            <button onClick={() => setFullscreenComponent('feedback')} title="Expand" className="p-1 text-slate-500 hover:text-white"><ExpandIcon className="w-5 h-5"/></button>
                        </div>
                        <FeedbackContent />
                    </div>
                </div>
            </div>

            {/* Floating Window Modal */}
            {fullscreenComponent && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 p-4 sm:p-8 flex items-center justify-center animate-fade-in" onClick={() => setFullscreenComponent(null)}>
                    <div 
                        className="relative w-full max-w-3xl max-h-[80vh] bg-white/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-2xl flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                         <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                            <h2 className="text-2xl font-bold">{fullscreenContentMap[fullscreenComponent].title}</h2>
                            <button onClick={() => setFullscreenComponent(null)} title="Close" className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full">
                                <CloseIcon className="w-6 h-6"/>
                            </button>
                        </div>
                        <div className="p-6 flex-grow overflow-y-auto">
                            {fullscreenContentMap[fullscreenComponent].content}
                        </div>
                    </div>
                </div>
            )}

             <style>{`
                @keyframes check-in {
                    from { transform: scale(0.5); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-check-in {
                    animation: check-in 0.3s ease-out forwards;
                }
                .tag { padding: 4px 8px; border-radius: 9999px; }
                .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: rgba(255,255,255,0.7); font-size: 0.75rem; } 
                .dark .input-field { border-color: #475569; background-color: rgba(30,41,59,0.8); }
                .horizontal-scroll-container::-webkit-scrollbar { display: none; }
            `}</style>
        </div>
    );
};

export default ArenaChallengePage;
