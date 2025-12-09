import React, { useState } from 'react';
import { Requirement } from '../types';

interface PostRequirementModalProps {
  onClose: () => void;
  // FIX: Corrected Omit properties to match the Requirement type and the implementation in App.tsx.
  onPostRequirement: (newReq: Omit<Requirement, 'id' | 'author_id' | 'interested_user_ids' | 'created_at'>) => Promise<void>;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const PostRequirementModal: React.FC<PostRequirementModalProps> = ({ onClose, onPostRequirement }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [tenureDays, setTenureDays] = useState<number>(7);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;

        setIsLoading(true);
        setError(null);

        // Calculate expires_at
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + tenureDays);

        try {
            await onPostRequirement({
                title,
                description,
                tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
                expires_at: expiresAt.toISOString()
            });
            // Success is handled by parent closing the modal, or we can close it here if prop wasn't async.
            // Since prop IS async now, we rely on parent to close or handle success, BUT typical pattern
            // is parent handles success logic (like closing). If parent closes, this component unmounts.
        } catch (err: any) {
            console.error("Error posting requirement:", err);
            setError(err.message || "Failed to post requirement. Please try again.");
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in" onClick={onClose}>
            <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl animate-zoom-in border border-slate-300 dark:border-slate-700" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xl font-bold">Post a New Requirement</h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"><CloseIcon className="h-6 w-6" /></button>
                </div>
                
                {error && (
                    <div className="px-6 pt-4">
                        <div className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="title" className="label">Title</label>
                        <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)} className="input-field" placeholder="e.g., Looking for a Technical Co-founder" required disabled={isLoading} />
                    </div>
                    <div>
                        <label htmlFor="description" className="label">Description</label>
                        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={4} className="input-field" placeholder="Describe what you need in detail..." required disabled={isLoading} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="tags" className="label">Tags (comma-separated)</label>
                            <input id="tags" type="text" value={tags} onChange={e => setTags(e.target.value)} className="input-field" placeholder="e.g., React, Node.js, FinTech" disabled={isLoading} />
                        </div>
                        <div>
                            <label htmlFor="tenure" className="label">Duration (Tenure)</label>
                            <select 
                                id="tenure" 
                                value={tenureDays} 
                                onChange={e => setTenureDays(parseInt(e.target.value))} 
                                className="input-field"
                                disabled={isLoading}
                            >
                                <option value={3}>3 Days</option>
                                <option value={7}>7 Days (Default)</option>
                                <option value={14}>14 Days</option>
                                <option value={30}>30 Days</option>
                                <option value={60}>60 Days</option>
                            </select>
                        </div>
                    </div>
                   
                    <div className="flex justify-end pt-2">
                        <button type="submit" disabled={isLoading} className="px-6 py-2.5 text-base font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors">
                           {isLoading ? 'Posting...' : 'Post Requirement'}
                        </button>
                    </div>
                </form>
            </div>
             <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; color: #4b5563; margin-bottom: 0.5rem; }
                .dark .label { color: #d1d5db; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; background-color: white; border: 1px solid #cbd5e1; border-radius: 0.5rem; }
                .dark .input-field { background-color: #1f2937; border-color: #4b5563; color: #e5e7eb; }
                .input-field:disabled { opacity: 0.6; cursor: not-allowed; }
            `}</style>
        </div>
    );
};

export default PostRequirementModal;