
import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataProvider';
import { AIConversation, AIConversationMessage, User } from '../types';

const ConversationItem: React.FC<{ conversation: AIConversation; user?: User; isSelected: boolean; onClick: () => void }> = ({ conversation, user, isSelected, onClick }) => (
    <button onClick={onClick} className={`w-full text-left p-3 rounded-lg transition-colors ${isSelected ? 'bg-purple-900/50' : 'hover:bg-slate-800'}`}>
        <div className="flex items-center gap-3">
            <img src={user?.profile_picture_url || 'https://api.dicebear.com/8.x/initials/svg?seed=U'} alt={user?.full_name} className="w-9 h-9 rounded-full" />
            <div className="flex-grow overflow-hidden">
                <p className="font-semibold text-sm truncate text-slate-100">{user?.full_name || 'Unknown User'}</p>
                <p className="text-xs text-slate-400">{new Date(conversation.created_at).toLocaleString()}</p>
            </div>
        </div>
    </button>
);

const AICopilotMonitor: React.FC = () => {
    const { aiConversations, aiConversationMessages, users } = useData();
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredConversations = useMemo(() => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        if (!lowerSearchTerm) return aiConversations;
        
        const userMap = new Map(users.map(u => [u.id, u]));
        
        return aiConversations.filter(convo => {
            const user = userMap.get(convo.user_id) as User | undefined;
            // FIX: Changed user.fullName to user.full_name and added optional chaining for safety.
            if (user && (user.full_name?.toLowerCase().includes(lowerSearchTerm) || user.email?.toLowerCase().includes(lowerSearchTerm))) {
                return true;
            }
            // Future: Could also search message content here, but that's more expensive.
            return false;
        });
    }, [aiConversations, users, searchTerm]);

    const selectedConversation = useMemo(() => {
        return aiConversations.find(c => c.id === selectedConversationId);
    }, [selectedConversationId, aiConversations]);

    const selectedMessages = useMemo(() => {
        if (!selectedConversationId) return [];
        return aiConversationMessages
            .filter(m => m.conversation_id === selectedConversationId)
            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }, [selectedConversationId, aiConversationMessages]);
    
    const selectedUser = useMemo(() => {
        if (!selectedConversation) return undefined;
        return users.find(u => u.id === selectedConversation.user_id);
    }, [selectedConversation, users]);

    return (
        <div className="flex h-[calc(100vh-10rem)] gap-6 animate-fade-in">
            {/* Master Pane */}
            <div className="w-1/3 flex flex-col glass-card p-4">
                <input 
                    type="text"
                    placeholder="Search by user name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 mb-4 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 transition-all text-slate-300 text-sm"
                />
                <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                    {filteredConversations.map(convo => (
                        <ConversationItem 
                            key={convo.id}
                            conversation={convo}
                            user={users.find(u => u.id === convo.user_id)}
                            isSelected={selectedConversationId === convo.id}
                            onClick={() => setSelectedConversationId(convo.id)}
                        />
                    ))}
                </div>
            </div>

            {/* Detail Pane */}
            <div className="w-2/3 flex flex-col glass-card p-4">
                {selectedConversation ? (
                    <>
                        <div className="flex-shrink-0 border-b border-slate-700 pb-3 mb-3">
                             <h3 className="font-bold text-lg text-slate-100">Conversation with {selectedUser?.full_name || 'Unknown'}</h3>
                             <p className="text-xs text-slate-400">{new Date(selectedConversation.created_at).toLocaleString()}</p>
                             <details className="mt-2 text-xs">
                                <summary className="cursor-pointer text-slate-500">View System Instruction</summary>
                                <pre className="mt-1 p-2 bg-slate-900/50 rounded-md whitespace-pre-wrap text-slate-400">{selectedConversation.system_instruction}</pre>
                             </details>
                        </div>
                        <div className="flex-grow overflow-y-auto space-y-4 pr-2">
                           {selectedMessages.map(msg => (
                               <div key={msg.id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                   {msg.role === 'model' && <div className="w-6 h-6 rounded-full bg-purple-500 flex-shrink-0 mt-1" title="AI"></div>}
                                   <div className={`relative max-w-md px-4 py-2 rounded-xl group text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
                                       <p className="whitespace-pre-wrap">{msg.content}</p>
                                       {msg.function_calls && <pre className="mt-2 p-1 text-xs bg-black/30 rounded">Function Call: {JSON.stringify(msg.function_calls, null, 2)}</pre>}
                                   </div>
                                    {msg.role === 'user' && <img src={selectedUser?.profile_picture_url} alt={selectedUser?.full_name} className="w-6 h-6 rounded-full flex-shrink-0 mt-1" />}
                               </div>
                           ))}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <p>Select a conversation to view its details.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AICopilotMonitor;
