import React, { useState } from 'react';
import { Opportunity } from '../types';
import OpportunityModal from './OpportunityModal';

interface OpportunityManagementProps {
    opportunities: Opportunity[];
    onSave: (opportunity: Opportunity) => void;
    onDelete: (id: string) => void;
}

const OpportunityManagement: React.FC<OpportunityManagementProps> = ({ opportunities, onSave, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);

    const handleOpenModal = (opp: Opportunity | null = null) => {
        setEditingOpp(opp);
        setIsModalOpen(true);
    };

    const handleSave = (opp: Opportunity) => {
        onSave(opp);
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this opportunity?')) {
            onDelete(id);
        }
    };
    
    return (
        <div className="animate-fade-in">
             {isModalOpen && (
                <OpportunityModal 
                    opportunity={editingOpp}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
             <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-blue-green text-white">+ Add Opportunity</button>
            </div>

             <div className="overflow-x-auto rounded-lg border bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Title</th>
                            <th className="th">Category</th>
                            <th className="th">Status</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {opportunities.map(opp => (
                            <tr key={opp.id}>
                                <td className="td font-semibold">{opp.title}</td>
                                <td className="td">{opp.category}</td>
                                <td className="td">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${opp.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}>
                                        {opp.status}
                                    </span>
                                </td>
                                <td className="td space-x-2 text-xs">
                                    <button onClick={() => handleOpenModal(opp)} className="font-semibold text-blue-600 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(opp.id)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <style>{`.th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; } .td { padding: 12px 16px; font-size: 0.875rem; }`}</style>
            </div>
        </div>
    )
}

export default OpportunityManagement;
