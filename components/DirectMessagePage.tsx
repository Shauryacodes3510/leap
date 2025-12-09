
import React, { useState, useMemo, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { View, User, CollaboratorProfile, DirectMessage } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';
import { BackIcon, SendIcon, TrashIcon, SearchIcon, MessageIcon, ReplyIcon, CloseIcon, SingleCheckIcon, DoubleCheckIcon } from './Icons';
import ChatListPanel from './ChatListPanel'; // Reusing component if needed, but DirectMessagePage has internal ChatList

const getConversationId = (userId1: string, userId2: string) => {
    return [userId1, userId2].sort().join(':');
};

const QuotedMessage: React.FC<{ message: DirectMessage; author?: User | CollaboratorProfile }> = ({ message, author }) => (
    <div className="pl-2 border-l-2 border-purple-300/50 mb-1">
        <p className="text-xs font-semibold text-purple-300">{author ? ('full_name' in author ? author.full_name : author.name) : 'Original Message'}</p>
        <p className="text-xs text-slate-300/80 truncate">{message.content}</p>
    </div>
);

const ChatMessageBubble: React.FC<{ 
    message: DirectMessage; 
    author: User | CollaboratorProfile; 
    isOwnPost: boolean; 
    onDelete: (messageId: string) => void; 
    onReply: (message: DirectMessage) => void;
    quotedMessage?: DirectMessage;
    quotedAuthor?: User | CollaboratorProfile;
}> = ({ message, author, isOwnPost, onDelete, onReply, quotedMessage, quotedAuthor }) => {
    const { currentUser } = useAuth();
    const bubbleStyles = isOwnPost ? 'bg-purple-600 text-white rounded-br-none' : 'bg-slate-700 rounded-bl-none';
    const authorAvatar = 'profile_picture_url' in author ? author.profile_picture_url : ('avatarUrl' in author ? author.avatarUrl : '');

    return (
        <div className={`group/message flex items-start gap-2 ${isOwnPost ? 'justify-end' : 'justify-start'}`}>
            {!isOwnPost && <img src={authorAvatar} className="w-8 h-8 rounded-full" />}
            <div className="max-w-md relative">
                <div className={`absolute top-1/2 -translate-y-1/2 z-10 flex gap-1 p-1 rounded-full bg-slate-800 shadow-md opacity-0 group-hover/message:opacity-100 transition-opacity ${isOwnPost ? 'left-0 -translate-x-full -ml-2' : 'right-0 translate-x-full mr-2'}`}>
                    <button onClick={() => onReply(message)} className="p-1 hover:bg-slate-700 rounded-full"><ReplyIcon className="w-4 h-4" /></button>
                    {isOwnPost && <button onClick={() => onDelete(message.id)} className="p-1 hover:bg-slate-700 rounded-full"><TrashIcon className="w-4 h-4" /></button>}
                </div>
                <div className={`px-4 py-2 rounded-2xl ${bubbleStyles}`}>
                    {quotedMessage && <QuotedMessage message={quotedMessage} author={quotedAuthor} />}
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                    <div className={`flex items-center gap-1.5 text-xs mt-1 opacity-70 ${isOwnPost ? 'justify-end' : 'justify-start'}`}>
                        <span>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isOwnPost && (
                            message.is_read 
                            ? <DoubleCheckIcon className="w-4 h-4 text-sky-400" />
                            : <SingleCheckIcon className="w-4 h-4 text-slate-400" />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ChatInput: React.FC<{ onSendMessage: (content: string, replyToId?: string | null) => void; replyingTo: DirectMessage | null; onCancelReply: () => void; }> = ({ onSendMessage, replyingTo, onCancelReply }) => {
    const { users } = useData();
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const repliedAuthor = useMemo(() => replyingTo ? users.find(u => u.id === replyingTo.sender_id) : null, [replyingTo, users]);

    useEffect(() => { if (textareaRef.current) { textareaRef.current.style.height = 'auto'; textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; } }, [input]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input.trim(), replyingTo?.id);
            setInput('');
            onCancelReply();
        }
    };
    const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e as any); } if (e.key === 'Escape' && replyingTo) { onCancelReply(); }};

    return (
        <form onSubmit={handleSubmit} className="flex flex-col">
            {replyingTo && (
                <div className="p-2 mb-2 bg-slate-700/50 rounded-lg text-xs flex justify-between items-center">
                    <div>
                        <span className="text-slate-400">Replying to </span>
                        <span className="font-semibold text-purple-300">{repliedAuthor?.full_name}</span>
                        <p className="text-slate-300 truncate italic">"{replyingTo.content}"</p>
                    </div>
                    <button type="button" onClick={onCancelReply} className="p-1 rounded-full hover:bg-slate-600"><CloseIcon className="w-4 h-4"/></button>
                </div>
            )}
             <div className="flex items-end gap-2">
                <div className="w-full flex items-center bg-slate-700 border border-slate-600 rounded-xl focus-within:ring-2 focus-within:ring-purple-500 transition-all">
                    <textarea ref={textareaRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Type a message..." className="w-full max-h-32 px-4 py-2 bg-transparent placeholder-slate-400 focus:ring-0 border-0 resize-none text-sm" rows={1} />
                </div>
                <button type="submit" disabled={!input.trim()} className="w-9 h-9 flex-shrink-0 rounded-full bg-purple-600 text-white flex items-center justify-center disabled:bg-slate-500 transition-transform hover:scale-105 active:scale-95"><SendIcon className="w-5 h-5" /></button>
            </div>
        </form>
    );
};

