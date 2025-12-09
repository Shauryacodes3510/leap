import React from 'react';
import { LearningPath } from '../types';
import GoogleAttribution from './GoogleAttribution';

interface LearningPathDisplayProps {
    content: LearningPath;
}

const Section: React.FC<{ title: string; icon: string; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="p-6 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
        <div className="flex items-center mb-3">
            <span className="text-2xl mr-3">{icon}</span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        </div>
        {children}
    </div>
);


const LearningPathDisplay: React.FC<LearningPathDisplayProps> = ({ content }) => {
    return (
        <div className="animate-fade-in space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">Your Zero-to-One Learning Path</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">A personalized 4-week roadmap to build your MVP.</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <Section title="YouTube Crash Courses" icon="▶️">
                        <div className="space-y-4">
                            {content.youtubePlaylist.map((item, i) => (
                                <a key={i} href={item.url} target="_blank" rel="noopener noreferrer" className="block p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800">
                                    <p className="font-semibold text-sky-600 dark:text-sky-400">{item.title}</p>
                                    <p className="text-xs mt-1">{item.description}</p>
                                </a>
                            ))}
                        </div>
                    </Section>
                    <Section title="Tech Stack Resources" icon="📚">
                        <div className="space-y-4">
                             {content.techStackCrashCourse.map((item, i) => (
                                <a key={i} href={item.url} target="_blank" rel="noopener noreferrer" className="block p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800">
                                    <p className="font-semibold text-sky-600 dark:text-sky-400">{item.name}</p>
                                    <p className="text-xs mt-1">{item.description}</p>
                                </a>
                            ))}
                        </div>
                    </Section>
                     <Section title="Inspiring Case Studies" icon="🚀">
                        <div className="space-y-4">
                            {content.caseStudies.map((item, i) => (
                                <details key={i} className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                                    <summary className="font-semibold cursor-pointer">{item.startupName}</summary>
                                    <p className="text-xs mt-2">{item.summary}</p>
                                    <ul className="list-disc list-inside text-xs mt-2">
                                        {item.keyTakeaways.map((takeaway, j) => <li key={j}>{takeaway}</li>)}
                                    </ul>
                                </details>
                            ))}
                        </div>
                    </Section>
                </div>
                <div>
                     <div className="sticky top-24">
                        <Section title="4-Week MVP Roadmap" icon="🗺️">
                            <div className="relative border-l-2 border-purple-500/30 pl-6 space-y-6">
                                {content.roadmap.map((week, i) => (
                                    <div key={i} className="relative">
                                        <div className="absolute -left-[29px] top-1 w-4 h-4 rounded-full bg-purple-500 ring-4 ring-white/50 dark:ring-slate-900/50"></div>
                                        <p className="font-bold text-slate-700 dark:text-slate-200">Week {week.week}: {week.title}</p>
                                        <ul className="list-disc list-inside text-sm text-slate-500 dark:text-slate-400">
                                            {week.tasks.map((task, j) => <li key={j}>{task}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </Section>
                    </div>
                </div>
            </div>
            <GoogleAttribution className="pt-4" />
        </div>
    );
};

export default LearningPathDisplay;
