import React, { useState, useMemo } from 'react';
import { User } from '../types';

interface NotificationManagerProps {
    onSend: (targetUserId: string | 'all', text: string) => Promise<void>;
    users: User[];
}

const NotificationManager: React.FC<NotificationManagerProps> = ({ onSend, users }) => {
    const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
    const [searchText, setSearchText] = useState('');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [message, setMessage] = useState('');
    const [toast, setToast] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const filteredUsers = useMemo(() => {
        if (!searchText) return [];
        return users.filter(user => 
            !user.is_admin && (
            (user.full_name ?? '').toLowerCase().includes(searchText.toLowerCase()) ||
            (user.email ?? '').toLowerCase().includes(searchText.toLowerCase())
        )).slice(0, 5); // Limit results
    }, [searchText, users]);

    const handleSelectUser = (user: User) => {
        setSelectedUser(user);
        setSearchText(user.full_name);
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;
        if (targetType === 'specific' && !selectedUser) {
            alert('Please select a user.');
            return;
        }

        setIsLoading(true);
        const target = targetType === 'all' ? 'all' : selectedUser!.id;
        
        try {
            await onSend(target, message);
            setToast('Notification sent successfully!');
            // Reset form
            setMessage('');
            setSelectedUser(null);
            setSearchText('');
        } catch (error) {
            console.error(error);
            setToast('Failed to send notification. See console for details.');
        } finally {
            setIsLoading(false);
            setTimeout(() => setToast(''), 3000);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            {toast && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-green-500 text-white font-semibold shadow-lg z-50">
                    {toast}
                </div>
            )}
            <div className="p-6 rounded-xl shadow-md bg-white dark:bg-slate-800">
                <h3 className="text-lg font-semibold mb-4">Send a Push Notification</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Target Selection */}
                    <div>
                        <label className="label">Target Audience</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2">
                                <input type="radio" name="targetType" value="all" checked={targetType === 'all'} onChange={() => setTargetType('all')} />
                                All Users
                            </label>
                             <label className="flex items-center gap-2">
                                <input type="radio" name="targetType" value="specific" checked={targetType === 'specific'} onChange={() => setTargetType('specific')} />
                                Specific User
                            </label>
                        </div>
                    </div>
                    
                    {/* Specific User Search */}
                    {targetType === 'specific' && (
                        <div className="relative">
                            <label htmlFor="user-search" className="label">Search for a User</label>
                            <input
                                id="user-search"
                                type="text"
                                value={searchText}
                                onChange={e => { setSearchText(e.target.value); setSelectedUser(null); }}
                                placeholder="Start typing name or email..."
                                className="input-field"
                            />
                            {filteredUsers.length > 0 && !selectedUser && (
                                <div className="absolute top-full left-0 w-full bg-white dark:bg-slate-700 border rounded-md mt-1 z-10">
                                    {filteredUsers.map(user => (
                                        <button key={user.id} type="button" onClick={() => handleSelectUser(user)} className="w-full text-left p-2 hover:bg-slate-100 dark:hover:bg-slate-600">
                                            {user.full_name} ({user.email})
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* Message */}
                    <div>
                        <label htmlFor="message" className="label">Notification Message</label>
                        <textarea
                            id="message"
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            rows={4}
                            className="input-field"
                            required
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button type="submit" disabled={isLoading} className="px-6 py-2 font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:bg-slate-400 disabled:cursor-wait">
                            {isLoading ? 'Sending...' : 'Send Notification'}
                        </button>
                    </div>
                </form>
            </div>
            
            <style>{`
                .label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem; }
                .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; background-color: #f8fafc; }
                .dark .input-field { border-color: #475569; background-color: #1e293b; }
            `}</style>
        </div>
    );
};

export default NotificationManager;
