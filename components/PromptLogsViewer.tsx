import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataProvider';
import { promptLogsDB } from '../mockDB';
import { PromptLog } from '../types';

const PromptLogsViewer: React.FC = () => {
    // FIX: Get users from useData context
    const { users } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTool, setSelectedTool] = useState('All');

    const tools = ['All', ...Array.from(new Set(promptLogsDB.map(log => log.tool)))];

    const filteredLogs = useMemo(() => {
        return promptLogsDB
            .filter(log => {
                const query = searchTerm.toLowerCase();
                // FIX: Changed userId to user_id
                const user = users.find(u => u.id === log.user_id);
                return (
                    query === '' ||
                    log.prompt.toLowerCase().includes(query) ||
                    log.response.toLowerCase().includes(query) ||
                    // FIX: Changed fullName to full_name
                    (user?.full_name ?? '').toLowerCase().includes(query)
                );
            })
            .filter(log => selectedTool === 'All' || log.tool === selectedTool)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [searchTerm, users, selectedTool]);

    return (
        <div className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <input 
                    type="text"
                    placeholder="Search prompts, responses, or users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="md:col-span-2 w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all"
                />
                 <select
                    value={selectedTool}
                    onChange={(e) => setSelectedTool(e.target.value)}
                    className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all"
                >
                    {tools.map(tool => <option key={tool} value={tool}>{tool}</option>)}
                </select>
            </div>

            <div className="space-y-4">
                {filteredLogs.map(log => {
                     // FIX: Changed userId to user_id
                     const user = users.find(u => u.id === log.user_id);
                     return (
                        <details key={log.id} className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm transition-shadow hover:shadow-md group">
                            <summary className="font-semibold cursor-pointer flex justify-between items-center text-sm list-none">
                                <div className="flex items-center gap-3">
                                    <img src={user?.profile_picture_url} alt={user?.full_name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="text-slate-800 dark:text-slate-100">{user?.full_name || 'Unknown User'}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{log.tool}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(log.timestamp).toLocaleString()}</p>
                                    <svg className="w-5 h-5 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </div>
                            </summary>
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 text-sm">
                                <div>
                                    <h4 className="font-bold text-slate-600 dark:text-slate-300">Prompt:</h4>
                                    <p className="italic text-slate-500 dark:text-slate-400 whitespace-pre-wrap">"{log.prompt}"</p>
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-600 dark:text-slate-300">Response (Truncated):</h4>
                                    <p className="text-slate-500 dark:text-slate-400 whitespace-pre-wrap">{log.response.substring(0, 200)}...</p>
                                </div>
                            </div>
                        </details>
                     );
                })}
            </div>
        </div>
    );
};

export default PromptLogsViewer;
