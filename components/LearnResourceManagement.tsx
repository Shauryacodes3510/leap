import React, { useState } from 'react';
import { LearningResource, Clarification } from '../types';
import LearnResourceModal from './LearnResourceModal';
import { findAndAnalyzeResources } from '../services/geminiService';

interface LearnResourceManagementProps {
    learningResources: LearningResource[];
    onSave: (resource: Partial<LearningResource>) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    onSaveBulk: (resources: Partial<LearningResource>[]) => Promise<void>;
}

const LearnResourceManagement: React.FC<LearnResourceManagementProps> = ({ learningResources, onSave, onDelete, onSaveBulk }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingResource, setEditingResource] = useState<LearningResource | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    // State for AI Fetcher
    const [aiSearchTopic, setAiSearchTopic] = useState('');
    const [isFetching, setIsFetching] = useState(false);
    const [fetchedResources, setFetchedResources] = useState<LearningResource[]>([]);
    const [selectedToSave, setSelectedToSave] = useState<Record<string, boolean>>({});

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };
    
    const handleOpenModal = (resource: LearningResource | null = null) => {
        setEditingResource(resource);
        setIsModalOpen(true);
    };

    const handleSave = async (resourceToSave: Partial<LearningResource>) => {
        try {
            await onSave(resourceToSave);
            showToast('Resource saved successfully!', 'success');
            setIsModalOpen(false);
        } catch (error: any) {
            showToast(`Error: ${error.message}`, 'error');
            throw error;
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Delete this resource?')) {
            try {
                await onDelete(id);
                showToast('Resource deleted successfully!', 'success');
            } catch (error: any) {
                showToast(`Error: ${error.message}`, 'error');
            }
        }
    };
    
    const handleFetchWithAI = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!aiSearchTopic.trim()) return;
        
        setIsFetching(true);
        setFetchedResources([]);
        setSelectedToSave({});
        try {
            const result = await findAndAnalyzeResources(aiSearchTopic);
            if (Array.isArray(result)) {
                setFetchedResources(result);
                // Pre-select all fetched resources
                const initialSelection = result.reduce((acc, res) => {
                    acc[res.url] = true;
                    return acc;
                }, {} as Record<string, boolean>);
                setSelectedToSave(initialSelection);
            } else {
                showToast(`Clarification needed: ${(result as Clarification).clarificationNeeded}`, 'error');
            }
        } catch (error: any) {
            showToast(`AI Fetch Error: ${error.message}`, 'error');
        } finally {
            setIsFetching(false);
        }
    };
    
    const handleToggleSelect = (url: string) => {
        setSelectedToSave(prev => ({ ...prev, [url]: !prev[url] }));
    };

    const handleUpdateFetchedResource = (updatedResource: LearningResource) => {
        setFetchedResources(prev => prev.map(res => res.url === updatedResource.url ? updatedResource : res));
    };

    const handleSaveSelected = async () => {
        const resourcesToSave = fetchedResources.filter(res => selectedToSave[res.url]);
        if (resourcesToSave.length === 0) {
            showToast('No resources selected to save.', 'error');
            return;
        }
        try {
            await onSaveBulk(resourcesToSave);
            showToast(`${resourcesToSave.length} resources saved successfully!`, 'success');
            // Clear the review section
            setFetchedResources([]);
            setSelectedToSave({});
            setAiSearchTopic('');
        } catch (error: any) {
            showToast(`Bulk Save Error: ${error.message}`, 'error');
        }
    };

    return (
        <div className="animate-fade-in space-y-8">
             {toast && (
                <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white font-semibold shadow-lg z-50 ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
                    {toast.message}
                </div>
            )}
            {isModalOpen && (
                <LearnResourceModal 
                    resource={editingResource}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
            
            {/* AI Fetcher Section */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-md border dark:border-slate-700">
                <h3 className="font-bold text-lg mb-2">Fetch Resources with AI</h3>
                <form onSubmit={handleFetchWithAI} className="flex flex-col sm:flex-row gap-2">
                    <input 
                        type="text"
                        value={aiSearchTopic}
                        onChange={e => setAiSearchTopic(e.target.value)}
                        placeholder="e.g., Best React tutorials for beginners"
                        className="input-field flex-grow"
                    />
                    <button type="submit" disabled={isFetching || !aiSearchTopic.trim()} className="btn-primary">
                        {isFetching ? 'Fetching...' : '✨ Fetch'}
                    </button>
                </form>

                {isFetching && <p className="text-center text-sm text-slate-500 mt-4">AI is searching for resources, please wait...</p>}

                {fetchedResources.length > 0 && (
                    <div className="mt-4 pt-4 border-t dark:border-slate-700">
                        <h4 className="font-semibold mb-2">Review Fetched Resources ({Object.values(selectedToSave).filter(Boolean).length} selected)</h4>
                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {fetchedResources.map(res => (
                                <FetchedResourceCard 
                                    key={res.url}
                                    resource={res}
                                    isSelected={selectedToSave[res.url] || false}
                                    onToggleSelect={() => handleToggleSelect(res.url)}
                                    onUpdate={handleUpdateFetchedResource}
                                />
                            ))}
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => setFetchedResources([])} className="btn-secondary">Clear</button>
                            <button onClick={handleSaveSelected} className="btn-primary">Save Selected</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Existing Resources Section */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Existing Resources</h2>
                    <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">+ Add Manually</button>
                </div>
                <div className="overflow-x-auto rounded-lg border bg-white dark:bg-slate-800 shadow-md">
                    <table className="min-w-full divide-y">
                        <thead className="bg-slate-50 dark:bg-slate-700/50">
                            <tr>
                                <th className="th">Title</th>
                                <th className="th">Category</th>
                                <th className="th">Type</th>
                                <th className="th">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {learningResources.map(res => (
                                <tr key={res.id}>
                                    <td className="td font-semibold">{res.title}</td>
                                    <td className="td">{res.category}</td>
                                    <td className="td">{res.type}</td>
                                    <td className="td space-x-2 text-xs">
                                        <button onClick={() => handleOpenModal(res)} className="font-semibold text-blue-600 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(res.id!)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
             <style>{`
                .th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; } .td { padding: 12px 16px; font-size: 0.875rem; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.5rem; background-color: #f8fafc; } 
                .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }
                .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; }
                .btn-secondary { padding: 8px 16px; background-color: #e5e7eb; color: #1f2937; border-radius: 8px; font-weight: 600; }
                .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
             `}</style>
        </div>
    );
};

// A new component to be created, placing it here for now.
const FetchedResourceCard: React.FC<{
    resource: LearningResource,
    isSelected: boolean,
    onToggleSelect: () => void,
    onUpdate: (resource: LearningResource) => void
}> = ({ resource, isSelected, onToggleSelect, onUpdate }) => {
    
    const [localResource, setLocalResource] = useState(resource);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        const updated = { ...localResource, [id]: value };
        if (id === 'tags') {
            updated.tags = value.split(',').map(t => t.trim());
        }
        setLocalResource(updated);
        onUpdate(updated); // Propagate changes up immediately
    };

    return (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border dark:border-slate-700 rounded-lg flex gap-3">
            <input type="checkbox" checked={isSelected} onChange={onToggleSelect} className="mt-1" />
            <div className="flex-grow space-y-2">
                <input id="title" value={localResource.title} onChange={handleChange} className="input-field-sm font-bold w-full" />
                <textarea id="description" value={localResource.description} onChange={handleChange} className="input-field-sm w-full text-xs" rows={2} />
                <div className="grid grid-cols-3 gap-2">
                    <select id="category" value={localResource.category} onChange={handleChange} className="input-field-sm text-xs">
                        <option>Growth</option><option>Fundraising</option><option>No-Code</option><option>AI</option><option>General</option>
                    </select>
                    <select id="type" value={localResource.type} onChange={handleChange} className="input-field-sm text-xs">
                        <option>Article</option><option>Video</option><option>Tool</option><option>Tutorial</option>
                    </select>
                    <input id="tags" value={(localResource.tags || []).join(', ')} onChange={handleChange} className="input-field-sm text-xs" placeholder="tags, comma, separated" />
                </div>
                 <a href={localResource.url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-500 hover:underline truncate block">{localResource.url}</a>
            </div>
             <style>{`.input-field-sm { width: 100%; padding: 0.25rem 0.5rem; font-size: 0.875rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .input-field-sm { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
}

export default LearnResourceManagement;