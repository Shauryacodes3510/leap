import React, { useState, useMemo } from 'react';
import { View, ArenaProject } from '../types';
import { useData } from '../contexts/DataProvider';
import ArenaProjectCard from './ArenaProjectCard';

interface PortfoliosPageProps {
    onNavigate: (view: View, contextId?: string) => void;
    arenaProjects: ArenaProject[];
    onUpvoteProject: (projectId: string) => void;
}

const PortfoliosPage: React.FC<PortfoliosPageProps> = ({ onNavigate, arenaProjects, onUpvoteProject }) => {
    const { users } = useData();
    const [filters, setFilters] = useState({
        sortBy: 'Most Loved',
        college: 'All',
    });

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const sortedProjects = useMemo(() => {
        let projects = [...arenaProjects];
        if (filters.sortBy === 'Most Loved') {
            projects.sort((a, b) => b.upvotes - a.upvotes);
        } else if (filters.sortBy === 'Newest Launches') {
            projects.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
        return projects;
    }, [filters.sortBy, arenaProjects]);

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold">Student Portfolios & Launchboard</h1>
                <p className="mt-2 text-lg text-slate-500">Discover what student builders are launching on LEAP.</p>
            </div>

            <div className="flex justify-center gap-4 mb-6 p-2 rounded-xl bg-white/40 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                 <div><label htmlFor="sortBy" className="sr-only">Sort By</label><select id="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="filter-select">{['Most Loved', 'Newest Launches'].map(o => <option key={o}>{o}</option>)}</select></div>
                 <div><label htmlFor="college" className="sr-only">College</label><select id="college" value={filters.college} onChange={handleFilterChange} className="filter-select">{['All', 'IIT Bombay', 'K J Somaiya College'].map(o => <option key={o}>{o}</option>)}</select></div>
            </div>
             <style>{`.filter-select { padding: 8px 12px; border-radius: 8px; border: 1px solid #d1d5db; background-color: white; } .dark .filter-select { border-color: #4b5563; background-color: #374151; }`}</style>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProjects.map(project => {
                    const author = users.find(u => u.id === project.author_id);
                    if (!author) return null;
                    return <ArenaProjectCard key={project.id} project={project} author={author} onNavigate={onNavigate} onUpvote={onUpvoteProject} />;
                })}
            </div>
        </div>
    );
};

export default PortfoliosPage;