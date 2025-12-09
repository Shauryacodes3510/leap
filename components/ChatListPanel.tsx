
import React from 'react';
import { DirectMessage, User, CollaboratorProfile } from '../types';
import { useData } from '../contexts/DataProvider';

interface ChatListPanelProps {
    isOpen: boolean;
    onClose: () => void;
    chatHistories: { [otherUserId: string]: { messages: DirectMessage[], unreadCount: number, partner: User | CollaboratorProfile } };
    onSelectChat: (partner: User | CollaboratorProfile) => void;
}

const ChatListPanel: React.FC<ChatListPanelProps> = ({ isOpen, onClose, chatHistories, onSelectChat }) => {
    const { isUserOnline } = useData();
    const chatList = Object.values(chatHistories);

    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={onClose} 
            />
            <div 
                className={`fixed top-0 right-0 h-full w-full max-w-xs bg-slate-100 dark:bg-slate-900 z-50 shadow-lg transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-lg">Messages</h3>
                    <button onClick={onClose} className="text-2xl">&times;</button>
                </div>
                <div className="overflow-y-auto h-[calc(100%-60px)]">
                    {chatList.length > 0 ? (
                        chatList.map(({ partner, messages, unreadCount }) => {
                            const lastMessage = messages[messages.length - 1];
                            const partnerName = 'full_name' in partner ? partner.full_name : partner.name;
                            const partnerAvatar = 'profile_picture_url' in partner ? partner.profile_picture_url : ('avatarUrl' in partner ? partner.avatarUrl : '');
                            const isOnline = isUserOnline(partner.id);

                            return (
                                <div 
                                    key={partner.id} 
                                    onClick={() => onSelectChat(partner)} 
                                    className="flex items-center gap-3 p-3 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-700/50"
                                >
                                    <div className="relative">
                                        <img src={partnerAvatar} alt={partnerName} className="w-12 h-12 rounded-full" />
                                        {isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"></div>}
                                        {unreadCount > 0 && <span className="absolute top-0 right-0 h-5 w-5 text-xs font-bold text-white bg-red-500 rounded-full flex items-center justify-center">{unreadCount}</span>}
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex justify-between">
                                            <p className="font-semibold truncate">{partnerName}</p>
                                            <p className="text-xs text-slate-500 flex-shrink-0">{lastMessage ? new Date(lastMessage.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : ''}</p>
                                        </div>
                                        <p className={`text-sm truncate ${unreadCount > 0 ? 'font-bold text-slate-800 dark:text-slate-200' : 'text-slate-500'}`}>
                                            {lastMessage?.content}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="p-4 text-center text-slate-500">No active conversations.</p>
                    )}
                </div>
            </div>
        </>
    );
};

export default ChatListPanel;
