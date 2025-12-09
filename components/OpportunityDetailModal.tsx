import React from 'react';
import { Opportunity, OpportunityCategory } from '../types';

interface OpportunityDetailModalProps {
    opportunity: Opportunity;
    onClose: () => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const categoryColors: Record<OpportunityCategory, string> = {
    Internship: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    Event: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
    Funding: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    Collaboration: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    Update: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
};


const OpportunityDetailModal: React.FC<OpportunityDetailModalProps> = ({ opportunity, onClose }) => {
    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="w-full max-w-2xl bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700 flex flex-col max-h-[90vh]"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-start justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColors[opportunity.category]}`}>{opportunity.category}</span>
                        <h3 className="text-xl font-bold mt-2">{opportunity.title}</h3>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 flex-shrink-0 ml-4">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    {opportunity.image_url && (
                        <img src={opportunity.image_url} alt={opportunity.title} className="w-full h-64 object-cover rounded-lg" />
                    )}
                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{opportunity.description}</p>
                </div>
                {opportunity.external_link && (
                    <div className="flex-shrink-0 p-4 bg-slate-200/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800">
                        <a 
                            href={opportunity.external_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full text-center px-4 py-3 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                        >
                            Apply / Learn More
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OpportunityDetailModal;