import React, { useState } from 'react';
import { PlatformUpdate } from '../types';
import PlatformUpdateModal from './PlatformUpdateModal';

interface PlatformUpdateManagerProps {
    updates: PlatformUpdate[];
    onSave: (update: PlatformUpdate) => void;
    onDelete: (id: string) => void;
}

const PlatformUpdateManager: React.FC<PlatformUpdateManagerProps> = ({ updates, onSave, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUpdate, setEditingUpdate] = useState<PlatformUpdate | null>(null);

    const handleOpenModal = (update: PlatformUpdate | null = null) => {
        setEditingUpdate(update);
        setIsModalOpen(true);
    };

    const handleSave = (update: PlatformUpdate) => {
        onSave(update);
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this update?')) {
            onDelete(id);
        }
    };
    
    return (
        <div className="animate-fade-in">
             {isModalOpen && (
                <PlatformUpdateModal 
                    update={editingUpdate}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
             <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-blue-green text-white">+ Add Update</button>
            </div>

             <div className="overflow-x-auto rounded-lg border bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Title</th>
                            <th className="th">Tag</th>
                            <th className="th">Timestamp</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {updates.map(update => (
                            <tr key={update.id}>
                                <td className="td font-semibold">{update.icon} {update.title}</td>
                                <td className="td">{update.tag}</td>
                                <td className="td">{update.timestamp}</td>
                                <td className="td space-x-2 text-xs">
                                    <button onClick={() => handleOpenModal(update)} className="font-semibold text-blue-600 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(update.id)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <style>{`.th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; } .td { padding: 12px 16px; font-size: 0.875rem; }`}</style>
            </div>
        </div>
    )
}

export default PlatformUpdateManager;