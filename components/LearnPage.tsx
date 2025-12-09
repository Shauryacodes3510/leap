import React, { useState, useMemo } from 'react';
import { View, LearningResource } from '../types';

interface LearnPageProps {
    onNavigate: (view: View) => void;
    learningResources: LearningResource[];
}

const ResourceCard: React.FC<{ resource: LearningResource }> = ({ resource }) => {
    const typeDetails: Record<LearningResource['type'], { icon: string; color: string }> = {
        'Article': { icon: '📄', color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300' },
        'Video': { icon: '🎥', color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' },
        'Tool': { icon: '🛠️', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' },
        'Tutorial': { icon: '🎓', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300' },
    };

    const details = typeDetails[resource.type] || typeDetails['Article']; // Fallback to 'Article' style if type is unknown

    return (
        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col p-5 rounded-2xl shadow-lg shadow-cyan-400/20 bg-white border border-slate-200 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white">
            <div className="flex justify-between items-start mb-3">
                 <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{resource.title}</h3>
                 <span className={`text-xl ${details.color} p-2 rounded-md`}>{details.icon}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex-grow mb-4">{resource.description}</p>
            <div className="mt-auto pt-3 border-t border-slate-200/50 dark:border-slate-700/50 text-xs font-semibold">
                <span className={`${details.color} px-2 py-1 rounded-full`}>{resource.type}</span>
            </div>
        </a>
    );
};

const LearnPage: React.FC<LearnPageProps> = ({ onNavigate, learningResources }) => {
    const categories = ['All', 'AI', 'No-Code', 'Growth', 'Fundraising', 'General'];
    const [activeCategory, setActiveCategory] = useState('All');

    const filteredResources = useMemo(() => {
        if (activeCategory === 'All') return learningResources.filter(r => r.visibility === 'public');
        return learningResources.filter(r => r.category === activeCategory && r.visibility === 'public');
    }, [activeCategory, learningResources]);

    return (
        <div className="animate-fade-in">
             <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Learn & Resources</h2>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Curated resources to help you build and grow.</p>
            </div>
            
            <div 
                onClick={() => onNavigate('masterclasses')}
                className="group relative p-6 mb-12 rounded-2xl shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white overflow-hidden cursor-pointer transition-transform hover:-translate-y-1"
            >
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold">🔥 Live Masterclasses</h3>
                    <p className="mt-1">Join sessions with industry experts and watch past recordings.</p>
                    <span className="inline-block mt-4 font-semibold group-hover:underline">Explore All Masterclasses &rarr;</span>
                </div>
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
                {categories.map(category => (
                    <button 
                        key={category}
                        onClick={() => setActiveCategory(category)}
                        className={`px-4 py-2 text-sm font-semibold rounded-full border-2 transition-all ${activeCategory === category ? 'bg-purple-500 border-purple-500 text-white' : 'bg-white/50 dark:bg-slate-800/60 border-slate-300 dark:border-slate-600 hover:border-purple-400'}`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Resources Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                ))}
            </div>
        </div>
    );
};

export default LearnPage;