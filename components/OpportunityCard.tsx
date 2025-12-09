import React from 'react';
import { Opportunity, OpportunityCategory } from '../types';

interface OpportunityCardProps {
    opportunity: Opportunity;
    onClick: () => void;
}

const categoryColors: Record<OpportunityCategory, string> = {
    Internship: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    Event: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
    Funding: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    Collaboration: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    Update: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};

const OpportunityCard: React.FC<OpportunityCardProps> = ({ opportunity, onClick }) => {
    return (
        <div 
            onClick={onClick}
            className="group flex flex-col rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 transition-all duration-300 hover:shadow-xl dark:hover:shadow-glow-white hover:-translate-y-1 cursor-pointer overflow-hidden"
        >
            {opportunity.image_url && (
                <div className="h-40 overflow-hidden">
                    <img src={opportunity.image_url} alt={opportunity.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                </div>
            )}
            <div className="p-5 flex flex-col flex-grow">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full self-start ${categoryColors[opportunity.category]}`}>{opportunity.category}</span>
                <h3 className="font-bold text-lg mt-2 text-slate-800 dark:text-slate-100">{opportunity.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 flex-grow">
                    {opportunity.description.substring(0, 100)}{opportunity.description.length > 100 ? '...' : ''}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-700/50 text-right">
                    <span className="text-sm font-semibold text-purple-600 dark:text-purple-400 group-hover:underline">
                        Learn More &rarr;
                    </span>
                </div>
            </div>
        </div>
    );
};

export default OpportunityCard;