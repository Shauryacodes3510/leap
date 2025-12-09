import React from 'react';
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { StartupProfile, StudentGrowthDashboardResponse, View } from '../types';

// Helper function to clean stringified array fields
const cleanArrayField = (field: string | string[] | undefined): string => {
    if (!field) return '';
    if (typeof field === 'string') {
        try {
            // Attempt to parse if it's a JSON string of an array
            const parsed = JSON.parse(field);
            if (Array.isArray(parsed)) {
                return cleanArrayField(parsed);
            }
        } catch (e) {
            // Not a JSON string, return as is
            return field;
        }
    }
    if (!Array.isArray(field) || field.length === 0) return '';
    
    let current: any = field;
    let iterations = 0;
    
    // This loop attempts to parse stringified JSON that might be nested within the array.
    while (Array.isArray(current) && current.length === 1 && typeof current[0] === 'string' && iterations < 5) {
        try {
            current = JSON.parse(current[0]);
        } catch (e) {
            // If parsing fails, it's likely just a string in an array, so we break.
            break;
        }
        iterations++;
    }
    
    // After parsing, we might have an array of values.
    if (Array.isArray(current)) {
        // If we successfully parsed down to an empty array, return an empty string.
        if (current.length === 0) return '';
        return current.join(', ');
    }
    if (typeof current === 'string') {
        return current;
    }
    
    // Fallback for unexpected structures.
    return field.join(', ');
};

// Infographic Card for Metrics
const MetricCard: React.FC<{ label: string; value: string | number; data?: any[]; dataKey?: string; chartType?: 'bar' | 'line' }> = ({ label, value, data, dataKey, chartType = 'bar' }) => (
    <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-300/50 dark:border-slate-700/50">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        {data && dataKey && (
            <div className="h-16 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'bar' ? (
                        <BarChart data={data}>
                            <Bar dataKey={dataKey} fill="#8B5CF6" />
                        </BarChart>
                    ) : (
                        <LineChart data={data}>
                            <Line type="monotone" dataKey={dataKey} stroke="#8B5CF6" strokeWidth={2} dot={false} />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </div>
        )}
    </div>
);

// AI Dashboard Card
const DashboardCard: React.FC<{ icon: string; title: string; description: string; children: React.ReactNode; }> = ({ icon, title, description, children }) => (
    <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-300/50 dark:border-slate-700/50 flex flex-col">
        <h4 className="font-bold text-md mb-1 flex items-center gap-2"><span>{icon}</span>{title}</h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 flex-grow">{description}</p>
        <div className="mt-3 pt-3 border-t border-slate-300/50 dark:border-slate-700/50">
            {children}
        </div>
    </div>
);


interface StartupProfileDisplayProps {
    startup: StartupProfile;
    isOwnProfile: boolean;
    onEditStartupProfile: () => void;
    onNavigate: (view: View) => void;
    growthData: StudentGrowthDashboardResponse | null;
    isGrowthLoading: boolean;
    onGenerateGrowth: () => void;
}

