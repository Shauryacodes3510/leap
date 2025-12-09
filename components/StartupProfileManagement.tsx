import React, { useState, useMemo } from 'react';
import { User, StartupProfile, View } from '../types';
import { useData } from '../contexts/DataProvider';

interface StartupProfileManagementProps {
    onNavigate: (view: View, contextId?: string) => void;
    onOpenAICopilotWithContext: (context: string) => void;
}

const StartupDetailModal: React.FC<{ startup: StartupProfile & { author: User }, onClose: () => void }> = ({ startup, onClose }) => {
    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center border-b dark:border-slate-700">
                    <h3 className="text-xl font-bold">{startup.name}</h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">&times;</button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <p><strong>Author:</strong> {startup.author.full_name}</p>
                    <p><strong>One-liner:</strong> {startup.one_liner}</p>
                    <p><strong>Domain:</strong> {startup.domain}</p>
                    <p><strong>Product Type:</strong> {startup.product_type}</p>
                    <p><strong>Stage:</strong> {startup.stage}</p>
                    <p><strong>Target Audience:</strong> {startup.target_audience}</p>
                    {startup.metrics && (
                        <div className="pt-4 border-t dark:border-slate-700">
                            <h4 className="font-semibold mb-2">Metrics</h4>
                            <ul className="list-disc list-inside">
                                {Object.entries(startup.metrics).map(([key, value]) => (
                                    <li key={key}><strong>{key}:</strong> {value}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StartupProfileManagement: React.FC<StartupProfileManagementProps> = ({ onNavigate, onOpenAICopilotWithContext }) => {
    const { users } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStartup, setSelectedStartup] = useState<(StartupProfile & { author: User }) | null>(null);

    const startups = useMemo(() => {
        return users
            .filter(u => u.startup && u.startup.name)
            .map(u => ({ ...u.startup!, author: u }))
            .filter(s =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.author.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.domain.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [users, searchTerm]);

    const handleAnalyzeClick = () => {
        const analysisData = startups.map(s => ({
            startupName: s.name,
            authorName: s.author.full_name,
            domain: s.domain,
            stage: s.stage,
            oneLiner: s.one_liner,
            metrics: s.metrics
        }));
        onOpenAICopilotWithContext(JSON.stringify(analysisData, null, 2));
    };

    return (
        <div className="animate-fade-in">
            {selectedStartup && <StartupDetailModal startup={selectedStartup} onClose={() => setSelectedStartup(null)} />}

            <div className="flex justify-between items-center mb-6 gap-4">
                <input
                    type="text"
                    placeholder="Search by startup, author, or domain..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-grow p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <button 
                    onClick={handleAnalyzeClick} 
                    className="flex-shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900"
                >
                    ✨ Analyze with AI
                </button>
            </div>
            
            <div className="overflow-x-auto rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Startup Name</th>
                            <th className="th">Author</th>
                            <th className="th">Domain</th>
                            <th className="th">Stage</th>
                            <th className="th">MAU / MRR (₹)</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-slate-700">
                        {startups.map(s => (
                            <tr key={s.id || s.user_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="td font-bold">{s.name}</td>
                                <td className="td">
                                    <button onClick={() => onNavigate('profile', s.author.id)} className="text-purple-600 dark:text-purple-400 hover:underline">{s.author.full_name}</button>
                                </td>
                                <td className="td">{s.domain}</td>
                                <td className="td">{s.stage}</td>
                                <td className="td">
                                    {s.metrics ? `${s.metrics.monthlyActiveUsers} / ${s.metrics.monthlyRevenue.toLocaleString('en-IN')}` : 'N/A'}
                                </td>
                                <td className="td">
                                    <button onClick={() => setSelectedStartup(s)} className="text-blue-600 hover:underline font-semibold text-xs">View Details</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 <style>{`
                    .th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #64748b; } .dark .th { color: #94a3b8; } 
                    .td { padding: 12px 16px; font-size: 0.875rem; vertical-align: middle; }
                `}</style>
            </div>
        </div>
    );
};

export default StartupProfileManagement;