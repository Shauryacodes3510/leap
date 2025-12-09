import React, { useState } from 'react';
import { Prize } from '../types';
import PrizeModal from './PrizeModal';

interface PrizeManagerProps {
    prizes: Prize[];
    onSave: (prize: Partial<Prize>) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

const PrizeManager: React.FC<PrizeManagerProps> = ({ prizes, onSave, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPrize, setEditingPrize] = useState<Prize | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleOpenModal = (prize: Prize | null = null) => {
        setEditingPrize(prize);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPrize(null);
    };

    const handleSave = async (prize: Partial<Prize>) => {
        try {
            await onSave(prize);
            showToast('Prize saved successfully!', 'success');
            handleCloseModal();
        } catch (error) {
            console.error(error);
            showToast('Failed to save prize.', 'error');
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this prize?')) {
            try {
                await onDelete(id);
                showToast('Prize deleted successfully!', 'success');
            } catch (error) {
                console.error(error);
                showToast('Failed to delete prize.', 'error');
            }
        }
    };

    return (
        <div className="animate-fade-in">
            {isModalOpen && (
                <PrizeModal 
                    prize={editingPrize}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
            {toast && (
                <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white font-semibold shadow-lg z-50 ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {toast.message}
                </div>
            )}
            <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-blue-green text-white">+ Add Prize</button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Rank</th>
                            <th className="th">Title</th>
                            <th className="th">Subtitle</th>
                            <th className="th">Tag</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {prizes.map(prize => (
                            <tr key={prize.id} className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-800 dark:even:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                                <td className="td font-semibold">{prize.rank}</td>
                                <td className="td">{prize.title}</td>
                                <td className="td">{prize.subtitle}</td>
                                <td className="td">{prize.tag}</td>
                                <td className="td space-x-2 text-xs">
                                    <button onClick={() => handleOpenModal(prize)} className="font-semibold text-blue-600 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(prize.id)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <style>{`.th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #64748b; } .dark .th { color: #94a3b8; } .td { padding: 12px 16px; font-size: 0.875rem; }`}</style>
            </div>
        </div>
    );
};

export default PrizeManager;
