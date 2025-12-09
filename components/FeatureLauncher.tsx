
import React, { useState, useEffect } from 'react';
import { View, ArenaProject, Masterclass, PlatformUpdate, Prize, Requirement, ArenaChallenge, AdvertisementConfig, Opportunity } from '../types';
import { useAuth } from '../contexts/AuthContext';
import ToolCard from './ToolCard';
import InputForm from './InputForm';
import Leaderboard from './Leaderboard';
import StartupSprint from './StartupSprint';
import WeeklyPrizes from './WeeklyPrizes';
import Masterclasses from './Masterclasses';
import StudentRequirements from './StudentRequirements';
import OpportunityCard from './OpportunityCard';

interface FeatureLauncherProps {
  onNavigate: (view: View, profileId?: string) => void;
  idea: string;
  setIdea: (idea: string) => void;
  onGenerateBlueprint: (idea: string) => void;
  isGenerating: boolean;
  arenaProjects: ArenaProject[];
  onApplyMasterclass: (masterclass: Masterclass) => void;
// FIX: The onUpvoteProject handler in App.tsx only takes one argument (projectId). The boolean is calculated internally.
  onUpvoteProject: (projectId: string) => void;
  masterclasses: Masterclass[];
  weeklyPrizes: Prize[];
  requirements: Requirement[];
  opportunities: Opportunity[];
  onExpressInterest: (requirementId: string) => void;
  onPostRequirement: () => void;
  onAcceptRequirement: (authorId: string) => void;
  arenaChallenges: ArenaChallenge[];
  platformUpdates: PlatformUpdate[];
  featureFlags: { [key: string]: boolean };
  advertisementConfig: AdvertisementConfig | null;
  onOpportunityClick: (opportunity: Opportunity) => void;
  onEditStartupProfile?: () => void; // New prop for manual trigger
}

const allAiCopilotTools = [
    { view: 'pitch' as View, icon: '💰', title: 'AI Pitch Deck Copilot', description: 'Get an investor-grade analysis of your pitch and fundraising readiness.', flag: 'showToolPitch' },
    { view: 'grants' as View, icon: '💸', title: 'Govt. Grant Finder', description: 'Discover personalized funding opportunities and schemes for your startup.', flag: 'showToolGrants' },
    { view: 'growth' as View, icon: '📈', title: 'AI Growth Plan Generator', description: 'Receive a personalized 30-60-90 day execution plan to scale your idea.', flag: 'showToolGrowth' },
    { view: 'interview' as View, icon: '👤', title: 'Customer Interview Simulator', description: 'Simulate interviews with an AI persona to validate your product idea.', flag: 'showToolInterview' },
    { view: 'learning' as View, icon: '🧭', title: 'AI Learning Roadmap', description: 'Generate a custom 30-day learning path with resources for your startup goal.', flag: 'showToolLearningPath' },
    { view: 'reels' as View, icon: '🎥', title: 'Reels-to-Riches AI', description: 'Generate viral content ideas, scripts, and storyboards for social media.', flag: 'showToolReels' },
    { view: 'funnel' as View, icon: '🔭', title: 'Competitor Funnel AI', description: 'Reverse-engineer your competitor\'s growth and marketing strategy.', flag: 'showToolFunnel' },
    { view: 'rebuild' as View, icon: '✨', title: 'Landing Page Rebuilder', description: 'Recreate a high-converting landing page inspired by successful startups.', flag: 'showToolRebuild' },
    { view: 'compliance' as View, icon: '🛡️', title: 'Startup Compliance AI', description: 'Generate essential legal documents like NDAs and co-founder agreements.', flag: 'showToolCompliance' },
];

