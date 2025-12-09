import React, { useState, useEffect } from 'react';
import { AdvertisementConfig, Advertisement } from '../types';
import AdvertisementModal from './AdvertisementModal';

const defaultAdConfig: AdvertisementConfig = {
  enabled: false,
  interval: 8,
  ads: [],
};

interface AdvertisementManagerProps {
    config: AdvertisementConfig | null;
    onSave: (config: AdvertisementConfig) => void;
}

const AdvertisementManager: React.FC<AdvertisementManagerProps> = ({ config, onSave }) => {
    const [currentConfig, setCurrentConfig] = useState<AdvertisementConfig>(config || defaultAdConfig);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAd, setEditingAd] = useState<Advertisement | null>(null);

    useEffect(() => {
        if (config) {
            setCurrentConfig(config);
        } else {
            setCurrentConfig(defaultAdConfig);
        }
    }, [config]);

    const handleSave = () => {
        onSave(currentConfig);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value, type } = e.target;
        
        const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked :
                           id === 'enabled' ? (value === 'true') :
                           type === 'number' ? Number(value) :
                           value;

        setCurrentConfig(prev => ({
            ...prev,
            [id]: finalValue,
        }));
    };

    const handleAddNew = () => {
        setEditingAd(null);
        setIsModalOpen(true);
    };

    const handleEdit = (ad: Advertisement) => {
        setEditingAd(ad);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this ad banner?')) {
            setCurrentConfig(prev => ({
                ...prev,
                ads: prev.ads.filter(ad => ad.id !== id)
            }));
        }
    };

    const handleSaveAd = (adToSave: Advertisement) => {
        setCurrentConfig(prev => {
            const existing = prev.ads.some(ad => ad.id === adToSave.id);
            if (existing) {
                return { ...prev, ads: prev.ads.map(ad => ad.id === adToSave.id ? adToSave : ad) };
            } else {
                return { ...prev, ads: [...prev.ads, adToSave] };
            }
        });
        setIsModalOpen(false);
    };

    return (
        <div className="animate-fade-in space-y-6 glass-card p-6">
            {isModalOpen && (
                <AdvertisementModal
                    ad={editingAd}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveAd}
                />
            )}
            <div>
                <h3 className="text-lg font-semibold mb-4 text-slate-100">Dashboard Advertisement Banner</h3>
                <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="enabled" className="label">Ad Banner Feature</label>
                            <select id="enabled" value={String(currentConfig.enabled)} onChange={handleChange} className="input-field">
                                <option value="true">On</option>
                                <option value="false">Off</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="interval" className="label">Slide Interval (seconds)</label>
                            <input id="interval" type="number" value={currentConfig.interval} onChange={handleChange} min="1" className="input-field" />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                             <h4 className="label font-semibold">Ad Banners ({currentConfig.ads.length})</h4>
                             <button onClick={handleAddNew} className="text-sm font-semibold text-purple-400 hover:underline">+ Add New Banner</button>
                        </div>
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                            {currentConfig.ads.map(ad => (
                                <div key={ad.id} className="flex items-center gap-4 p-2 bg-slate-800/50 rounded-lg">
                                    <img src={ad.image_url || 'https://images.placeholders.dev/?width=120&height=30&text=No-Image'} alt="Ad preview" className="w-32 h-auto rounded object-contain bg-slate-700" />
                                    <p className="text-sm truncate flex-grow">
                                        {ad.link ? (
                                            <a href={ad.link} target="_blank" rel="noopener noreferrer" className="hover:underline">{ad.link}</a>
                                        ) : (
                                            <span className="text-slate-500">No link</span>
                                        )}
                                    </p>
                                    <div className="space-x-2 text-xs">
                                        <button onClick={() => handleEdit(ad)} className="font-semibold text-blue-400 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(ad.id)} className="font-semibold text-red-400 hover:underline">Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end mt-6 pt-4 border-t border-slate-700">
                    <button onClick={handleSave} className="px-6 py-2.5 font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700">Save All Settings</button>
                </div>
            </div>
            <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; color: #cbd5e0; } .input-field { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; background-color: #1e293b; border: 1px solid #334155; color: #cbd5e0; }`}</style>
        </div>
    );
};

export default AdvertisementManager;
