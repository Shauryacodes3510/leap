import React, { useState, useMemo, useEffect } from 'react';
import { Masterclass, MasterclassApplicant } from '../types';
import MasterclassModal from './MasterclassModal';
import { ApplicantManagerModal } from './ApplicantManagerModal';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
}
const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', isDestructive = false }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl border border-slate-700" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-100">{title}</h3>
                    <p className="mt-2 text-slate-300">{message}</p>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-b-2xl flex justify-end gap-3">
                    <button onClick={onClose} className="btn-secondary">{cancelText}</button>
                    <button onClick={onConfirm} className={isDestructive ? 'btn-danger' : 'btn-primary'}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
};

const Toast: React.FC<{ message: string; type: 'success' | 'error' | null; onClose: () => void }> = ({ message, type, onClose }) => {
    if (!type) return null;
    const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';

    useEffect(() => {
        if (type) {
            const timer = setTimeout(onClose, 3000);
            return () => clearTimeout(timer);
        }
    }, [type, onClose]);

    return (
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-white font-semibold shadow-lg z-50 ${bgColor}`}>
            {message}
        </div>
    );
};


interface MasterclassManagerProps {
    masterclasses: Masterclass[];
    onSave: (masterclass: Masterclass) => Promise<void>;
    onDelete: (id: string) => void;
    onUpdateApplicants: (masterclassId: string, updatedApplicants: Omit<MasterclassApplicant, 'profile'>[]) => void;
    onOpenLiveControls: (masterclass: Masterclass) => void;
}

const MasterclassManager: React.FC<MasterclassManagerProps> = ({ masterclasses, onSave, onDelete, onUpdateApplicants, onOpenLiveControls }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isApplicantModalOpen, setIsApplicantModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [editingMasterclass, setEditingMasterclass] = useState<Masterclass | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | null }>({ message: '', type: null });

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: null }), 4000);
    };

    const handleOpenModal = (masterclass: Masterclass | null = null) => {
        setEditingMasterclass(masterclass);
        setIsModalOpen(true);
    };

    const handleOpenApplicantModal = (masterclass: Masterclass) => {
        setEditingMasterclass(masterclass);
        setIsApplicantModalOpen(true);
    };

    const handleConfirmDelete = (id: string) => {
        setDeletingId(id);
        setIsConfirmOpen(true);
    };

    const handleDelete = async () => {
        if (deletingId) {
            try {
                await onDelete(deletingId);
                showToast('Masterclass deleted successfully!', 'success');
            } catch (error: any) {
                showToast(`Error: ${error.message}`, 'error');
            } finally {
                setIsConfirmOpen(false);
                setDeletingId(null);
            }
        }
    };
    
    const sortedMasterclasses = useMemo(() => {
        return [...masterclasses].sort((a, b) => new Date(b.date_time).getTime() - new Date(a.date_time).getTime());
    }, [masterclasses]);

    return (
        <div className="animate-fade-in glass-card p-6">
            <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: null })} />
            {isModalOpen && (
                <MasterclassModal 
                    masterclass={editingMasterclass}
                    onClose={() => setIsModalOpen(false)}
                    onSave={async (mc) => {
                        try {
                           await onSave(mc);
                           showToast('Masterclass saved successfully!', 'success');
                           setIsModalOpen(false);
                        } catch (e) {
                           showToast('Failed to save masterclass.', 'error');
                           // Re-throwing the error might be necessary if the modal has its own error handling
                           throw e; 
                        }
                    }}
                />
            )}
            {isApplicantModalOpen && editingMasterclass && (
                <ApplicantManagerModal 
                    masterclass={editingMasterclass}
                    onClose={() => setIsApplicantModalOpen(false)}
                    onSave={onUpdateApplicants}
                />
            )}
             <ConfirmationModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleDelete}
                title="Confirm Deletion"
                message="Are you sure you want to permanently delete this masterclass? This action cannot be undone."
                confirmText="Delete"
                isDestructive
            />

            <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 shadow-md">
                    + Add New Masterclass
                </button>
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 shadow-lg">
                 <table className="min-w-full divide-y divide-slate-800">
                    <thead className="bg-slate-800">
                        <tr>
                            <th className="th">Title</th>
                            <th className="th">Speaker</th>
                            <th className="th">Date & Time</th>
                            <th className="th">Applicants</th>
                            <th className="th">Status</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {sortedMasterclasses.map(mc => (
                            <tr key={mc.id} className="hover:bg-slate-800/50">
                                <td className="td font-semibold text-slate-100">{mc.title}</td>
                                <td className="td">{mc.speaker_name}</td>
                                <td className="td">{new Date(mc.date_time).toLocaleString('en-IN')}</td>
                                <td className="td">
                                    <button onClick={() => handleOpenApplicantModal(mc)} className="text-blue-400 hover:underline">
                                        {mc.applicants?.length || 0}
                                    </button>
                                </td>
                                <td className="td">{mc.status}</td>
                                <td className="td space-x-2 text-xs">
                                     {mc.session_type === 'LIVE' && <button onClick={() => onOpenLiveControls(mc)} className="font-semibold text-green-400 hover:underline">Live Controls</button>}
                                    <button onClick={() => handleOpenModal(mc)} className="font-semibold text-blue-400 hover:underline">Edit</button>
                                    <button onClick={() => handleConfirmDelete(mc.id)} className="font-semibold text-red-400 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <style>{`
                    .th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #94a3b8; } 
                    .td { padding: 12px 16px; font-size: 0.875rem; color: #cbd5e0;}
                    .btn-primary { padding: 8px 16px; background-color: #8b5cf6; color: white; border-radius: 8px; font-weight: 600; }
                    .btn-secondary { padding: 8px 16px; background-color: #e5e7eb; color: #1f2937; border-radius: 8px; font-weight: 600; }
                    .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
                    .btn-danger { padding: 8px 16px; background-color: #dc2626; color: white; border-radius: 8px; font-weight: 600; }
                `}</style>
            </div>
        </div>
    );
};

export default MasterclassManager;