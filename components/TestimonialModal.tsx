import React, { useState, useEffect } from 'react';
import { Testimonial } from '../types';

interface TestimonialModalProps {
    testimonial: Testimonial | null;
    onClose: () => void;
    onSave: (testimonial: Testimonial) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const TestimonialModal: React.FC<TestimonialModalProps> = ({ testimonial, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Testimonial>>({
        name: '',
        role: '',
        quote: '',
        avatar_url: '',
    });

    useEffect(() => {
        if (testimonial) {
            setFormData(testimonial);
        }
    }, [testimonial]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, avatar_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            id: testimonial?.id || `test-${Date.now()}`,
        } as Testimonial);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-6 px-4">
            <div className="w-full max-w-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in">
                <div className="p-4 flex justify-between items-center rounded-t-2xl">
                    <h3 className="text-xl font-bold">{testimonial ? 'Edit Testimonial' : 'Add New Testimonial'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div><label htmlFor="name" className="label">Author Name</label><input id="name" type="text" value={formData.name} onChange={handleChange} required className="input-field" /></div>
                        <div><label htmlFor="role" className="label">Author Role</label><input id="role" type="text" value={formData.role} onChange={handleChange} required className="input-field" /></div>
                    </div>
                    <div><label htmlFor="quote" className="label">Quote</label><textarea id="quote" value={formData.quote} onChange={handleChange} rows={4} required className="input-field" /></div>
                    <div>
                        <label className="label">Avatar Image</label>
                        <input type="file" onChange={handleImageUpload} accept="image/*" className="file-input" />
                        {formData.avatar_url && <img src={formData.avatar_url} alt="Avatar Preview" className="mt-2 w-16 h-16 rounded-full" />}
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-6 py-2 font-semibold rounded-lg bg-gradient-blue-green text-white">Save Testimonial</button>
                    </div>
                </form>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } .input-field, .file-input { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .label { color: #d1d5db; } .dark .input-field, .dark .file-input { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};

export default TestimonialModal;
