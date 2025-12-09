import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { StudentGrowthDashboardResponse, View } from '../types';
import GoogleAttribution from './GoogleAttribution';
import LoadingSpinner from './LoadingSpinner';

// Icons
const TargetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>;
const SprintIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
const KpiIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const EmailIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const CopyIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 4.625l2.25-2.25m0 0l-2.25 2.25M13.5 12l2.25 2.25M13.5 12l-2.25-2.25" /></svg>;
const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="rounded-2xl shadow-lg dark:shadow-slate-900/20 p-6 backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
        <div className="flex items-center mb-4">
            <div className="text-green-600 dark:text-green-400">{icon}</div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 ml-3">{title}</h3>
        </div>
        {children}
    </div>
);

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [copied, setCopied] = React.useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <button onClick={handleCopy} className="absolute top-2 right-2 p-1.5 rounded-md text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700 transition-all" >
            {copied ? <CheckIcon className="h-4 w-4 text-green-500" /> : <CopyIcon className="h-4 w-4" />}
        </button>
    );
};

interface GrowthDashboardProps {
    onNavigate: (view: View, profileId?: string) => void;
    growthData: StudentGrowthDashboardResponse | null;
    error: string | null;
    onGenerate: () => void;
    isLoading: boolean;
}

const StudentGrowthDashboard: React.FC<GrowthDashboardProps> = ({ onNavigate, growthData, error, onGenerate, isLoading }) => {
    const { currentUser } = useAuth();
    
    if (error) {
        return (
            <div className="text-center p-8">
                <p className="text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/50 p-4 rounded-lg">{error}</p>
                <button onClick={() => onNavigate('profile', currentUser?.id)} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg">Go to Profile Settings</button>
            </div>
        );
    }

    if (isLoading) {
        return <LoadingSpinner message="Generating your AI growth plan..." />;
    }
    
    if (!growthData) {
        return (
            <div className="text-center p-8 rounded-2xl shadow-2xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">AI Growth Plan Generator</h2>
                <p className="text-slate-500 dark:text-slate-400 my-4 max-w-md mx-auto">Receive a personalized 30-60-90 day execution plan to scale your idea based on your startup's profile and metrics.</p>
                <button onClick={onGenerate} className="futuristic-button px-8 py-3 font-semibold text-base">
                    🚀 Generate My Growth Plan
                </button>
                 <GoogleAttribution className="mt-6" />
            </div>
        );
    }

    const insights = growthData;

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold"><span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-500">Your Growth Co-pilot</span></h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Here is your actionable plan for the week, {(currentUser?.full_name ?? 'Builder').split(' ')[0]}.</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Section title="Weekly Target" icon={<TargetIcon />}>
                        <p className="text-4xl font-bold text-green-600 dark:text-green-400">{insights.weeklyTarget.targetValue} <span className="text-2xl text-slate-700 dark:text-slate-200">{insights.weeklyTarget.metric}</span></p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 italic mt-2">{insights.weeklyTarget.rationale}</p>
                    </Section>
                    <Section title="5-Day Sprint Plan" icon={<SprintIcon />}>
                        <div className="space-y-4">
                            {insights.sprintPlan.map(day => (
                                <div key={day.day} className="flex gap-4 items-start">
                                    <div className="flex flex-col items-center">
                                        <div className="font-bold text-lg text-slate-700 dark:text-slate-200">Day {day.day}</div>
                                        <div className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{day.focus}</div>
                                    </div>
                                    <div className="flex-1 pt-1">{day.task}</div>
                                </div>
                            ))}
                        </div>
                    </Section>
                </div>

                <div className="lg:col-span-1 space-y-8">
                    <Section title="KPIs to Track" icon={<KpiIcon />}>
                        <ul className="space-y-3">
                            {insights.kpisToTrack.map((kpi, i) => (
                                <li key={i} className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                                    <p className="font-semibold text-slate-800 dark:text-slate-200">{kpi.metric}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.reason}</p>
                                </li>
                            ))}
                        </ul>
                    </Section>
                    <Section title="Mentor Update Email" icon={<EmailIcon />}>
                        <div className="relative p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                            <CopyButton textToCopy={`Subject: ${insights.mentorUpdateEmail.subject}\n\n${insights.mentorUpdateEmail.body}`} />
                            <p className="text-sm font-semibold">Subject: {insights.mentorUpdateEmail.subject}</p>
                            <p className="text-sm whitespace-pre-wrap mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">{insights.mentorUpdateEmail.body}</p>
                        </div>
                    </Section>
                </div>
            </div>
            <GoogleAttribution className="mt-8" />
        </div>
    );
};

export default StudentGrowthDashboard;
