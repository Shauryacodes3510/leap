import React, { useState, useEffect } from 'react';
import { MarqueeConfig } from '../types';
import MarqueeRibbon from './MarqueeRibbon';

interface MarqueeManagerProps {
    config: MarqueeConfig | null;
    onSave: (config: MarqueeConfig) => Promise<void>;
}

const defaultMarqueeConfig: MarqueeConfig = {
    enabled: true,
    text: '🚀 This week is all about AI! Join the AI-Powered Study Tool challenge now. 🏆',
    background_color: '#8B5CF6',
    text_color: '#FFFFFF',
    direction: 'left',
    height: 40,
    speed: 30,
};

const MarqueeManager: React.FC<MarqueeManagerProps> = ({ config, onSave }) => {
    const [currentConfig, setCurrentConfig] = useState<MarqueeConfig>(config || defaultMarqueeConfig);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    
    useEffect(() => {
        if (config) {
            setCurrentConfig(config);
        }
    }, [config]);

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(currentConfig);
            showToast('Marquee settings saved successfully! ✅');
        } catch (error) {
            console.error('Failed to save marquee config:', error);
            showToast('Error: Failed to save settings! ❌');
        } finally {
            setIsSaving(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setCurrentConfig(prev => ({
            ...prev,
            [id]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value),
        }));
    };
    
    return (
        <div className="animate-fade-in space-y-6">
            {toastMessage && (
                <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white font-semibold shadow-lg z-50 ${toastMessage.includes('Error') ? 'bg-red-500' : 'bg-green-500'}`}>
                    {toastMessage}
                </div>
            )}
            <div className="p-5 rounded-xl shadow-md bg-white dark:bg-slate-800">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">Marquee Ribbon Settings</h3>
                <div className="space-y-4">
                    <label htmlFor="enabled" className="flex items-center justify-between cursor-pointer p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                        <span className="font-medium text-slate-700 dark:text-slate-300">Enable Marquee Ribbon</span>
                        <div className="relative">
                            <input type="checkbox" id="enabled" className="sr-only peer" checked={currentConfig.enabled} onChange={handleChange} />
                            <div className="block bg-slate-300 dark:bg-slate-600 w-12 h-7 rounded-full peer-checked:bg-purple-600"></div>
                            <div className="absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-full"></div>
                        </div>
                    </label>

                    <div>
                        <label htmlFor="text" className="label">Marquee Text (Emojis & Icons supported)</label>
                        <input id="text" type="text" value={currentConfig.text} onChange={handleChange} className="input-field" />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="background_color" className="label">Background Color</label>
                            <input id="background_color" type="color" value={currentConfig.background_color} onChange={handleChange} className="input-color-field" />
                        </div>
                         <div>
                            <label htmlFor="text_color" className="label">Text Color</label>
                            <input id="text_color" type="color" value={currentConfig.text_color} onChange={handleChange} className="input-color-field" />
                        </div>
                    </div>
                    
                     <div className="grid md:grid-cols-3 gap-4">
                         <div>
                             <label htmlFor="direction" className="label">Direction</label>
                             <select id="direction" value={currentConfig.direction} onChange={handleChange} className="input-field">
                                 <option value="left">Right to Left</option>
                                 <option value="right">Left to Right</option>
                             </select>
                         </div>
                         <div>
                             <label htmlFor="height" className="label">Height (px)</label>
                             <input id="height" type="number" value={currentConfig.height} onChange={handleChange} min="20" max="100" className="input-field" />
                         </div>
                         <div>
                             <label htmlFor="speed" className="label">Speed (seconds for one loop)</label>
                             <input id="speed" type="number" value={currentConfig.speed} onChange={handleChange} min="5" max="120" className="input-field" />
                         </div>
                    </div>
                </div>

                 <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <h4 className="label font-semibold">Live Preview</h4>
                    <div className="rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
                         <MarqueeRibbon config={currentConfig} />
                    </div>
                </div>

                <div className="flex justify-end mt-6">
                    <button onClick={handleSave} disabled={isSaving} className="px-6 py-2.5 font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50">
                        {isSaving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </div>
            <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; } 
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; } .dark .input-field { border-color: #475569; background-color: #1e293b; color: #f1f5f9; }
                .input-color-field { width: 100%; height: 42px; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; cursor: pointer; }
                .dark .input-color-field { border-color: #475569; background-color: #1e293b; }
            `}</style>
        </div>
    );
};

export default MarqueeManager;