const StartupProfileDisplay: React.FC<StartupProfileDisplayProps> = ({ startup, isOwnProfile, onEditStartupProfile, onNavigate, growthData, isGrowthLoading, onGenerateGrowth }) => {

    const mockMetricHistory = {
        mau: [{ name: 'M-2', v: (startup.metrics?.monthlyActiveUsers || 0) * 0.5 }, { name: 'M-1', v: (startup.metrics?.monthlyActiveUsers || 0) * 0.8 }, { name: 'M-0', v: startup.metrics?.monthlyActiveUsers || 0 }],
        mrr: [{ name: 'M-2', v: (startup.metrics?.monthlyRevenue || 0) * 0.4 }, { name: 'M-1', v: (startup.metrics?.monthlyRevenue || 0) * 0.7 }, { name: 'M-0', v: startup.metrics?.monthlyRevenue || 0 }],
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">🚀 {isOwnProfile ? "Your Startup" : "What They're Building"}</h2>
                {isOwnProfile && (
                    <button onClick={onEditStartupProfile} className="px-4 py-1.5 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                        Edit Profile
                    </button>
                )}
            </div>
            
            <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    {startup.logo && <img src={startup.logo} alt={`${startup.name} logo`} className="w-16 h-16 rounded-lg object-contain bg-white/50 p-1" />}
                    <div>
                        <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400">{startup.name}</h3>
                        <p className="text-md italic text-slate-600 dark:text-slate-300">"{startup.one_liner}"</p>
                    </div>
                </div>

                {/* Tags and Info */}
                <div className="flex flex-wrap gap-2 pt-2">
                    <span className="tag bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">{startup.domain}</span>
                    <span className="tag bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">{startup.product_type}</span>
                    <span className="tag bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">{startup.stage}</span>
                </div>
                <div className="space-y-2 text-sm pt-2">
                    <p><strong>Target Audience:</strong> {startup.target_audience}</p>
                    <p><strong>Team:</strong> {cleanArrayField(startup.team_members)} {startup.has_tech_team ? ' (Tech Team ✅)' : ' (No-Code/Looking for Tech)'}</p>
                    {startup.website && <p><strong>Website:</strong> <a href={startup.website} target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:underline">{startup.website}</a></p>}
                    {startup.customer_acquisition_channels && <p><strong>Acquisition Channels:</strong> {cleanArrayField(startup.customer_acquisition_channels)}</p>}
                </div>
                
                {/* Metrics Infographics */}
                {startup.metrics && (
                    <div className="pt-4 border-t border-slate-300 dark:border-slate-700">
                        <h4 className="font-semibold text-lg mb-3">Key Metrics</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            <MetricCard label="Monthly Active Users" value={startup.metrics.monthlyActiveUsers} data={mockMetricHistory.mau} dataKey="v" chartType="bar" />
                            <MetricCard label="Monthly Revenue (INR)" value={`₹${startup.metrics.monthlyRevenue.toLocaleString('en-IN')}`} data={mockMetricHistory.mrr} dataKey="v" chartType="line" />
                            <MetricCard label="Total Users" value={startup.metrics.totalUsers} />
                            <MetricCard label="Engagement Rate" value={`${startup.metrics.engagementRate}%`} />
                            <MetricCard label="New Users / Week" value={startup.metrics.userAcquisition} />
                            <MetricCard label="Churn Rate" value={`${startup.metrics.churnRate}%`} />
                        </div>
                    </div>
                )}

                {/* AI Dashboard for Own Profile */}
                {isOwnProfile && (
                    <div className="pt-4 border-t border-slate-300 dark:border-slate-700">
                         <h4 className="font-semibold text-lg mb-3">AI Co-pilot Dashboard</h4>
                         <div className="grid md:grid-cols-2 gap-4">
                            <DashboardCard icon="📈" title="Growth Co-pilot" description="Get an actionable, week-long growth sprint generated by AI.">
                                {isGrowthLoading ? <div className="text-center text-xs">Generating...</div> : growthData ? (
                                    <div>
                                        <p className="text-xs font-semibold">This Week's Focus:</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Target: {growthData.weeklyTarget.metric} ({growthData.weeklyTarget.targetValue})</p>
                                        <button onClick={() => onNavigate('growth')} className="w-full mt-2 py-1.5 text-xs font-semibold rounded-lg bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">View Full Plan</button>
                                    </div>
                                ) : <button onClick={onGenerateGrowth} className="w-full py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Generate Sprint</button>}
                            </DashboardCard>
                            <DashboardCard icon="👤" title="Interview Simulator" description="Practice your pitch and validate your idea with an AI persona.">
                                <button onClick={() => onNavigate('interview')} className="w-full py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Start Simulation</button>
                            </DashboardCard>
                            <DashboardCard icon="🛡️" title="Compliance Pack" description="Generate essential legal documents like NDAs and co-founder agreements.">
                                <button onClick={() => onNavigate('compliance')} className="w-full py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Manage Docs</button>
                            </DashboardCard>
                            <DashboardCard icon="💸" title="Grants Finder" description="Discover personalized government grants and CSR funds.">
                                <button onClick={() => onNavigate('grants')} className="w-full py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Find Grants</button>
                            </DashboardCard>
                        </div>
                    </div>
                )}
            </div>
             <style>{`.tag { padding: 4px 8px; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; }`}</style>
        </div>
    );
};

export default StartupProfileDisplay;
