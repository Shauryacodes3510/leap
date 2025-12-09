import React, { useState, useEffect } from 'react';
import { PlatformUpdate, View } from '../types';

interface PlatformUpdateModalProps {
    update: PlatformUpdate | null;
    onClose: () => void;
    onSave: (update: PlatformUpdate) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const allViews: View[] = [
    'home', 'project', 'pitch', 'learning', 'reels', 'compliance', 'hub', 'profile', 'explore', 'growth', 
    'examiner', 'admin', 'grants', 'funnel', 'rebuild', 'interview', 'sprint', 'leaderboard', 
    'learn', 'arena', 'arenaChallenge', 'arenaCreate', 'portfolios', 'publicProfile', 'groupPage', 'opportunities', 'arenaProject'
];

const PlatformUpdateModal: React.FC<PlatformUpdateModalProps> = ({ update, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<PlatformUpdate>>({
        tag: '',
        icon: '📢',
        title: '',
        description: '',
        cta: { text: '', view: 'home' },
        is_new: true,
    });
    
    useEffect(() => {
        if (update) {
            setFormData(update);
        }
    }, [update]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value, type } = e.target;
        if (id === 'ctaText' || id === 'ctaView') {
            const ctaField = id === 'ctaText' ? 'text' : 'view';
            setFormData(prev => ({ ...prev, cta: { ...prev.cta!, [ctaField]: value as any }}));
        } else if (type === 'checkbox') {
             setFormData(prev => ({ ...prev, [id]: (e.target as HTMLInputElement).checked }));
        }
        else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as PlatformUpdate);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center rounded-t-2xl">
                    <h3 className="text-xl font-bold">{update ? 'Edit Update' : 'Add New Update'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div className="grid md:grid-cols-3 gap-4">
                        <div><label htmlFor="tag" className="label">Tag</label><input id="tag" type="text" value={formData.tag} onChange={handleChange} required className="input-field" placeholder="e.g., New Feature"/></div>
                        <div><label htmlFor="icon" className="label">Icon (Emoji)</label><input id="icon" type="text" value={formData.icon} onChange={handleChange} required className="input-field" placeholder="e.g., 🔥"/></div>
                        <div className="flex items-center pt-6"><input id="is_new" type="checkbox" checked={formData.is_new} onChange={handleChange} className="h-4 w-4" /><label htmlFor="is_new" className="label mb-0 ml-2">Show as "New"?</label></div>
                    </div>
                    <div><label htmlFor="title" className="label">Title</label><input id="title" type="text" value={formData.title} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="description" className="label">Description</label><textarea id="description" value={formData.description} onChange={handleChange} rows={3} required className="input-field" /></div>
                     <div className="grid md:grid-cols-2 gap-4">
                        <div><label htmlFor="ctaText" className="label">CTA Button Text</label><input id="ctaText" type="text" value={formData.cta?.text} onChange={handleChange} required className="input-field" /></div>
                        <div><label htmlFor="ctaView" className="label">CTA Link</label><select id="ctaView" value={formData.cta?.view} onChange={handleChange} className="input-field">{allViews.map(v => <option key={v} value={v}>{v}</option>)}</select></div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white">Save Update</button>
                    </div>
                </form>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};

export default PlatformUpdateModal;