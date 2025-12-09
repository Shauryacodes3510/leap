import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataProvider';

type FeatureFlags = {
    // Main Nav
    showNavChallenges: boolean,
    showNavLearn: boolean,
    showNavOpportunities: boolean,
    showNavCommunity: boolean,

    // Dashboard Sections
    showDashboardMasterclasses: boolean,
    showDashboardSprint: boolean,
    showDashboardRequirements: boolean,
    showDashboardLeaderboard: boolean,
    showDashboardPrizes: boolean,
    showDashboardCommunityFeed: boolean,
    showDashboardUpdates: boolean,
    showDashboardAiCopilot: boolean,
    showDashboardAdvertisement: boolean,

    // AI Tools & Pages
    showToolPitch: boolean,
    showToolGrants: boolean,
    showToolGrowth: boolean,
    showToolInterview: boolean,
    showToolLearningPath: boolean,
    showToolReels: boolean,
    showToolFunnel: boolean,
    showToolRebuild: boolean,
    showToolCompliance: boolean,
    showPageExaminer: boolean,
    
    // Other Pages
    showPageExplore: boolean,
    showPageLeaderboard: boolean,
};

type FeatureFlagKey = keyof FeatureFlags;

const ToggleSwitch: React.FC<{ id: string; label: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ id, label, checked, onChange }) => (
    <label htmlFor={id} className="flex items-center justify-between cursor-pointer p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <div className="relative">
            <input type="checkbox" id={id} className="sr-only peer" checked={checked} onChange={onChange} />
            <div className="block bg-slate-300 dark:bg-slate-600 w-12 h-7 rounded-full peer-checked:bg-purple-600"></div>
            <div className="absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-full"></div>
        </div>
    </label>
);

const FeatureSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="p-5 rounded-xl shadow-md bg-white dark:bg-slate-800">
        <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 pb-2">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);


const UIConfigurator: React.FC = () => {
    const { uiConfig: contextUiConfig, saveUiConfig } = useData();
    const [config, setConfig] = useState(contextUiConfig);
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'success' | 'error' | null>(null);

    useEffect(() => {
        if (contextUiConfig) {
            setConfig(contextUiConfig);
        }
    }, [contextUiConfig]);

    const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, checked } = e.target;
        setConfig(prev => ({
            ...prev,
            featureFlags: {
                ...prev.featureFlags,
                [id]: checked,
            }
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus(null);
        try {
            const configToSave = {
                featureFlags: config.featureFlags,
                theme: config.theme,
                welcomeBannerText: config.welcomeBannerText,
            };
            await saveUiConfig(configToSave as any);
            setSaveStatus('success');
        } catch (error) {
            setSaveStatus('error');
            console.error("Save failed:", error);
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveStatus(null), 3000);
        }
    };

    const allFeatures: { section: string; flags: { id: FeatureFlagKey; label: string }[] }[] = [
        {
            section: "Main Navigation",
            flags: [
                { id: "showNavChallenges", label: "Challenges Tab" },
                { id: "showNavLearn", label: "Learn Tab" },
                { id: "showNavOpportunities", label: "Opportunities Tab" },
                { id: "showNavCommunity", label: "Community Tab" },
            ]
        },
        {
            section: "Dashboard Sections",
            flags: [
                { id: "showDashboardMasterclasses", label: "Masterclasses Section" },
                { id: "showDashboardSprint", label: "Startup Sprint Section" },
                { id: "showDashboardRequirements", label: "Collaborator Swipe Cards" },
                { id: "showDashboardLeaderboard", label: "Leaderboard Section" },
                { id: "showDashboardPrizes", label: "Prizes Section (on Leaderboard page too)" },
                { id: "showDashboardCommunityFeed", label: "Community Feed Section" },
                { id: "showDashboardUpdates", label: "Platform Updates Section" },
                { id: "showDashboardAiCopilot", label: "AI Copilot Tools Section" },
                { id: "showDashboardAdvertisement", label: "Advertisement Banner Section" },
            ]
        },
        {
            section: "AI Tools & Pages",
            flags: [
                { id: "showToolPitch", label: "AI Pitch Deck Generator" },
                { id: "showToolGrants", label: "AI Grants Finder" },
                { id: "showToolGrowth", label: "AI Growth Plan Generator" },
                { id: "showToolInterview", label: "AI Customer Interview Simulator" },
                { id: "showToolLearningPath", label: "AI Learning Roadmap Generator" },
                { id: "showToolReels", label: "Reels-to-Riches AI" },
                { id: "showToolFunnel", label: "Competitor Funnel AI" },
                { id: "showToolRebuild", label: "Landing Page Rebuilder AI" },
                { id: "showToolCompliance", label: "Startup Compliance AI" },
                { id: "showPageExaminer", label: "AI Mock Interview Page" },
                { id: "showPageExplore", label: "Explore (Global Founder Network) Page" },
                { id: "showPageLeaderboard", label: "Full Leaderboard Page" },
            ]
        }
    ];

    return (
        <div className="animate-fade-in">
            <div className="space-y-8">
                {allFeatures.map(section => (
                    <FeatureSection key={section.section} title={section.section}>
                        {section.flags.map(flag => (
                             <ToggleSwitch 
                                key={flag.id}
                                id={flag.id}
                                label={flag.label}
                                checked={config.featureFlags[flag.id]}
                                onChange={handleToggleChange}
                            />
                        ))}
                    </FeatureSection>
                ))}

                <div className="flex justify-end items-center gap-4">
                     {saveStatus === 'success' && <p className="text-green-500 text-sm font-semibold">Saved successfully!</p>}
                     {saveStatus === 'error' && <p className="text-red-500 text-sm font-semibold">Failed to save.</p>}
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-2.5 font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700 transition-opacity shadow-md disabled:opacity-50 disabled:cursor-wait"
                    >
                        {isSaving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UIConfigurator;
