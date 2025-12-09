
import React from 'react';
import { StartupBlueprint } from '../types';
import MermaidChart from './MermaidChart';
import { LightBulbIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

interface StartupBlueprintDisplayProps {
    blueprint: StartupBlueprint;
}

const StartupBlueprintDisplay: React.FC<StartupBlueprintDisplayProps> = ({ blueprint }) => {
    // Guard clause to prevent crashes if blueprint data is missing
    if (!blueprint || !blueprint.blueprint_data) {
        return (
             <div>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <LightBulbIcon className="w-6 h-6 text-yellow-400"/> My AI-Generated Blueprint
                </h2>
                <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                    <LoadingSpinner message="Blueprint data is not available or still loading..." />
                </div>
            </div>
        );
    }

    const { blueprint_data } = blueprint;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <LightBulbIcon className="w-6 h-6 text-yellow-400"/> My AI-Generated Blueprint
            </h2>
            <div className="p-6 rounded-2xl shadow-xl bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 space-y-6">
                <div>
                    <h3 className="text-2xl font-bold text-sky-500">{blueprint_data.studentBlueprint.title}</h3>
                    <p className="text-md italic text-slate-600 dark:text-slate-300">"{blueprint_data.studentBlueprint.tagline}"</p>
                </div>
                
                {/* Summary Section */}
                <div className="space-y-4 text-sm pt-4 border-t border-slate-300 dark:border-slate-700">
                    <div>
                        <h4 className="font-bold mb-1">Problem & Audience</h4>
                        <p className="text-slate-600 dark:text-slate-300">{blueprint_data.problemUnderstanding.rephrased} for <span className="font-semibold">{blueprint_data.problemUnderstanding.targetAudience}</span>.</p>
                    </div>
                     <div>
                        <h4 className="font-bold mb-1">Proposed Solution</h4>
                        <p className="text-slate-600 dark:text-slate-300">{blueprint_data.solution.description}</p>
                    </div>
                     <div>
                        <h4 className="font-bold mb-1">Core Features</h4>
                        <div className="flex flex-wrap gap-2">
                            {blueprint_data.solution.features.map(feature => (
                                <span key={feature} className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                    {feature}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Detailed Strategy Section */}
                <details className="pt-4 border-t border-slate-300 dark:border-slate-700 group">
                    <summary className="font-semibold cursor-pointer text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <span>Show Full Blueprint Strategy</span>
                        <span className="group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div className="mt-6 space-y-8 animate-fade-in">
                        
                        {/* Business Model */}
                        <div>
                            <h4 className="font-bold text-lg mb-3 text-emerald-500">Business Model</h4>
                            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg">
                                {blueprint_data.businessModel.revenueStreams.map((stream, i) => (
                                    <div key={i}>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{stream.stream}</p>
                                        <p className="text-xs opacity-80">{stream.description}</p>
                                    </div>
                                ))}
                                <div className="mt-3 pt-2 border-t border-slate-300 dark:border-slate-700">
                                    <span className="font-semibold">Pricing Strategy:</span> {blueprint_data.businessModel.pricingStrategy}
                                </div>
                            </div>
                        </div>

                        {/* Go-To-Market */}
                        <div>
                            <h4 className="font-bold text-lg mb-3 text-orange-500">Go-To-Market Strategy</h4>
                            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg">
                                {blueprint_data.goToMarketStrategy.channels.map((ch, i) => (
                                    <p key={i}>• <strong>{ch.channel}:</strong> {ch.description}</p>
                                ))}
                                <p className="mt-3 pt-2 border-t border-slate-300 dark:border-slate-700">
                                    <strong>First 1000 Users Plan:</strong> {blueprint_data.goToMarketStrategy.first1000UsersPlan}
                                </p>
                            </div>
                        </div>

                        {/* MVP Roadmap */}
                        <div>
                            <h4 className="font-bold text-lg mb-3 text-purple-500">MVP Roadmap</h4>
                            <div className="space-y-3">
                                {blueprint_data.mvpRoadmap.map((phase, i) => (
                                    <div key={i} className="pl-4 border-l-2 border-purple-400">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">{phase.phase} <span className="text-xs font-normal opacity-70">({phase.duration})</span></p>
                                        <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 mt-1">
                                            {phase.features.map((f, j) => <li key={j}>{f}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tech Stack */}
                        <div>
                            <h4 className="font-bold text-lg mb-3 text-blue-500">Tech Stack</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">{blueprint_data.techStack.description}</p>
                            <div className="flex flex-wrap gap-2">
                                {blueprint_data.techStack.recommendations.map(tech => (
                                    <span key={tech.tool} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                                        {tech.tool}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Flowchart */}
                        <div>
                            <h4 className="font-bold text-lg mb-3 text-slate-700 dark:text-slate-200">User Flow</h4>
                            <MermaidChart chart={blueprint_data.mvpFlowchart} />
                        </div>

                        {/* Code Snippet */}
                        <div>
                            <h4 className="font-bold text-lg mb-2 text-slate-700 dark:text-slate-200">Starter Code: {blueprint_data.codeSnippet.title}</h4>
                            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto border border-slate-700">
                                <pre className="text-xs text-green-400 font-mono">
                                    <code>{blueprint_data.codeSnippet.code}</code>
                                </pre>
                            </div>
                        </div>

                    </div>
                </details>
            </div>
        </div>
    );
};

export default StartupBlueprintDisplay;
