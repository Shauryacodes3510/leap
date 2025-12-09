import React, { useState, useMemo } from 'react';
import { Masterclass, MasterclassApplicant, User } from '../types';
import { SparklesIcon } from './Icons';

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

interface ApplicantManagerModalProps {
    masterclass: Masterclass;
    onClose: () => void;
    onSave: (masterclassId: string, updatedApplicants: Omit<MasterclassApplicant, 'profile'>[]) => void;
}

export const ApplicantManagerModal: React.FC<ApplicantManagerModalProps> = ({ masterclass, onClose, onSave }) => {
    const [applicants, setApplicants] = useState<MasterclassApplicant[]>(masterclass.applicants || []);
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showMotivationFor, setShowMotivationFor] = useState<string | null>(null);
    const [isAiSorted, setIsAiSorted] = useState(false);

    const filteredAndSortedApplicants = useMemo(() => {
        let sorted = [...applicants];
        
        if (isAiSorted) {
            // Mock AI Sort: longer motivation is better
            sorted.sort((a, b) => b.motivation.length - a.motivation.length);
        } else {
            // Default sort: newest first
            sorted.sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime());
        }

        return sorted
            .filter((app): app is MasterclassApplicant & { profile: User } => !!app.profile)
            .filter(app => 
                (app.profile.full_name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                (app.profile.email ?? '').toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [applicants, searchTerm, isAiSorted]);

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedUserIds(filteredAndSortedApplicants.map(app => app.user_id));
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleSelectOne = (userId: string) => {
        setSelectedUserIds(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
    };

    const handleStatusChange = (userId: string, newStatus: MasterclassApplicant['status']) => {
        setApplicants(prev => prev.map(app => app.user_id === userId ? { ...app, status: newStatus } : app));
    };

    const handleBulkAction = (newStatus: MasterclassApplicant['status']) => {
        setApplicants(prev => prev.map(app => selectedUserIds.includes(app.user_id) ? { ...app, status: newStatus } : app));
        setSelectedUserIds([]);
    };
    
    const handleAiSort = () => {
        setIsAiSorted(prev => !prev);
    };

    const handleFinalSave = () => {
        const applicantsToSave = applicants.map(({ profile, ...rest }) => rest);
        onSave(masterclass.id, applicantsToSave);
        onClose();
    };
    
    const statuses: MasterclassApplicant['status'][] = ['Pending', 'Approved', 'Rejected'];

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-4xl h-[90vh] flex flex-col bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl animate-zoom-in" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center rounded-t-2xl border-b border-slate-700">
                    <h3 className="text-xl font-bold">Manage Applicants: {masterclass.title}</h3>
                    <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
                </div>
                
                <div className="p-4 flex flex-col md:flex-row gap-4 items-center border-b border-slate-700">
                    <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search by name or email..." className="input-field flex-grow" />
                    <div className="flex gap-2 flex-wrap">
                        <button onClick={handleAiSort} className={`btn-bulk-action transition-colors ${isAiSorted ? 'bg-purple-600 text-white' : 'bg-purple-200 text-purple-800'}`}>
                            <SparklesIcon className="w-4 h-4 mr-1"/>{isAiSorted ? 'Clear AI Sort' : 'Sort with AI'}
                        </button>
                        <button onClick={() => handleBulkAction('Approved')} disabled={selectedUserIds.length === 0} className="btn-bulk-action bg-green-200 text-green-800 disabled:opacity-50">Approve Selected</button>
                        <button onClick={() => handleBulkAction('Rejected')} disabled={selectedUserIds.length === 0} className="btn-bulk-action bg-red-200 text-red-800 disabled:opacity-50">Reject Selected</button>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-700">
                        <thead className="bg-slate-700/50 sticky top-0">
                            <tr>
                                <th className="th w-12"><input type="checkbox" onChange={handleSelectAll} checked={selectedUserIds.length === filteredAndSortedApplicants.length && filteredAndSortedApplicants.length > 0} /></th>
                                <th className="th">Applicant</th>
                                <th className="th">Applied On</th>
                                <th className="th">Motivation</th>
                                <th className="th">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {filteredAndSortedApplicants.map((app, index) => (
                                <tr key={app.user_id} className={selectedUserIds.includes(app.user_id) ? 'bg-purple-900/20' : ''}>
                                    <td className="td"><input type="checkbox" checked={selectedUserIds.includes(app.user_id)} onChange={() => handleSelectOne(app.user_id)} /></td>
                                    <td className="td">
                                        <div className="font-semibold text-slate-100 flex items-center">
                                            {isAiSorted && <span className="text-xs font-bold text-purple-400 mr-2">(AI Rank #{index+1})</span>}
                                            {app.profile.full_name}
                                        </div>
                                        <div className="text-xs text-slate-400">{app.profile.institution}</div>
                                    </td>
                                    <td className="td text-xs">{new Date(app.applied_at).toLocaleDateString('en-IN')}</td>
                                    <td className="td">
                                        <button onMouseEnter={() => setShowMotivationFor(app.user_id)} onMouseLeave={() => setShowMotivationFor(null)} className="relative text-xs font-semibold text-blue-400 hover:underline">
                                            Hover to View
                                            {showMotivationFor === app.user_id && (
                                                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 p-2 bg-slate-950 text-white text-xs rounded-md shadow-lg z-10 text-left whitespace-normal border border-slate-700">
                                                    {app.motivation}
                                                </div>
                                            )}
                                        </button>
                                    </td>
                                    <td className="td">
                                        <select value={app.status} onChange={e => handleStatusChange(app.user_id, e.target.value as MasterclassApplicant['status'])} className="select-field">
                                            {statuses.map(s => <option key={s}>{s}</option>)}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <div className="p-4 bg-slate-700/50 rounded-b-2xl flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-600 text-slate-100">Cancel</button>
                    <button onClick={handleFinalSave} className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-purple-600">Save Changes</button>
                </div>
            </div>
            <style>{`
                .th { padding: 12px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #94a3b8;} 
                .td { padding: 10px 12px; font-size: 0.875rem; vertical-align: middle;}
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.375rem; background-color: #1e293b; border: 1px solid #334155; color: #cbd5e0;}
                .select-field { font-size: 0.875rem; padding: 4px 8px; border-radius: 6px; background-color: #334155; border: 1px solid #475569;}
                .btn-bulk-action { padding: 4px 10px; font-size: 0.75rem; font-weight: 600; border-radius: 99px; display: flex; align-items: center;}
            `}</style>
        </div>
    );
};