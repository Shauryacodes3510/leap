
import React, { useMemo, useState } from 'react';
import { View, Opportunity, Masterclass, Community } from '../types';
import { useData } from '../contexts/DataProvider';
import { useAuth } from '../contexts/AuthContext';
import { BackIcon } from './Icons';
import MasterclassApplyModal from './MasterclassApplyModal';

interface OpportunityPageProps {
    opportunityId: string;
    onNavigate: (view: View, contextId?: string) => void;
}

const OpportunityPage: React.FC<OpportunityPageProps> = ({ opportunityId, onNavigate }) => {
    const { opportunities, masterclasses, communities, applyToMasterclass, joinCommunity } = useData();
    const { currentUser, updateCurrentUser } = useAuth();

    const [selectedMasterclass, setSelectedMasterclass] = useState<Masterclass | null>(null);
    const [isJoiningCommunity, setIsJoiningCommunity] = useState(false);
    const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const opportunity = useMemo(() => opportunities.find(o => o.id === opportunityId), [opportunityId, opportunities]);

    const handleConfirmApplication = async (masterclassId: string, motivation: string) => {
        if (!currentUser) throw new Error("You must be logged in.");
        await applyToMasterclass({ masterclass_id: masterclassId, user_id: currentUser.id, motivation });
        setActionFeedback({ type: 'success', message: 'Application submitted successfully!' });
    };

    const handleCTA = async () => {
        if (!opportunity || !currentUser) return;
        setActionFeedback(null);

        switch (opportunity.cta_action) {
            case 'link':
                if (opportunity.external_link) window.open(opportunity.external_link, '_blank');
                break;
            case 'apply_masterclass':
                const masterclassToApply = masterclasses.find(mc => mc.id === opportunity.cta_target_id);
                if (masterclassToApply) setSelectedMasterclass(masterclassToApply);
                break;
            case 'join_community':
                if (opportunity.cta_target_id) {
                    setIsJoiningCommunity(true);
                    try {
                        // FIX: The joinCommunity function expects only one argument (communityId).
                        await joinCommunity(opportunity.cta_target_id);
                        const newJoined = Array.from(new Set([...(currentUser.joined_communities || []), opportunity.cta_target_id]));
                        await updateCurrentUser({ joined_communities: newJoined });
                        setActionFeedback({ type: 'success', message: 'Successfully joined community!' });
                    } catch (error: any) {
                        setActionFeedback({ type: 'error', message: `Failed to join: ${error.message}` });
                    } finally {
                        setIsJoiningCommunity(false);
                    }
                }
                break;
            default:
                break;
        }
    };
    
    const isActionTaken = useMemo(() => {
        if (!currentUser || !opportunity.cta_target_id) return false;
        if (opportunity.cta_action === 'join_community') {
            return currentUser.joined_communities?.includes(opportunity.cta_target_id);
        }
        if (opportunity.cta_action === 'apply_masterclass') {
            const mc = masterclasses.find(m => m.id === opportunity.cta_target_id);
            return mc?.applicants?.some(a => a.user_id === currentUser.id);
        }
        return false;
    }, [currentUser, opportunity, masterclasses]);

    if (!opportunity) {
        return <div className="p-8 text-center">Opportunity not found.</div>;
    }

    return (
        <div className="animate-fade-in max-w-4xl mx-auto">
            {selectedMasterclass && (
                <MasterclassApplyModal 
                    masterclass={selectedMasterclass}
                    onClose={() => setSelectedMasterclass(null)}
                    onConfirmApplication={handleConfirmApplication}
                />
            )}
            <header className="flex items-center gap-4 mb-8">
                <button onClick={() => onNavigate('opportunities')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800">
                    <BackIcon className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold">{opportunity.headline || opportunity.title}</h1>
                </div>
            </header>

            <div className="p-6 rounded-2xl shadow-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
                {opportunity.image_url && <img src={opportunity.image_url} alt={opportunity.title} className="w-full h-auto max-h-80 object-cover rounded-lg mb-6" />}
                
                <div className="prose prose-lg dark:prose-invert max-w-none prose-p:text-slate-600 dark:prose-p:text-slate-300">
                    <p>{opportunity.body_content || opportunity.description}</p>
                </div>

                {opportunity.cta_text && (
                    <div className="mt-8 pt-6 border-t border-slate-300 dark:border-slate-700 text-center">
                        <button 
                            onClick={handleCTA}
                            disabled={isJoiningCommunity || isActionTaken}
                            className="px-8 py-3 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-transform hover:scale-105 disabled:bg-slate-500 disabled:cursor-not-allowed"
                        >
                            {isJoiningCommunity ? 'Joining...' : (isActionTaken ? 'Action Taken ✅' : opportunity.cta_text)}
                        </button>
                        {actionFeedback && (
                            <p className={`mt-3 text-sm font-semibold ${actionFeedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                {actionFeedback.message}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OpportunityPage;
