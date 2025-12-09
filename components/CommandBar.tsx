
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { View } from '../types';
import { useData } from '../contexts/DataProvider';

interface CommandBarProps {
    onClose: () => void;
    onNavigate: (view: View, profileId?: string) => void;
}

const CommandBar: React.FC<CommandBarProps> = ({ onClose, onNavigate }) => {
    const { currentUser } = useAuth();
    // FIX: Changed from useAuth to useData to get the list of all users.
    const { users } = useData();
    const [search, setSearch] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    const tools = useMemo(() => [
        { name: 'Project Blueprint', view: 'project' as View, icon: '🛠️', id: undefined },
        { name: 'Pitch Generator', view: 'pitch' as View, icon: '💻', id: undefined },
        { name: 'Community Hub', view: 'hub' as View, icon: '🏢', id: undefined },
        { name: 'Growth Dashboard', view: 'growth' as View, icon: '📈', id: undefined },
        { name: 'My Profile', view: 'profile' as View, icon: '👤', id: currentUser?.id },
    ], [currentUser]);

    const searchResults = useMemo(() => {
        const q = search.toLowerCase();
        if (!q) return [];

        const toolResults = tools
            .filter(t => t.name.toLowerCase().includes(q))
            .map(t => ({ type: 'Tool', ...t }));
        
        const userResults = users
            .filter(u => u.full_name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
            .map(u => ({ type: 'User', name: u.full_name, view: 'profile' as View, id: u.id, icon: '👤' }));

        const startupResults = users
            .filter(u => u.startup && u.startup.name.toLowerCase().includes(q))
            .map(u => ({ type: 'Startup', name: u.startup!.name, view: 'profile' as View, id: u.id, icon: '🚀' }));
        
        return [...toolResults, ...userResults, ...startupResults];

    }, [search, users, tools]);

    useEffect(() => {
        setSelectedIndex(0);
    }, [searchResults]);
    
    const handleSelect = (item: { view: View, id?: string }) => {
        onNavigate(item.view, item.id);
        onClose();
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % (searchResults.length || 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + (searchResults.length || 1)) % (searchResults.length || 1));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const selected = searchResults[selectedIndex];
                if (selected) {
                    handleSelect(selected);
                }
            } else if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [searchResults, selectedIndex, onClose, handleSelect]);

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-start pt-24" onClick={onClose}>
            <div className="w-full max-w-xl bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-700 overflow-hidden" onClick={e => e.stopPropagation()}>
                <input 
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search for tools, users, startups..."
                    autoFocus
                    className="w-full p-4 bg-transparent text-lg focus:outline-none border-b border-slate-200 dark:border-slate-700"
                />
                <ul className="max-h-96 overflow-y-auto">
                    {searchResults.map((item, index) => (
                        <li key={`${item.type}-${item.name}-${item.id || index}`} 
                            onClick={() => handleSelect(item)}
                            className={`p-3 flex items-center gap-3 cursor-pointer ${selectedIndex === index ? 'bg-purple-100 dark:bg-purple-900/50' : 'hover:bg-slate-200/50 dark:hover:bg-slate-800/50'}`}
                        >
                            <span className="text-xl">{item.icon}</span>
                            <div>
                                <p className="font-semibold">{item.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{item.type}</p>
                            </div>
                        </li>
                    ))}
                    {search && searchResults.length === 0 && (
                        <li className="p-4 text-center text-slate-500">No results found.</li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default CommandBar;
