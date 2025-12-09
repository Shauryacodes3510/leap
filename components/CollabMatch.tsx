
import React from 'react';
import { ProjectPlan, CollaboratorProfile } from '../types';

interface CollabMatchProps {
    plan: ProjectPlan;
    onStartChat: (collaborator: CollaboratorProfile) => void;
}

const CollabMatch: React.FC<CollabMatchProps> = ({ plan, onStartChat }) => {

    if (!plan.collaboratorMatches || plan.collaboratorMatches.length === 0) {
        return (
             <div className="premium-card mt-10 rounded-2xl p-6 text-white text-center">
                <h3 className="text-2xl font-bold mb-2">🤝 AI-Powered Collaborator Matches</h3>
                <p className="text-slate-400">We couldn't find any perfect matches for your project yet. Try refining your idea or check back later as new builders join!</p>
            </div>
        );
    }

    return (
        <div className="premium-card mt-10 rounded-2xl p-6 text-white">
            <h3 className="text-2xl font-bold">🤝 AI-Powered Collaborator Matches</h3>
            <p className="text-slate-400 mt-1">Founders from the LEAP network with the skills you need:</p>
            <div className="mt-4 space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {plan.collaboratorMatches.map((match) => (
                    <div key={match.id} className="premium-card-inner rounded-xl p-4 transition-all hover:bg-slate-800/50">
                        <div className="flex items-start gap-4">
                            <img src={match.avatarUrl} alt={match.name} className="w-16 h-16 rounded-full border-2 border-purple-500/30" />
                            <div className="flex-grow min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-lg text-slate-100">{match.name}</h4>
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-900/50 text-purple-300 border border-purple-500/30">
                                                {match.matchType}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-400 font-medium mt-0.5">{match.topSkills.join(' • ')}</p>
                                    </div>
                                    {match.matchPercent !== undefined && (
                                        <div className="text-right hidden sm:block">
                                            <span className="text-2xl font-bold text-green-400">{match.matchPercent}%</span>
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Match Score</p>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Percentage Bar */}
                                {match.matchPercent !== undefined && (
                                    <div className="mt-3 w-full bg-slate-700/50 h-2.5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-gradient-to-r from-purple-500 to-green-400 rounded-full transition-all duration-1000 ease-out"
                                            style={{ width: `${match.matchPercent}%` }}
                                        ></div>
                                    </div>
                                )}

                                <p className="text-xs text-slate-400 mt-3 pt-2 border-t border-white/10 italic">
                                   <span className="font-semibold not-italic text-purple-300">Why they fit:</span> {match.matchReason}
                                </p>
                            </div>
                            
                            <div className="flex flex-col gap-2 flex-shrink-0 self-center">
                                 {match.matchPercent !== undefined && (
                                    <div className="text-center sm:hidden">
                                        <span className="text-xl font-bold text-green-400">{match.matchPercent}%</span>
                                    </div>
                                )}
                                <button
                                    onClick={() => onStartChat(match)}
                                    className="futuristic-button px-5 py-2 rounded-lg text-white cursor-pointer font-semibold text-sm shadow-lg shadow-purple-500/20"
                                >
                                    Connect
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(139, 92, 246, 0.5); }
            `}</style>
        </div>
    );
};

export default CollabMatch;
