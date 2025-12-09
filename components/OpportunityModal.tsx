import React, { useState, useEffect } from 'react';
import { Opportunity, OpportunityCategory } from '../types';

interface OpportunityModalProps {
    opportunity: Opportunity | null;
    onClose: () => void;
    onSave: (opportunity: Opportunity) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const categories: OpportunityCategory[] = ['Internship', 'Event', 'Funding', 'Collaboration', 'Update'];

const OpportunityModal: React.FC<OpportunityModalProps> = ({ opportunity, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Opportunity>>({
        title: '',
        description: '',
        image_url: '',
        external_link: '',
        category: 'Update',
        status: 'Active',
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (opportunity) {
            setFormData(opportunity);
        }
    }, [opportunity]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate save
        setTimeout(() => {
            onSave(formData as Opportunity);
            setIsLoading(false);
        }, 500);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center bg-gradient-blue-purple rounded-t-2xl">
                    <h3 className="text-xl font-bold text-white">{opportunity ? 'Edit Opportunity' : 'Add New Opportunity'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-white/80 hover:text-white" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div><label htmlFor="title" className="label">Title</label><input id="title" type="text" value={formData.title} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="description" className="label">Description</label><textarea id="description" value={formData.description} onChange={handleChange} rows={5} required className="input-field" /></div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div><label htmlFor="external_link" className="label">External Link (Optional)</label><input id="external_link" type="url" value={formData.external_link} onChange={handleChange} className="input-field" /></div>
                        <div><label htmlFor="image_url" className="label">Image (Optional)</label><input id="image_url" type="file" onChange={handleImageUpload} accept="image/png, image/jpeg" className="file-input" /></div>
                    </div>
                    {formData.image_url && <div className="text-center"><img src={formData.image_url} alt="Preview" className="w-48 h-auto inline-block rounded-md" /></div>}
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="category" className="label">Category</label>
                            <select id="category" value={formData.category} onChange={handleChange} className="input-field">
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="status" className="label">Status</label>
                            <select id="status" value={formData.status} onChange={handleChange} className="input-field">
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" disabled={isLoading} className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white disabled:opacity-70">
                            {isLoading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; }
                .input-field, .file-input { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } 
                .dark .label { color: #d1d5db; }
                .dark .input-field, .dark .file-input { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }
            `}</style>
        </div>
    );
};

export default OpportunityModal;