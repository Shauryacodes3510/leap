
import React, { useState, useEffect } from 'react';
import { Advertisement } from '../types';

interface AdvertisementModalProps {
    ad: Advertisement | null;
    onClose: () => void;
    onSave: (ad: Advertisement) => void;
}

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

const AdvertisementModal: React.FC<AdvertisementModalProps> = ({ ad, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Advertisement>>({
        image_url: null,
        mobile_image_url: null,
        link: '',
        mobile_display_mode: 'aspect',
    });

    useEffect(() => {
        if (ad) {
            setFormData(ad);
        }
    }, [ad]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.image_url) {
            alert('Please provide a desktop banner image URL.');
            return;
        }
        onSave({
            ...formData,
            id: ad?.id || `ad-${Date.now()}`,
        } as Advertisement);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'image_url' | 'mobile_image_url') => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert('Image size should be less than 2MB.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, [field]: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-10 px-4 overflow-y-auto">
            <div className="w-full max-w-lg bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-2xl shadow-2xl animate-zoom-in my-8">
                <div className="p-4 flex justify-between items-center rounded-t-2xl border-b dark:border-slate-700">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{ad ? 'Edit Ad Banner' : 'Add New Ad Banner'}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6 text-slate-500" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    
                    {/* Desktop Image */}
                    <div>
                        <label className="label">Desktop Banner Image (Wide)</label>
                        <input id="image_url" type="url" value={formData.image_url || ''} onChange={handleChange} className="input-field mb-2" placeholder="https://example.com/desktop.jpg" required />
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'image_url')} className="file-input" />
                        {formData.image_url && <img src={formData.image_url} alt="Desktop Preview" className="mt-2 rounded-lg max-h-40 w-full object-contain bg-slate-200 dark:bg-slate-700" />}
                    </div>

                    {/* Mobile Image */}
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                        <label className="label">Mobile Banner Image (Optional)</label>
                        <p className="text-xs text-slate-500 mb-2">If not provided, the desktop image will be used.</p>
                        <input id="mobile_image_url" type="url" value={formData.mobile_image_url || ''} onChange={handleChange} className="input-field mb-2" placeholder="https://example.com/mobile.jpg" />
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'mobile_image_url')} className="file-input" />
                        {formData.mobile_image_url && <img src={formData.mobile_image_url} alt="Mobile Preview" className="mt-2 rounded-lg max-h-40 w-full object-contain bg-slate-200 dark:bg-slate-700" />}
                    </div>

                    {/* Mobile Display Options */}
                    <div>
                        <label htmlFor="mobile_display_mode" className="label">Mobile Display Mode</label>
                        <select id="mobile_display_mode" value={formData.mobile_display_mode || 'aspect'} onChange={handleChange} className="input-field">
                            <option value="aspect">Maintain Aspect Ratio (Fit Width)</option>
                            <option value="fixed">Fixed Height & Crop (Fill Area)</option>
                        </select>
                        <p className="text-xs text-slate-500 mt-1">
                            'Fixed Height' forces the banner to be taller on mobile (~300px), cropping the image if necessary. 
                            'Maintain Aspect Ratio' keeps the full image visible but might be small.
                        </p>
                    </div>

                    {/* Link */}
                    <div>
                        <label htmlFor="link" className="label">Link URL (Optional)</label>
                        <input id="link" type="url" value={formData.link || ''} onChange={handleChange} className="input-field" placeholder="https://..." />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
                        <button type="submit" className="px-6 py-2 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700">Save Banner</button>
                    </div>
                </form>
            </div>
             <style>{`.label { display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem; color: #475569; } .dark .label { color: #e2e8f0; } .file-input, .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; font-size: 0.875rem; } .dark .file-input, .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};

export default AdvertisementModal;
