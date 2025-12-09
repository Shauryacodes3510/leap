import React, { useState, useMemo } from 'react';
import { Opportunity, OpportunityCategory } from '../types';
import OpportunityCard from './OpportunityCard';
import { SearchIcon } from './Icons';

interface OpportunitiesPageProps {
    opportunities: Opportunity[];
    onOpportunityClick: (opportunity: Opportunity) => void;
}

const allCategories: OpportunityCategory[] = ['Internship', 'Event', 'Funding', 'Collaboration', 'Update'];

const OpportunitiesPage: React.FC<OpportunitiesPageProps> = ({ opportunities, onOpportunityClick }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<OpportunityCategory | 'All'>('All');

    const activeOpportunities = useMemo(() => {
        return opportunities
            .filter(opp => opp.status === 'Active')
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }, [opportunities]);

    const filteredOpportunities = useMemo(() => {
        return activeOpportunities.filter(opp => {
            const matchesCategory = categoryFilter === 'All' || opp.category === categoryFilter;
            const matchesSearch = searchTerm.trim() === '' ||
                opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                opp.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [activeOpportunities, searchTerm, categoryFilter]);

    return (
        <div className="animate-fade-in">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">Opportunities & Updates</h1>
                <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Find internships, funding calls, events, and more from the LEAP ecosystem.</p>
            </div>

            {/* Filters and Search */}
            <div className="p-4 rounded-xl shadow-md backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 mb-8 space-y-4">
                <div className="relative">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by title or keyword..."
                        className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-slate-500" />
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                    <button onClick={() => setCategoryFilter('All')} className={`filter-btn ${categoryFilter === 'All' ? 'active' : ''}`}>All</button>
                    {allCategories.map(cat => (
                         <button key={cat} onClick={() => setCategoryFilter(cat)} className={`filter-btn ${categoryFilter === cat ? 'active' : ''}`}>{cat}</button>
                    ))}
                </div>
            </div>
            <style>{`.filter-btn { padding: 6px 12px; font-size: 0.875rem; font-weight: 600; border-radius: 99px; border: 1px solid #cbd5e1; } .dark .filter-btn { border-color: #4b5563; } .filter-btn.active { background-color: #8b5cf6; color: white; border-color: #8b5cf6; }`}</style>

            {/* Opportunities Grid */}
            {filteredOpportunities.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredOpportunities.map(opp => (
                        <OpportunityCard key={opp.id} opportunity={opp} onClick={() => onOpportunityClick(opp)} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 text-slate-500 dark:text-slate-400">
                    <p className="text-xl font-semibold">No opportunities found.</p>
                    <p>Try adjusting your search or filters.</p>
                </div>
            )}
        </div>
    );
};

export default OpportunitiesPage;