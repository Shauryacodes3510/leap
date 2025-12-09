import React, { useState, useEffect } from 'react';
import { LearningResource } from '../types';

interface LearnResourceModalProps {
    resource: LearningResource | null;
    onClose: () => void;
    onSave: (resource: Partial<LearningResource>) => Promise<void>;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const LearnResourceModal: React.FC<LearnResourceModalProps> = ({ resource, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<LearningResource>>({
        title: '',
        url: '',
        category: 'Growth',
        type: 'Article',
        description: '',
        tags: [],
        visibility: 'public',
        release_date: '',
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (resource) {
            setFormData({
                ...resource,
                tags: resource.tags || [],
                release_date: resource.release_date ? new Date(resource.release_date).toISOString().substring(0, 16) : '',
            });
        }
    }, [resource]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        if (id === 'tags') {
            setFormData(prev => ({ ...prev, tags: value.split(',').map(t => t.trim()) }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;
        setIsLoading(true);
        try {
            await onSave({
                ...formData,
                id: resource?.id, // id will be undefined for new resources
            });
        } catch (error) {
            // Error is handled by the parent component, but we should stop loading
            console.error("Save failed in modal:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center bg-gradient-blue-purple rounded-t-2xl">
                    <h3 className="text-xl font-bold text-white">{resource ? 'Edit Resource' : 'Add New Resource'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-white/80 hover:text-white" /></button>
                </div>
                <form onSubmit={handleSubmit} className="px-6 pt-2.5 pb-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div><label htmlFor="title" className="label">Title</label><input id="title" type="text" value={formData.title} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="url" className="label">URL</label><input id="url" type="url" value={formData.url} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="description" className="label">Description</label><textarea id="description" value={formData.description || ''} onChange={handleChange} rows={3} className="input-field" /></div>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div><label htmlFor="category" className="label">Category</label><select id="category" value={formData.category} onChange={handleChange} className="input-field"><option>Growth</option><option>Fundraising</option><option>No-Code</option><option>AI</option><option>General</option></select></div>
                        <div><label htmlFor="type" className="label">Type</label><select id="type" value={formData.type} onChange={handleChange} className="input-field"><option>Article</option><option>Video</option><option>Tool</option><option>Tutorial</option></select></div>
                        <div><label htmlFor="visibility" className="label">Visibility</label><select id="visibility" value={formData.visibility} onChange={handleChange} className="input-field"><option value="public">Public</option><option value="private">Private</option><option value="draft">Draft</option></select></div>
                    </div>
                    <div><label htmlFor="tags" className="label">Tags (comma-separated)</label><input id="tags" type="text" value={formData.tags?.join(', ')} onChange={handleChange} className="input-field" /></div>
                    <div><label htmlFor="release_date" className="label">Release Date (Optional)</label><input id="release_date" type="datetime-local" value={formData.release_date} onChange={handleChange} className="input-field" /></div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" disabled={isLoading} className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white disabled:opacity-70 disabled:cursor-not-allowed">
                            {isLoading ? 'Saving...' : 'Save Resource'}
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                .label { 
                    display: block; 
                    font-size: 0.875rem; 
                    font-weight: 500; 
                    color: #475569;
                    margin-bottom: 0.25rem; 
                } 
                .dark .label { 
                    color: #d1d5db; 
                }
                .input-field { 
                    width: 100%; 
                    padding: 0.5rem 0.75rem; 
                    border: 1px solid #cbd5e1;
                    border-radius: 0.375rem;
                    background-color: #f8fafc;
                    color: #1e293b;
                } 
                .dark .input-field { 
                    border-color: #475569; 
                    background-color: #1e293b; 
                    color: #f1f5f9;
                }
            `}</style>
        </div>
    );
};

export default LearnResourceModal;