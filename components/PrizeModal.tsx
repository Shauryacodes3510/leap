import React, { useState, useEffect } from 'react';
import { Prize } from '../types';

interface PrizeModalProps {
    prize: Prize | null;
    onClose: () => void;
    onSave: (prize: Partial<Prize>) => Promise<void>;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const PrizeModal: React.FC<PrizeModalProps> = ({ prize, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Prize>>(
        prize || { rank: '', icon: '🏆', title: '', subtitle: '', tag: '' }
    );
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setFormData(prize || { rank: '', icon: '🏆', title: '', subtitle: '', tag: '' });
    }, [prize]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({...prev, [id]: value}));
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await onSave(formData);
        } catch (error) {
            // Error is handled by parent, but we should stop loading here.
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="w-full max-w-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center bg-gradient-blue-purple rounded-t-2xl">
                    <h3 className="text-xl font-bold text-white">{prize ? `Edit Prize for ${prize.rank}` : 'Add New Prize'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-white/80 hover:text-white" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 pt-8 space-y-4">
                    <div><label htmlFor="rank" className="label">Rank</label><input id="rank" type="text" value={formData.rank || ''} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="icon" className="label">Icon (Emoji)</label><input id="icon" type="text" value={formData.icon || ''} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="title" className="label">Title</label><input id="title" type="text" value={formData.title || ''} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="subtitle" className="label">Subtitle</label><input id="subtitle" type="text" value={formData.subtitle || ''} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="tag" className="label">Tag</label><input id="tag" type="text" value={formData.tag || ''} onChange={handleChange} required className="input-field" /></div>
                    
                    <div className="flex justify-end pt-4">
                        <button type="submit" disabled={isLoading} className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white hover:opacity-90 transition-opacity shadow-md disabled:bg-slate-400 disabled:opacity-70">
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
             <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; color: #475569; margin-bottom: 0.25rem; } 
                .dark .label { color: #d1d5db; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } 
                .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }
            `}</style>
        </div>
    );
};

export default PrizeModal;