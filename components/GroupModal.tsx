import React, { useState, useEffect } from 'react';
import { Community, CommunityCategory } from '../types';

interface GroupModalProps {
    community: Community | null;
    onClose: () => void;
    onSave: (community: Community) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
const categories: CommunityCategory[] = ['General', 'Startup', 'Tech', 'Marketing', 'Investment'];

const GroupModal: React.FC<GroupModalProps> = ({ community, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Community>>({
        name: '',
        description: '',
        category: 'General',
        cover_image_url: '',
        capacity: 0,
        visibility: 'Public',
        status: 'Active',
        pinned: false,
        members: [],
        campus: '',
    });

    useEffect(() => {
        if (community) {
            setFormData(community);
        }
    }, [community]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value, type } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({...prev, [id]: (e.target as HTMLInputElement).checked }));
        } else {
            setFormData(prev => ({ ...prev, [id]: type === 'number' ? Number(value) : value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as Community);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center rounded-t-2xl">
                    <h3 className="text-xl font-bold">{community ? 'Edit Group' : 'Add New Group'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div><label htmlFor="name" className="label">Group Name</label><input id="name" type="text" value={formData.name} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="description" className="label">Description</label><textarea id="description" value={formData.description} onChange={handleChange} rows={3} required className="input-field" /></div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div><label htmlFor="category" className="label">Category</label><select id="category" value={formData.category} onChange={handleChange} className="input-field">{categories.map(c => <option key={c}>{c}</option>)}</select></div>
                        <div><label htmlFor="campus" className="label">Campus</label><input id="campus" type="text" value={formData.campus || ''} onChange={handleChange} required className="input-field" placeholder="e.g., IIT Bombay, Pan-India"/></div>
                    </div>
                    <div><label htmlFor="cover_image_url" className="label">Cover Image URL</label><input id="cover_image_url" type="url" value={formData.cover_image_url || ''} onChange={handleChange} className="input-field" /></div>
                     <div className="grid md:grid-cols-3 gap-4">
                        <div><label htmlFor="capacity" className="label">Capacity (0 for unlimited)</label><input id="capacity" type="number" value={formData.capacity} onChange={handleChange} className="input-field" /></div>
                        <div><label htmlFor="visibility" className="label">Visibility</label><select id="visibility" value={formData.visibility} onChange={handleChange} className="input-field"><option>Public</option><option>Private</option></select></div>
                        <div><label htmlFor="status" className="label">Status</label><select id="status" value={formData.status} onChange={handleChange} className="input-field"><option>Active</option><option>Inactive</option></select></div>
                    </div>
                    <div className="flex items-center gap-2"><input id="pinned" type="checkbox" checked={formData.pinned} onChange={handleChange} className="h-4 w-4" /><label htmlFor="pinned" className="label mb-0">Pin this group</label></div>

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white">Save Group</button>
                    </div>
                </form>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};

export default GroupModal;