const ChatList: React.FC<{
    onSelectChat: (partner: User | CollaboratorProfile) => void;
    activePartner: User | CollaboratorProfile | null;
    onNavigate: (view: View) => void;
    isLoading: boolean;
}> = ({ onSelectChat, activePartner, onNavigate, isLoading }) => {
    const { directMessagesByConv, users, isUserOnline, fetchAndMergeMissingUsers } = useData();
    const { currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    
    // --- Self-Healing: Detect missing partners in conversations ---
    useEffect(() => {
        if (!currentUser) return;
        const missingPartnerIds = new Set<string>();
        
        Object.values(directMessagesByConv).forEach(messages => {
            if (messages.length > 0) {
                const firstMsg = messages[0];
                const partnerId = firstMsg.sender_id === currentUser.id ? firstMsg.receiver_id : firstMsg.sender_id;
                if (!users.find(u => u.id === partnerId)) {
                    missingPartnerIds.add(partnerId);
                }
            }
        });

        if (missingPartnerIds.size > 0) {
            fetchAndMergeMissingUsers(Array.from(missingPartnerIds) as string[]);
        }
    }, [directMessagesByConv, users, currentUser, fetchAndMergeMissingUsers]);

    const chatList = useMemo(() => {
        if (!currentUser) return [];
        const query = searchTerm.toLowerCase();
        
        return Object.values(directMessagesByConv).map(messages => {
            const firstMsg = messages[0];
            if (!firstMsg) return null;
            const partnerId = firstMsg.sender_id === currentUser.id ? firstMsg.receiver_id : firstMsg.sender_id;
            
            // Try to find the user in the lightweight list
            let partner = users.find(u => u.id === partnerId);
            
            // If not found, create a placeholder object so the chat is still accessible
            if (!partner) {
                partner = {
                    id: partnerId,
                    full_name: 'Unknown User',
                    username: 'user',
                    profile_picture_url: `https://api.dicebear.com/8.x/initials/svg?seed=${partnerId}`,
                    // Dummy fields to satisfy type
                    email: '', role: 'Student Founder', institution: '', degree: '', graduation_year: '', skills: '', interests: '', is_admin: false, bio: '', location: '', xp: 0, badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
                } as User;
            }

            const partnerName = 'full_name' in partner ? partner.full_name : ('name' in partner ? (partner as any).name : '');
            if (!partnerName.toLowerCase().includes(query)) return null;

            const unreadCount = messages.filter(m => m.receiver_id === currentUser.id && !m.is_read).length;
            const lastMessage = messages[messages.length - 1];
            
            return { partner, messages, unreadCount, lastMessage };
        }).filter(Boolean).sort((a, b) => {
            if (!a?.lastMessage) return 1;
            if (!b?.lastMessage) return -1;
            // Sort descending (newest on top)
            return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime();
        });
    }, [directMessagesByConv, users, currentUser, searchTerm]);

    return (
        <>
            <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="font-bold text-xl">Messages</h2>
                    <button onClick={() => onNavigate('hub')} className="p-2 rounded-full hover:bg-slate-800"><BackIcon className="w-5 h-5"/></button>
                </div>
                <div className="relative">
                    <input type="text" placeholder="Search messages..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-full focus:ring-2 focus:ring-purple-500 transition-all text-sm" />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                </div>
            </div>
            <div className="flex-grow overflow-y-auto">
                {isLoading && chatList.length === 0 ? <div className="p-4 text-center text-slate-400">Loading conversations...</div> :
                chatList.length > 0 ? chatList.map(item => {
                    if (!item) return null;
                    const { partner, unreadCount, lastMessage } = item;
                    const partnerName = 'full_name' in partner ? partner.full_name : ('name' in partner ? (partner as any).name : '');
                    const partnerAvatar = 'profile_picture_url' in partner ? partner.profile_picture_url : ('avatarUrl' in partner ? (partner as any).avatarUrl : '');
                    const isOnline = isUserOnline(partner.id);

                    return (
                        <div key={partner.id} onClick={() => onSelectChat(partner)} className={`flex items-center gap-3 p-3 cursor-pointer border-l-4 ${activePartner?.id === partner.id ? 'border-purple-500 bg-slate-800/50' : 'border-transparent hover:bg-slate-800/30'}`}>
                            <div className="relative">
                                <img src={partnerAvatar} alt={partnerName} className="w-12 h-12 rounded-full" />
                                {isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"></div>}
                                {unreadCount > 0 && <span className="absolute top-0 right-0 h-5 w-5 text-xs font-bold text-white bg-red-500 rounded-full flex items-center justify-center">{unreadCount}</span>}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex justify-between"><p className="font-semibold truncate">{partnerName}</p><p className="text-xs text-slate-500 flex-shrink-0">{lastMessage ? new Date(lastMessage.created_at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : ''}</p></div>
                                <p className={`text-sm truncate ${unreadCount > 0 ? 'font-bold text-slate-200' : 'text-slate-400'}`}>{lastMessage?.content}</p>
                            </div>
                        </div>
                    );
                }) : <p className="p-4 text-center text-slate-500">No conversations found.</p>}
            </div>
        </>
    );
};

const ChatView: React.FC<{ partner: User | CollaboratorProfile; onNavigate: (view: View, contextId?: string) => void; onShowList: () => void; }> = ({ partner, onNavigate, onShowList }) => {
    const { currentUser } = useAuth();
    const { users, directMessagesByConv, loadDirectMessages, dmPagination, sendDirectMessage, deleteDirectMessage, isUserOnline, fetchAndMergeMissingUsers } = useData();
    const [replyingTo, setReplyingTo] = useState<DirectMessage | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const initialLoadRef = useRef(true);
    const previousScrollHeightRef = useRef<number | null>(null);

    const conversationId = useMemo(() => currentUser ? getConversationId(currentUser.id, partner.id) : '', [currentUser, partner]);
    const messages = useMemo(() => directMessagesByConv[conversationId] || [], [directMessagesByConv, conversationId]);
    const pagination = useMemo(() => dmPagination[conversationId] || { hasMore: true, isLoading: false }, [dmPagination, conversationId]);

    useEffect(() => {
        initialLoadRef.current = true;
        loadDirectMessages(partner.id);
    }, [partner.id, loadDirectMessages]);
    
    // --- Self-Healing: Detect missing users in messages ---
    useEffect(() => {
        const uniqueSenderIds = new Set(messages.map(m => m.sender_id));
        const missingIds = Array.from(uniqueSenderIds).filter(id => {
            if (currentUser && id === currentUser.id) return false;
            return !users.find(u => u.id === id);
        });
        
        if (missingIds.length > 0) {
            fetchAndMergeMissingUsers(missingIds as string[]);
        }
    }, [messages, users, currentUser, fetchAndMergeMissingUsers]);

    useLayoutEffect(() => {
        if (scrollRef.current) {
            const container = scrollRef.current;
            if (initialLoadRef.current && messages.length > 0) {
                // On initial load, scroll to bottom
                container.scrollTop = container.scrollHeight;
                initialLoadRef.current = false;
            } else if (previousScrollHeightRef.current !== null) {
                // When loading older messages, preserve scroll position
                const heightDifference = container.scrollHeight - previousScrollHeightRef.current;
                if (heightDifference > 0) {
                    container.scrollTop = heightDifference;
                }
                previousScrollHeightRef.current = null; // Reset after adjusting
            } else {
                // When sending a new message, or receiving one via subscription, scroll to bottom if user is already near the bottom
                const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 150; 
                if (isNearBottom) {
                    container.scrollTop = container.scrollHeight;
                }
            }
        }
    }, [messages]);

    const handleScroll = useCallback(async () => {
        if (scrollRef.current && scrollRef.current.scrollTop < 50 && !pagination.isLoading && pagination.hasMore) {
            previousScrollHeightRef.current = scrollRef.current.scrollHeight;
            await loadDirectMessages(partner.id, true);
        }
    }, [pagination.isLoading, pagination.hasMore, loadDirectMessages, partner.id]);

    const handleDelete = async (messageId: string) => {
        try {
            await deleteDirectMessage(messageId);
        } catch (error: any) {
            console.error(error);
            alert(`Failed to delete message: ${error.message}`);
        }
    };

    const partnerName = 'full_name' in partner ? partner.full_name : ('name' in partner ? (partner as any).name : '');
    const partnerAvatar = 'profile_picture_url' in partner ? partner.profile_picture_url : ('avatarUrl' in partner ? (partner as any).avatarUrl : '');
    const isOnline = isUserOnline(partner.id);

    return (
        <div className="h-full w-full flex-shrink-0 snap-center flex flex-col min-w-0">
             <header className="flex items-center p-3 gap-3 bg-black/20 backdrop-blur-xl border-b border-white/10 flex-shrink-0 z-10">
                <button onClick={onShowList} className="p-2 rounded-full hover:bg-white/10 md:hidden"><BackIcon className="w-6 h-6" /></button>
                <div className="flex items-center gap-3 text-left flex-grow min-w-0 cursor-pointer" onClick={() => onNavigate('profile', partner.id)}>
                    <div className="relative">
                         <img src={partnerAvatar} alt={partnerName} className="w-10 h-10 rounded-full" />
                         {isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900"></div>}
                    </div>
                    <div className="min-w-0">
                        <h1 className="font-bold truncate">{partnerName}</h1>
                        {isOnline && <p className="text-xs text-green-400">Online</p>}
                    </div>
                </div>
            </header>
            <div ref={scrollRef} onScroll={handleScroll} className="flex-1 p-4 space-y-4 overflow-y-auto min-h-0">
                {messages.length > 0 ? messages.map(msg => {
                     const quotedMessage = msg.reply_to ? messages.find(m => m.id === msg.reply_to) : undefined;
                     const quotedAuthor = quotedMessage ? (quotedMessage.sender_id === currentUser!.id ? currentUser : partner) : undefined;
                     return <ChatMessageBubble key={msg.id} message={msg} author={msg.sender_id === currentUser!.id ? currentUser! : partner} isOwnPost={msg.sender_id === currentUser!.id} onDelete={handleDelete} onReply={setReplyingTo} quotedMessage={quotedMessage} quotedAuthor={quotedAuthor} />
                }) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                        <p>No messages yet. Say hi!</p>
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-white/10 flex-shrink-0 bg-black/20">
                <ChatInput onSendMessage={(content, replyToId) => sendDirectMessage(partner.id, content, replyToId)} replyingTo={replyingTo} onCancelReply={() => setReplyingTo(null)} />
            </div>
        </div>
    );
};

interface DirectMessagePageProps {
    activePartner: User | CollaboratorProfile | null;
    onSelectChat: (partner: User | CollaboratorProfile) => void;
    onNavigate: (view: View, contextId?: string) => void;
}

const DirectMessagePage: React.FC<DirectMessagePageProps> = ({ activePartner: initialActivePartner, onSelectChat, onNavigate }) => {
    const { isDMLoading } = useData();
    const [activePartner, setActivePartner] = useState(initialActivePartner);
    const [showChatList, setShowChatList] = useState(true);

    useEffect(() => { setActivePartner(initialActivePartner); }, [initialActivePartner]);
    
    useEffect(() => {
        if (window.innerWidth < 768) { setShowChatList(!initialActivePartner); } 
        else { setShowChatList(true); }
    }, [initialActivePartner]);

    const handleSelectChat = (partner: User | CollaboratorProfile) => {
        onSelectChat(partner);
        setActivePartner(partner);
        if (window.innerWidth < 768) { setShowChatList(false); }
    };
    
    return (
        <div className="fixed inset-0 z-50 flex h-full w-full bg-slate-900/50 backdrop-blur-xl text-white">
            <aside className={`w-full md:w-80 lg:w-96 border-r border-slate-700/50 flex-col flex-shrink-0 ${showChatList ? 'flex' : 'hidden md:flex'}`}>
                <ChatList activePartner={activePartner} onSelectChat={handleSelectChat} onNavigate={onNavigate} isLoading={isDMLoading} />
            </aside>
            <main className={`flex-1 flex flex-col min-w-0 ${!showChatList ? 'flex' : 'hidden md:flex'}`}>
                {activePartner ? <ChatView partner={activePartner} onNavigate={onNavigate} onShowList={() => setShowChatList(true)} /> : (
                    <div className="hidden md:flex h-full items-center justify-center text-slate-500">
                         <div className="text-center">
                            <MessageIcon className="w-16 h-16 mx-auto text-slate-600"/>
                            <h2 className="mt-4 text-xl font-semibold">Select a conversation</h2>
                            <p>Choose from the list to continue chatting.</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DirectMessagePage;
