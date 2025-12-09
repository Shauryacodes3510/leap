import React, { useState, useEffect } from 'react';
import { FloatingPromoConfig } from '../types';

type LocalPromoConfig = Omit<FloatingPromoConfig, 'id' | 'updated_at'> & { enabled: boolean };

const defaultLocalConfig: LocalPromoConfig = {
  enabled: false,
  image_url: null,
  button_text: 'Learn More',
  button_url: '#',
};


interface FloatingPromoManagerProps {
    config: FloatingPromoConfig | null;
    onSave: (config: LocalPromoConfig) => Promise<void>;
}

const FloatingPromoManager: React.FC<FloatingPromoManagerProps> = ({ config: initialConfig, onSave }) => {
    const [config, setConfig] = useState<LocalPromoConfig>(defaultLocalConfig);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    useEffect(() => {
        if (initialConfig) {
            // If config exists in DB, it's enabled.
            setConfig({ ...initialConfig, enabled: true });
        } else {
            // If config is null from DB, it's disabled.
            setConfig(defaultLocalConfig);
        }
    }, [initialConfig]);

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const handleSave = async () => {
        try {
            await onSave(config);
            showToast('Promotion settings saved successfully!');
        } catch (e) {
            console.error("Failed to save promo config", e);
            showToast('Error saving settings.');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value, type, checked } = e.target;
        setConfig(prev => ({
            ...prev,
            [id]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                alert('Image size should be less than 2MB.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setConfig(prev => ({ ...prev, image_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="animate-fade-in space-y-6">
            {toastMessage && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-green-500 text-white font-semibold shadow-lg z-50">
                    {toastMessage}
                </div>
            )}
            <div className="p-5 rounded-xl shadow-md bg-white dark:bg-slate-800">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">Floating Promotion Settings</h3>
                <div className="space-y-4">
                    {/* Enable Toggle */}
                    <label htmlFor="enabled" className="flex items-center justify-between cursor-pointer p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <span className="font-medium text-slate-700 dark:text-slate-300">Enable Floating Promotion</span>
                        <div className="relative">
                            <input type="checkbox" id="enabled" className="sr-only peer" checked={config.enabled} onChange={handleChange} />
                            <div className="block bg-slate-300 dark:bg-slate-600 w-12 h-7 rounded-full peer-checked:bg-purple-600"></div>
                            <div className="absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-full"></div>
                        </div>
                    </label>

                    {/* Image Upload */}
                    <div>
                        <label className="label">Promotion Image (URL or Upload)</label>
                        <input id="image_url" type="text" placeholder="https://example.com/image.png" value={config.image_url || ''} onChange={handleChange} className="input-field mb-2" />
                        <input type="file" accept="image/png, image/jpeg, image/gif" onChange={handleImageUpload} className="file-input" />
                        {config.image_url && <img src={config.image_url} alt="Preview" className="mt-2 rounded-lg max-h-40" />}
                    </div>
                    
                    {/* Text Inputs */}
                    <div className="grid md:grid-cols-2 gap-4">
                         <div><label htmlFor="button_text" className="label">Button Text</label><input id="button_text" type="text" value={config.button_text} onChange={handleChange} className="input-field" /></div>
                         <div><label htmlFor="button_url" className="label">Button URL</label><input id="button_url" type="url" value={config.button_url} onChange={handleChange} className="input-field" /></div>
                    </div>
                </div>

                <div className="flex justify-end mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button onClick={handleSave} className="px-6 py-2.5 font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700">Save Settings</button>
                </div>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } .input-field, .file-input { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; } .dark .input-field, .dark .file-input { border-color: #475569; background-color: #1e293b; }`}</style>
        </div>
    );
};

export default FloatingPromoManager;