const ArenaCTA: React.FC<{ onNavigate: (view: View) => void; }> = ({ onNavigate }) => (
    <div className="animate-fade-in">
        <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-sky-500 to-teal-500">
                    🏆 Startup Arena
                </span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6 max-w-2xl mx-auto">
                Real Challenges. Real Projects. Real Visibility. Join curated startup challenges, build full MVPs, and publish them to your own LEAP portfolio.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
                <button onClick={() => onNavigate('arena')} className="px-6 py-2.5 font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700 futuristic-button">
                    🔥 Browse Challenges
                </button>
                <button onClick={() => onNavigate('portfolios')} className="px-6 py-2.5 font-semibold rounded-lg text-slate-800 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 futuristic-button">
                    💼 View Student Portfolios
                </button>
                 <button onClick={() => onNavigate('arenaCreate')} className="px-6 py-2.5 font-semibold rounded-lg text-slate-800 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 futuristic-button">
                    🚀 Launch Your Startup Now
                </button>
            </div>
        </div>
    </div>
);

const UpdateCard: React.FC<{ update: PlatformUpdate; onNavigate: (view: View) => void; }> = ({ update, onNavigate }) => {
    const cardContent = (
        <div className="relative h-full flex flex-col p-5 rounded-2xl group-hover:shadow-xl dark:group-hover:shadow-purple-500/20">
            {update.is_new && <div className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-purple-500 animate-pulse z-10"></div>}
            <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{update.icon}</span>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300`}>{update.tag}</span>
            </div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{update.title}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 flex-grow">{update.description}</p>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-glass-border flex justify-between items-center">
                <p className="text-xs text-slate-500 dark:text-slate-500">{update.timestamp}</p>
                <button 
                    onClick={(e) => { e.stopPropagation(); update.cta.view && onNavigate(update.cta.view) }}
                    className="px-4 py-1.5 text-xs font-semibold rounded-full bg-slate-200 text-slate-900 hover:bg-white transition-colors"
                >
                    {update.cta.text}
                </button>
            </div>
        </div>
    );
    
    return (
         <div className="premium-card flex-shrink-0 w-80 h-full snap-start group rounded-2xl">
            {cardContent}
        </div>
    )
};


const UpdatesSection: React.FC<{ onNavigate: (view: View) => void; updates: PlatformUpdate[]; }> = ({ onNavigate, updates }) => (
    <div className="my-16 animate-fade-in">
        <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-slate-100 mb-2">📢 Latest Updates from LEAP</h2>
        <p className="text-lg text-center text-slate-500 dark:text-slate-400 mb-8">New features, opportunities, and community highlights.</p>
        <div 
            className="flex gap-6 pb-4 -mx-4 px-4 overflow-x-auto scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            {updates.map(update => (
                <UpdateCard key={update.id} update={update} onNavigate={onNavigate} />
            ))}
        </div>
        <style>{`.overflow-x-auto::-webkit-scrollbar { display: none; }`}</style>
    </div>
);


const AdvertisementSlider: React.FC<{ config: AdvertisementConfig }> = ({ config }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (!config.enabled || config.ads.length <= 1) return;

        const timer = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % config.ads.length);
        }, config.interval * 1000);

        return () => clearInterval(timer);
    }, [config]);

    if (!config.enabled || config.ads.length === 0) {
        return null;
    }

    const currentAd = config.ads[currentIndex];
    
    // Determine if the current ad should use fixed height on mobile
    const useFixedHeightOnMobile = currentAd?.mobile_display_mode === 'fixed';

    return (
        <div className={`relative w-full rounded-2xl overflow-hidden group shadow-lg border-2 border-white/10 bg-slate-900 transition-all duration-300 ease-in-out`}>
            {/* Spacer Container */}
            {/* If Fixed Height Mode on Mobile: We enforce a height (h-72) and hide the spacer image on mobile. */}
            {/* If Aspect Mode on Mobile: The spacer image determines height. */}
            <div className={`relative w-full ${useFixedHeightOnMobile ? 'h-72 md:h-auto' : ''}`}>
                
                {/* Spacer Image - drives height when in Aspect Mode or on Desktop */}
                <div className={`relative w-full ${useFixedHeightOnMobile ? 'hidden md:block' : 'block'}`}>
                    {/* Using picture to ensure correct aspect ratio spacer is used on mobile if a mobile image exists */}
                    <picture>
                        <source media="(max-width: 767px)" srcSet={currentAd?.mobile_image_url || currentAd?.image_url || ''} />
                        <img 
                            src={currentAd?.image_url || ''} 
                            alt="" 
                            className="w-full h-auto opacity-0 pointer-events-none"
                            aria-hidden="true"
                        />
                    </picture>
                </div>

                {config.ads.map((ad, index) => {
                    const isClickable = ad.link && ad.link.trim() !== '';
                    const AdContainer = isClickable ? 'a' : 'div';
                    const containerProps = isClickable ? {
                        href: ad.link,
                        target: "_blank",
                        rel: "noopener noreferrer",
                    } : {};
                    
                    const isAdFixedMobile = ad.mobile_display_mode === 'fixed';

                    return (
                        <AdContainer
                            key={ad.id}
                            {...containerProps}
                            className={`absolute inset-0 transition-opacity duration-1000 ${currentIndex === index ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                        >
                            <picture>
                                {/* Mobile Image Source */}
                                <source media="(max-width: 767px)" srcSet={ad.mobile_image_url || ad.image_url || ''} />
                                {/* Desktop Image Source (Default) */}
                                <img 
                                    src={ad.image_url || ''} 
                                    alt="Advertisement" 
                                    className={`w-full h-full ${isAdFixedMobile ? 'object-cover md:object-fill' : 'object-fill'}`} 
                                    // Explanation:
                                    // If Fixed Mode on Mobile: Use object-cover to fill the fixed height container without distortion (cropping occurs).
                                    // If Aspect Mode on Mobile (or Desktop): Container matches image ratio via spacer, so object-fill works perfectly.
                                />
                            </picture>
                        </AdContainer>
                    );
                })}
            </div>
            
            {config.ads.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                    {config.ads.map((_, index) => (
                        <button
                            key={index}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentIndex(index); }}
                            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 shadow-sm ${currentIndex === index ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};


const FeatureLauncher: React.FC<FeatureLauncherProps> = ({ onNavigate, idea, setIdea, onGenerateBlueprint, isGenerating, arenaProjects, onApplyMasterclass, onUpvoteProject, masterclasses, weeklyPrizes, requirements, opportunities, onExpressInterest, onPostRequirement, onAcceptRequirement, arenaChallenges, platformUpdates, featureFlags, advertisementConfig, onOpportunityClick, onEditStartupProfile }) => {
    const { currentUser } = useAuth();
    
    const aiCopilotTools = allAiCopilotTools.filter(tool => featureFlags[tool.flag]);

    if (!currentUser || ['founder', 'Investor', 'Investor Admin'].includes(currentUser.role)) {
        return null;
    }
    
    const hasStartupProfile = currentUser.startup && Object.keys(currentUser.startup).length > 1;

    return (
        <div className="animate-fade-in space-y-16">
            {/* Startup Profile CTA (if missing) */}
            {!hasStartupProfile && onEditStartupProfile && (
                <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-900 to-purple-900 text-white flex flex-col md:flex-row items-center justify-between shadow-xl border border-white/10">
                    <div className="mb-4 md:mb-0">
                        <h3 className="text-xl font-bold">🚀 Unlock Your Founder Potential</h3>
                        <p className="text-slate-200 mt-1 text-sm">Set up your Startup Profile to access AI growth plans, pitch generators, and more.</p>
                    </div>
                    <button 
                        onClick={onEditStartupProfile} 
                        className="px-6 py-2.5 font-bold rounded-lg bg-white text-purple-900 hover:bg-purple-100 transition-colors shadow-lg"
                    >
                        Complete Profile
                    </button>
                </div>
            )}

            {/* Hero Section */}
            <div className="text-center">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                    What do you want to build today?
                </h1>
                <div className="max-w-2xl mx-auto mt-6">
                    <InputForm
                        idea={idea}
                        setIdea={setIdea}
                        onSubmit={onGenerateBlueprint}
                        isLoading={isGenerating}
                    />
                </div>
            </div>

            {/* Masterclasses Section */}
            {featureFlags.showDashboardMasterclasses && (
                <div>
                    <Masterclasses onApply={onApplyMasterclass} masterclasses={masterclasses} onNavigate={onNavigate} />
                </div>
            )}

            {/* Advertisement Section */}
            {featureFlags.showDashboardAdvertisement && advertisementConfig && (
                <div className="-my-16">
                    <AdvertisementSlider config={advertisementConfig} />
                </div>
            )}
            
            {/* New AI Startup Sprint Section ("Weekly Featured Challenges") */}
            {featureFlags.showDashboardSprint && (
                <div>
                    <StartupSprint
                        onNavigate={onNavigate}
                        arenaProjects={arenaProjects}
                        onUpvoteProject={onUpvoteProject}
                        arenaChallenges={arenaChallenges}
                    />
                </div>
            )}
            
            {/* Student Requirements Swipe Cards */}
            {featureFlags.showDashboardRequirements && (
                <StudentRequirements 
                    requirements={requirements}
                    onExpressInterest={onExpressInterest}
                    onNavigate={onNavigate}
                    onPostRequirement={onPostRequirement}
                    onAcceptRequirement={onAcceptRequirement}
                />
            )}
            
            {/* Latest Opportunities Section */}
            {featureFlags.showNavOpportunities && opportunities.length > 0 && (
                 <div>
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">🚀 Latest Opportunities</h2>
                        <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Internships, funding calls, and events from the LEAP ecosystem.</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {opportunities.slice(0, 3).map(opp => (
                            <OpportunityCard key={opp.id} opportunity={opp} onClick={() => onOpportunityClick(opp)} />
                        ))}
                    </div>
                    <div className="text-center mt-6">
                        <button onClick={() => onNavigate('opportunities')} className="font-semibold hover:underline text-purple-600 dark:text-purple-400">
                            Browse All Opportunities →
                        </button>
                    </div>
                </div>
            )}

            {/* AI Startup Copilot Section */}
            {featureFlags.showDashboardAiCopilot && (
                <div id="ai-copilot-tools-section">
                    <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">🛠️ Your AI Startup Copilot</h2>
                    <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Use these tools to build, fund, and grow your startup faster.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
                    {aiCopilotTools.map(tool => (
                        <ToolCard
                            key={tool.view}
                            title={tool.title}
                            description={tool.description}
                            icon={<span className="text-2xl">{tool.icon}</span>}
                            view={tool.view}
                            onNavigate={() => onNavigate(tool.view)}
                        />
                    ))}
                    </div>
                </div>
            )}
            
            {/* Leaderboard Section */}
            {featureFlags.showDashboardLeaderboard && (
                <Leaderboard onNavigate={onNavigate} arenaProjects={arenaProjects} />
            )}

            {/* Weekly Prizes Section */}
            {featureFlags.showDashboardPrizes && (
                <div className="animate-fade-in">
                    <WeeklyPrizes prizes={weeklyPrizes} />
                </div>
            )}

            {/* Startup Arena Section */}
            {featureFlags.showNavChallenges && (
                 <div className="animate-fade-in premium-card rounded-2xl p-8">
                     <ArenaCTA onNavigate={onNavigate} />
                </div>
            )}

            {/* Latest Updates Section */}
            {featureFlags.showDashboardUpdates && (
                 <UpdatesSection onNavigate={onNavigate} updates={platformUpdates} />
            )}
        </div>
    );
};

export default FeatureLauncher;