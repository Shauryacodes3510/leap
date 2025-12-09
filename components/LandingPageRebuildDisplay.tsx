import React, { useState } from 'react';
import { LandingPageRebuildResponse } from '../types';
import GoogleAttribution from './GoogleAttribution';
import LoadingSpinner from './LoadingSpinner';

const CopyIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 4.625l2.25-2.25m0 0l-2.25 2.25M13.5 12l2.25 2.25M13.5 12l-2.25-2.25" /></svg>;
const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

interface LandingPageRebuildDisplayProps {
    content: LandingPageRebuildResponse;
    onRefine: (refinementRequest: string) => void;
    isRefining: boolean;
}

const LandingPageRebuildDisplay: React.FC<LandingPageRebuildDisplayProps> = ({ content, onRefine, isRefining }) => {
    const [activeTab, setActiveTab] = useState('Preview');
    const [copied, setCopied] = useState(false);
    const [isRefineFormVisible, setIsRefineFormVisible] = useState(false);
    const [refinementPrompt, setRefinementPrompt] = useState('');

    const handleCopy = () => {
        navigator.clipboard.writeText(content.fullHtml).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    
    const handleDownload = () => {
        const blob = new Blob([content.fullHtml], { type: 'text/html' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'index.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    };

    const handleRefineSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (refinementPrompt.trim()) {
            onRefine(refinementPrompt);
            setIsRefineFormVisible(false); // Hide form after submission
            setRefinementPrompt('');
        }
    };

    const tabs = ['Preview', 'HTML Code', 'Conversion Strategy'];

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold"><span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-purple-500">Your New Landing Page is Ready!</span></h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Inspired by {content.inspirationSource}</p>
            </div>

            <div className="rounded-2xl shadow-xl backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 overflow-hidden">
                <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-700">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 text-sm font-bold transition-all ${activeTab === tab ? 'text-purple-600 dark:text-purple-400 bg-white/50 dark:bg-slate-800/50' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/30'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="p-1 min-h-[70vh]">
                    {activeTab === 'Preview' && (
                        <iframe
                            srcDoc={content.fullHtml}
                            title={content.pageTitle}
                            className="w-full h-[70vh] border-0 rounded-b-lg bg-white"
                            sandbox="allow-scripts allow-same-origin"
                        />
                    )}
                    {activeTab === 'HTML Code' && (
                        <div className="relative h-[70vh] bg-slate-900 text-white rounded-b-lg">
                             <button onClick={handleCopy} className="absolute top-4 right-4 z-10 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-700 hover:bg-slate-600 flex items-center gap-2">
                                {copied ? <CheckIcon className="h-4 w-4 text-green-400" /> : <CopyIcon className="h-4 w-4" />}
                                {copied ? 'Copied!' : 'Copy Code'}
                            </button>
                            <pre className="h-full overflow-auto p-4"><code className="language-html text-sm">{content.fullHtml}</code></pre>
                        </div>
                    )}
                     {activeTab === 'Conversion Strategy' && (
                        <div className="p-6 h-[70vh] overflow-auto prose prose-sm dark:prose-invert max-w-none">
                            <div dangerouslySetInnerHTML={{ __html: content.conversionStrategy.replace(/\n/g, '<br />') }} />
                        </div>
                    )}
                </div>
            </div>

            <div className="text-center mt-8 space-y-4">
                 <div className="flex flex-wrap justify-center items-center gap-4">
                     <button onClick={handleDownload} className="px-6 py-3 font-semibold rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors shadow-lg shadow-green-500/20">
                        ⬇️ Download HTML
                    </button>
                     <button onClick={() => setIsRefineFormVisible(!isRefineFormVisible)} className="px-6 py-3 font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                        ⚙️ Refine with AI
                    </button>
                </div>
                
                {isRefining && <LoadingSpinner message="AI is refining your page..." />}

                {isRefineFormVisible && !isRefining && (
                    <form onSubmit={handleRefineSubmit} className="mt-4 p-4 bg-slate-200 dark:bg-slate-800 rounded-lg max-w-lg mx-auto animate-fade-in">
                        <label htmlFor="refinement-prompt" className="text-sm font-semibold mb-2 block text-slate-700 dark:text-slate-200">What would you like to change?</label>
                        <textarea 
                            id="refinement-prompt"
                            value={refinementPrompt} 
                            onChange={e => setRefinementPrompt(e.target.value)}
                            placeholder="e.g., Make the main color blue, change the headline..."
                            className="w-full h-24 p-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-900"
                        />
                        <button type="submit" disabled={!refinementPrompt.trim()} className="mt-2 px-6 py-2 font-semibold text-sm rounded-lg text-white bg-purple-600 hover:bg-purple-700 disabled:bg-slate-400">
                            Submit Refinement
                        </button>
                    </form>
                )}

                 <p className="text-sm text-slate-500 dark:text-slate-400">Want to launch this landing page instantly? Download the HTML and deploy it to Vercel or Netlify.</p>
                <GoogleAttribution className="pt-2" />
            </div>
        </div>
    );
};

export default LandingPageRebuildDisplay;