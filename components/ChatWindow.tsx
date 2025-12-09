import React, { useState, useEffect, useRef } from 'react';
import { CollaboratorProfile, DirectMessage, User } from '../types';
import { useAuth } from '../contexts/AuthContext';

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

interface ChatWindowProps {
    collaborator: CollaboratorProfile | User;
    onClose: () => void;
    messages: DirectMessage[];
    onSendMessage: (receiverId: string, text: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ collaborator, onClose, messages, onSendMessage }) => {
    const { currentUser } = useAuth();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(collaborator.id, input);
            setInput('');
        }
    };

    const collaboratorName = 'full_name' in collaborator ? collaborator.full_name : collaborator.name;
    const collaboratorAvatar = 'profile_picture_url' in collaborator ? collaborator.profile_picture_url : ('avatarUrl' in collaborator ? collaborator.avatarUrl : '');


    return (
        <div className="fixed bottom-4 right-4 md:right-24 w-full max-w-sm h-[60vh] max-h-[500px] flex flex-col bg-slate-100 dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden animate-zoom-in border border-slate-300 dark:border-slate-700 z-50">
            <header className="flex items-center p-3 gap-3 bg-slate-200/50 dark:bg-slate-800/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
                <img src={collaboratorAvatar} alt={collaboratorName} className="w-10 h-10 rounded-full" />
                <div className="flex-grow">
                    <h3 className="font-bold">{collaboratorName}</h3>
                    <p className="text-xs text-green-500">Online</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700"><CloseIcon /></button>
            </header>
            <main className="flex-grow p-4 overflow-y-auto space-y-4 min-h-0">
                {messages.map((msg) => {
                    const isUserMessage = msg.sender_id === currentUser?.id;
                    return (
                        <div key={msg.id} className={`flex items-end gap-2 ${isUserMessage ? 'justify-end' : 'justify-start'}`}>
                            {!isUserMessage && <img src={collaboratorAvatar} className="w-6 h-6 rounded-full" />}
                            <div className={`max-w-xs px-3 py-2 rounded-2xl ${isUserMessage ? 'bg-purple-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-700 rounded-bl-none'}`}>
                                <p className="text-sm">{msg.content}</p>
                                <p className={`text-xs mt-1 opacity-70 ${isUserMessage ? 'text-right' : 'text-left'}`}>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </main>
            <footer className="p-3 border-t border-slate-200 dark:border-slate-700">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                    />
                    <button type="submit" className="w-10 h-10 flex-shrink-0 rounded-full bg-purple-600 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:bg-slate-400">
                        <SendIcon />
                    </button>
                </form>
            </footer>
        </div>
    );
};

export default ChatWindow;