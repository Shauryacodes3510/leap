import React from 'react';
import { CompetitorFunnelResponse } from '../types';
import MermaidChart from './MermaidChart';
import GoogleAttribution from './GoogleAttribution';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

// Icons
const FunnelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>;
const AdSpendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 6v.01M12 18v-2m0-4V9.5M12 18v2m0-14a9 9 0 11-9 9" /></svg>;
const PageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>;
const TechStackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v-5.25m0 5.25v5.25" /></svg>;
const SuggestionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.572L16.25 22l-.648-1.428a2.25 2.25 0 01-1.49-1.49L12.75 18l1.428-.648a2.25 2.25 0 011.49 1.49L16.25 20l.648.572a2.25 2.25 0 011.49 1.49L18.75 22l-.648-1.428a2.25 2.25 0 01-1.49-1.49z" /></svg>;

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className = '' }) => (
    <div className={`rounded-2xl shadow-lg dark:shadow-slate-900/20 overflow-hidden mb-8 backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white hover:-translate-y-1 ${className}`}>
        <div className="p-6">
            <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-200/50 dark:bg-slate-800/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 ring-2 ring-slate-300 dark:ring-slate-700 shadow-inner">
                    {icon}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 ml-4">{title}</h3>
            </div>
            <div className="text-slate-600 dark:text-slate-300 space-y-4 prose prose-sm sm:prose-base max-w-none prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-slate-600 dark:prose-li:text-slate-300 prose-invert">
                {children}
            </div>
        </div>
    </div>
);


const CompetitorDisplay: React.FC<{ data: CompetitorFunnelResponse }> = ({ data }) => {
    return (
        <div className="animate-fade-in">
             <div className="text-center mb-12">
                <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">Analysis for {data.competitorName}</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2">{data.overview}</p>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8">
                <Section title="Acquisition Funnel" icon={<FunnelIcon />}>
                    <MermaidChart chart={data.acquisitionFunnel.funnelFlowchart} />
                </Section>
                 <Section title="Estimated Ad Spend" icon={<AdSpendIcon />}>
                    <p className="text-center text-4xl font-bold text-indigo-600 dark:text-indigo-400">₹{data.adSpend.totalMonthlyEstimate.toLocaleString('en-IN')}<span className="text-lg font-medium text-slate-500 dark:text-slate-400">/mo</span></p>
                     <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                             <BarChart data={data.adSpend.channels} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1}/>
                                <XAxis type="number" stroke="currentColor" fontSize={12} />
                                <YAxis type="category" dataKey="platform" stroke="currentColor" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.8)', border: '1px solid #475569', borderRadius: '0.5rem' }} />
                                <Bar dataKey="spend" fill="#818cf8" name="Spend (₹)" />
                            </BarChart>
                        </ResponsiveContainer>
                     </div>
                </Section>
            </div>
            
            <Section title="Top Landing Pages" icon={<PageIcon />}>
                <div className="grid md:grid-cols-2 gap-6">
                    {data.topLandingPages.map((page, i) => (
                        <div key={i} className="p-4 bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                             <img src={page.screenshotUrl} alt={`screenshot of ${page.url}`} className="rounded-md mb-3 border-2 border-slate-300 dark:border-slate-600" />
                             <a href={page.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-600 hover:underline">{page.url}</a>
                             <div className="flex gap-4 text-xs mt-2">
                                <p>Est. CTR: <strong>{page.estimatedCtr}</strong></p>
                                <p>Est. Bounce Rate: <strong>{page.estimatedBounceRate}</strong></p>
                            </div>
                            <p className="text-sm mt-2 italic">"{page.analysis}"</p>
                        </div>
                    ))}
                </div>
            </Section>

             <Section title="Tech Stack" icon={<TechStackIcon />}>
                <div className="flex flex-wrap gap-6">
                    {data.techStack.map((category, i) => (
                        <div key={i}>
                            <h4 className="font-bold text-indigo-600 dark:text-indigo-400">{category.category}</h4>
                             <div className="flex flex-wrap items-center gap-3 mt-2">
                                {category.tools.map((tool, j) => (
                                    <div key={j} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-md">
                                        <img src={tool.logoUrl} alt={tool.name} className="h-6 w-6 object-contain" />
                                        <span className="text-sm font-medium">{tool.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="AI Landing Page Suggestion" icon={<SuggestionIcon />} className="bg-gradient-to-br from-indigo-100/50 to-purple-100/50 dark:from-indigo-900/50 dark:to-purple-900/50">
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center">
                     <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">{data.suggestedLandingPage.headline}</h2>
                     <p className="text-lg text-slate-600 dark:text-slate-300 mt-2 mb-6">{data.suggestedLandingPage.subheadline}</p>
                     <button className="px-10 py-4 font-bold text-lg rounded-lg bg-indigo-600 text-white shadow-lg hover:bg-indigo-700">{data.suggestedLandingPage.ctaButtonText}</button>
                     <div className="my-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        {data.suggestedLandingPage.sections.filter(s => s.name === "Trust Badges" || s.name === "Social Proof").flatMap(s => s.content).map((item, i) => (
                            <div key={i} className="p-2 bg-slate-200/50 dark:bg-slate-800/50 rounded">{item}</div>
                        ))}
                    </div>
                     <p className="mt-4 font-semibold text-amber-600 dark:text-amber-400 bg-amber-100/50 dark:bg-amber-900/30 p-3 rounded-lg">{data.suggestedLandingPage.earlyUserCallout}</p>
                </div>
            </Section>
            
             <div className="text-center mt-12 space-y-2">
                <p className="text-lg font-semibold text-slate-600 dark:text-slate-200">
                    Want to go deeper? Try uploading your own landing page to compare it side-by-side with this competitor!
                </p>
                <GoogleAttribution />
            </div>
        </div>
    );
};

export default CompetitorDisplay;
