
import React, { useState, useMemo, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { View, Post, User, Community, Reaction } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';
import MiniProfileModal from './MiniProfileModal';
import { BackIcon, SendIcon, TrashIcon, MessageIcon, ReplyIcon, InformationCircleIcon, CloseIcon, SearchIcon, CheckIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

const availableReactions = ['❤️', '🔥', '🚀', '💡', '👍', '😂'];

interface GroupPageProps {
    communities: Community[];
    activeCommunityId: string | null;
    onSendMessage: (communityId: string, content: string, replyToId?: string | null) => Promise<any>;
    onDeleteMessage: (messageId: string) => Promise<void>;
    onUpdateReaction: (postId: string, reactions: Reaction[]) => Promise<void>;
    onNavigate: (view: View, contextId?: string) => void;
    onJoinCommunity: (communityId: string) => Promise<void>;
    handleLeaveCommunity: (communityId: string) => Promise<void>;
    onStartChat: (user: User) => void;
}

const formatDateHeader = (dateString: string): string => {
    const messageDate = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

    if (isSameDay(messageDate, today)) return 'Today';
    if (isSameDay(messageDate, yesterday)) return 'Yesterday';

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(today.getDate() - 7);

    if (messageDate > oneWeekAgo) return messageDate.toLocaleDateString('en-US', { weekday: 'long' });

    return messageDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const QuotedMessage: React.FC<{ message: Post; author?: User }> = ({ message, author }) => (
    <div className="pl-2 border-l-2 border-purple-300/50 mb-1">
        <p className="text-xs font-semibold text-purple-300">{author?.full_name || 'Original Message'}</p>
        <p className="text-xs text-slate-300/80 truncate">{message.content}</p>
    </div>
);

const ChatMessageBubble: React.FC<{ 
    message: Post; 
    author: User; 
    isOwnPost: boolean; 
    isFirstInGroup: boolean; 
    onDelete: (messageId: string) => void; 
    onMemberClick: (user: User) => void; 
    onReply: (message: Post) => void;
    onUpdateReaction: (postId: string, reactions: Reaction[]) => Promise<void>;
    quotedMessage?: Post;
    quotedAuthor?: User;
}> = ({ message, author, isOwnPost, isFirstInGroup, onDelete, onMemberClick, onReply, onUpdateReaction, quotedMessage, quotedAuthor }) => {
    const { currentUser } = useAuth();
    const bubbleStyles = isOwnPost ? 'bg-purple-600 text-white rounded-br-none' : 'bg-slate-700 rounded-bl-none';

    const handleReaction = (emoji: string) => {
        if (!currentUser) return;
        let newReactions = message.reactions ? [...message.reactions] : [];
        const existingReactionIndex = newReactions.findIndex(r => r.user_id === currentUser.id && r.emoji === emoji);

        if (existingReactionIndex > -1) {
            newReactions.splice(existingReactionIndex, 1);
        } else {
            newReactions.push({ emoji, user_id: currentUser.id });
        }
        onUpdateReaction(message.id, newReactions);
    };
    
    const reactionSummary = (message.reactions || []).reduce((acc, reaction) => {
        acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className={`group/message flex items-start gap-3 ${isOwnPost ? 'justify-end' : ''} ${isFirstInGroup ? 'mt-3' : 'mt-0.5'}`}>
            {!isOwnPost && (
                <div className="w-10 flex-shrink-0">
                    {isFirstInGroup && <img src={author.profile_picture_url} alt={author.full_name} className="w-10 h-10 rounded-full cursor-pointer" onClick={() => onMemberClick(author)} />}
                </div>
            )}
            <div className="max-w-md relative">
                <div className={`absolute top-1/2 -translate-y-1/2 z-10 flex gap-1 p-1 rounded-full bg-slate-800 shadow-md opacity-0 group-hover/message:opacity-100 transition-opacity ${isOwnPost ? 'left-0 -translate-x-full -ml-2' : 'right-0 translate-x-full mr-2'}`}>
                    <button onClick={() => onReply(message)} className="p-1 hover:bg-slate-700 rounded-full"><ReplyIcon className="w-4 h-4" /></button>
                    {isOwnPost && <button onClick={() => onDelete(message.id)} className="p-1 hover:bg-slate-700 rounded-full"><TrashIcon className="w-4 h-4" /></button>}
                </div>

                {isFirstInGroup && !isOwnPost && <p className="font-bold text-purple-400 text-sm mb-0.5 cursor-pointer" onClick={() => onMemberClick(author)}>{author.full_name}</p>}
                <div className={`px-4 py-2 rounded-2xl ${bubbleStyles}`}>
                    {quotedMessage && <QuotedMessage message={quotedMessage} author={quotedAuthor} />}
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 opacity-70 ${isOwnPost ? 'text-right' : 'text-left'}`}>{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                {Object.keys(reactionSummary).length > 0 && (
                     <div className="flex gap-1 mt-1">
                        {Object.entries(reactionSummary).map(([emoji, count]) => (
                            <button key={emoji} onClick={() => handleReaction(emoji)} className={`px-1.5 py-0.5 text-xs rounded-full transition-colors ${message.reactions?.some(r => r.user_id === currentUser?.id && r.emoji === emoji) ? 'bg-purple-500/50 border border-purple-400' : 'bg-slate-700/50 hover:bg-slate-600/50'}`}>
                                {emoji} {count}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const GroupChatInput: React.FC<{ onSendMessage: (content: string, replyToId?: string | null) => Promise<void>; replyingTo: Post | null; onCancelReply: () => void; onTyping: () => void; }> = ({ onSendMessage, replyingTo, onCancelReply, onTyping }) => {
    const { users } = useData();
    const { currentUser } = useAuth();
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const scrollHeight = textareaRef.current.scrollHeight;
            textareaRef.current.style.height = `${scrollHeight}px`;
        }
    }, [input]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            await onSendMessage(input.trim(), replyingTo?.id);
            setInput('');
            onCancelReply();
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e as any); }
        if (e.key === 'Escape' && replyingTo) { onCancelReply(); }
    };

    const repliedAuthor = useMemo(() => {
        if (!replyingTo) return null;
        let author = users.find(u => u.id === replyingTo.author_id);
        if (!author && currentUser && replyingTo.author_id === currentUser.id) {
            author = currentUser;
        }
        return author;
    }, [replyingTo, users, currentUser]);

    return (
        <form onSubmit={handleSubmit} className="flex flex-col">
            {replyingTo && (
                <div className="p-2 mb-2 bg-slate-700/50 rounded-lg text-xs flex justify-between items-center">
                    <div>
                        <span className="text-slate-400">Replying to </span>
                        <span className="font-semibold text-purple-300">{repliedAuthor?.full_name || 'Unknown'}</span>
                        <p className="text-slate-300 truncate italic">"{replyingTo.content}"</p>
                    </div>
                    <button type="button" onClick={onCancelReply} className="p-1 rounded-full hover:bg-slate-600"><CloseIcon className="w-4 h-4"/></button>
                </div>
            )}
            <div className="flex items-end gap-2">
                <div className="w-full flex items-center bg-slate-700 border border-slate-600 rounded-xl focus-within:ring-2 focus-within:ring-purple-500 transition-all">
                    <textarea ref={textareaRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} onInput={onTyping} placeholder="Message" className="w-full max-h-32 px-4 py-2 bg-transparent placeholder-slate-400 focus:ring-0 border-0 resize-none text-sm" rows={1} />
                </div>
                <button type="submit" disabled={!input.trim()} className="w-9 h-9 flex-shrink-0 rounded-full bg-purple-600 text-white flex items-center justify-center disabled:bg-slate-500 transition-transform hover:scale-105 active:scale-95"><SendIcon className="w-5 h-5" /></button>
            </div>
        </form>
    );
};

const GroupHeader: React.FC<{ community: Community; members: User[]; onNavigateToInfo: () => void; onShowList: () => void; }> = ({ community, members, onNavigateToInfo, onShowList }) => (
     <header className="flex items-center p-3 gap-3 bg-black/20 backdrop-blur-xl border-b border-white/10 flex-shrink-0 z-10">
        <button onClick={onShowList} className="p-2 rounded-full hover:bg-white/10 md:hidden" aria-label="Back to Groups"><BackIcon className="w-6 h-6" /></button>
        <div className="flex-grow flex items-center gap-3 min-w-0">
            <img src={community.cover_image_url || `https://api.dicebear.com/8.x/initials/svg?seed=${community.name}`} alt={community.name} className="w-10 h-10 rounded-full" />
            <div className="min-w-0">
                <h1 className="font-bold truncate">{community.name}</h1>
                <div className="flex items-center gap-1 text-xs text-slate-300">
                    <div className="flex -space-x-2 overflow-hidden">
                        {members.slice(0, 3).map(m => (
                            <img key={m.id} src={m.profile_picture_url} className="inline-block h-4 w-4 rounded-full ring-2 ring-slate-800" alt={m.full_name} />
                        ))}
                    </div>
                    <span>{community.members.length} members</span>
                </div>
            </div>
        </div>
        <div className="flex items-center gap-1">
            <button onClick={onNavigateToInfo} className="p-2 rounded-full hover:bg-white/10" aria-label="Group Info">
                <InformationCircleIcon className="w-6 h-6" />
            </button>
        </div>
    </header>
);

const TypingIndicator: React.FC<{ typingUsers: { name: string }[] }> = ({ typingUsers }) => {
    if (typingUsers.length === 0) return <div className="h-4" />;
    if (typingUsers.length === 1) return <div className="text-xs text-slate-400 h-4">{typingUsers[0].name} is typing...</div>;
    if (typingUsers.length > 1) return <div className="text-xs text-slate-400 h-4">{typingUsers[0].name} and {typingUsers.length - 1} others are typing...</div>;
    return <div className="h-4" />;
};


const GroupChatView: React.FC<Omit<GroupPageProps, 'communities'|'activeCommunityId'> & { community: Community; onNavigateToInfo: () => void; onShowList: () => void; }> = (props) => {
    const { community, onSendMessage, onDeleteMessage, onUpdateReaction, onNavigate, onJoinCommunity, onStartChat, onNavigateToInfo, onShowList } = props;
    const { currentUser } = useAuth();
    const { users, communityMessages, loadCommunityMessages, messagePagination, isLoading, broadcastTyping, typingStatus, subscribeToCommunityUpdates, unsubscribeFromCommunityUpdates, fetchAndMergeMissingUsers } = useData();
    const [selectedMember, setSelectedMember] = useState<User | null>(null);
    const [replyingTo, setReplyingTo] = useState<Post | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const initialLoadRef = useRef(true);
    const previousScrollHeightRef = useRef<number | null>(null);
    const typingTimeoutRef = useRef<number | null>(null);

    const channelId = `community:${community.id}`;

    const handleTyping = () => {
        if (typingTimeoutRef.current) return;
        broadcastTyping(channelId);
        typingTimeoutRef.current = window.setTimeout(() => {
            typingTimeoutRef.current = null;
        }, 3000);
    };

    const typingUsers = useMemo((): { name: string }[] => {
        if (!typingStatus[channelId] || !currentUser) return [];
        return Object.entries(typingStatus[channelId])
            .filter(([userId]) => userId !== currentUser.id)
            .map(([, { name }]) => ({ name }));
    }, [typingStatus, channelId, currentUser]);
    
    const messages = useMemo(() => communityMessages[community.id] || [], [community.id, communityMessages]);
    const pagination = useMemo(() => messagePagination[community.id] || { hasMore: true, isLoading: false }, [messagePagination, community.id]);

    useEffect(() => {
        initialLoadRef.current = true;
        loadCommunityMessages(community.id);
        
        subscribeToCommunityUpdates(community.id);

        return () => {
            unsubscribeFromCommunityUpdates(community.id);
        }
    }, [community.id, loadCommunityMessages, subscribeToCommunityUpdates, unsubscribeFromCommunityUpdates]);
    
    // --- Self-Healing: Detect missing authors and fetch them ---
    useEffect(() => {
        const uniqueAuthorIds = new Set(messages.map(m => m.author_id));
        const missingIds = Array.from(uniqueAuthorIds).filter(id => {
            if (currentUser && id === currentUser.id) return false;
            return !users.find(u => u.id === id);
        });
        
        if (missingIds.length > 0) {
            fetchAndMergeMissingUsers(missingIds as string[]);
        }
    }, [messages, users, currentUser, fetchAndMergeMissingUsers]);

    useLayoutEffect(() => {
        if (scrollRef.current) {
            if (initialLoadRef.current && messages.length > 0) {
                // On initial load, scroll to bottom
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                initialLoadRef.current = false;
            } else if (previousScrollHeightRef.current !== null) {
                // When loading older messages, preserve scroll position
                const heightDifference = scrollRef.current.scrollHeight - previousScrollHeightRef.current;
                if (heightDifference > 0) {
                    scrollRef.current.scrollTop = heightDifference;
                }
                previousScrollHeightRef.current = null; // Reset after adjusting
            } else {
                // When sending a new message, scroll to bottom if user is already near the bottom
                const container = scrollRef.current;
                const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 150; // Reduced buffer
                if (isNearBottom) {
                    container.scrollTop = container.scrollHeight;
                }
            }
        }
    }, [messages]);

    const handleScroll = useCallback(async () => {
        if (scrollRef.current && scrollRef.current.scrollTop < 50 && !pagination.isLoading && pagination.hasMore) {
            previousScrollHeightRef.current = scrollRef.current.scrollHeight;
            
            // Get the oldest message timestamp
            const oldestMessage = messages[0];
            if (oldestMessage) {
                await loadCommunityMessages(community.id, oldestMessage.created_at);
            }
        }
    }, [pagination.isLoading, pagination.hasMore, loadCommunityMessages, community.id, messages]);
    
    const membersWithDetails = useMemo(() => community.members.slice(0, 5).map(m => {
        let user = users.find(u => u.id === m.user_id);
        // Fallback for current user if not in user list
        if (!user && currentUser && m.user_id === currentUser.id) {
            user = currentUser;
        }
        // Fallback if still not found
        if (!user) {
            user = {
                id: m.user_id,
                full_name: 'Member',
                username: 'member',
                profile_picture_url: `https://api.dicebear.com/8.x/initials/svg?seed=${m.user_id}`,
                role: 'Student Founder',
                is_admin: false,
                email: '', institution: '', degree: '', graduation_year: '', skills: '', interests: '', bio: '', location: '', xp: 0, badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
            };
        }
        return user;
    }), [community, users, currentUser]);

    const isMember = useMemo(() => community.members.some(m => m.user_id === currentUser?.id), [community, currentUser]);

    const handleDelete = async (messageId: string) => {
        try {
            await onDeleteMessage(messageId);
        } catch (error: any) {
            console.error(error);
            alert(`Failed to delete message: ${error.message}`);
        }
    };

    return (
        <div className="h-full w-full flex flex-col text-white bg-slate-900/80 backdrop-blur-lg min-w-0">
            {selectedMember && <MiniProfileModal user={selectedMember} onStartChat={onStartChat} onNavigate={onNavigate} onClose={() => setSelectedMember(null)} />}
            <GroupHeader community={community} members={membersWithDetails} onNavigateToInfo={onNavigateToInfo} onShowList={onShowList} />
            
            <div ref={scrollRef} onScroll={handleScroll} className="flex-1 p-4 space-y-0.5 overflow-y-auto min-h-0">
                 {pagination.isLoading && messages.length > 0 && <div className="text-center text-xs text-slate-400 py-2">Loading older messages...</div>}
                 {(isLoading && messages.length === 0) ? <LoadingSpinner message="Loading messages..." /> : (
                    messages.length > 0 ? (() => {
                        let lastDateHeader: string | null = null;
                        return messages.map((msg, index) => {
                            let author = users.find(u => u.id === msg.author_id);
                            
                            // Check for current user fallback
                            if (!author && currentUser && msg.author_id === currentUser.id) {
                                author = currentUser;
                            }

                            // Robust fallback for any missing author to ensure message renders
                            if (!author) {
                                author = {
                                    id: msg.author_id,
                                    full_name: 'Unknown User',
                                    username: 'unknown',
                                    profile_picture_url: `https://api.dicebear.com/8.x/initials/svg?seed=${msg.author_id}`,
                                    role: 'Student Founder',
                                    is_admin: false,
                                    email: '', institution: '', degree: '', graduation_year: '', skills: '', interests: '', bio: '', location: '', xp: 0, badges: [], upvoted_projects: [], mvp_projects: [], joined_communities: [], followers: [], following: [], status: 'active'
                                };
                            }

                            const currentDateHeader = formatDateHeader(msg.created_at);
                            const showDateHeader = currentDateHeader !== lastDateHeader;
                            if (showDateHeader) lastDateHeader = currentDateHeader;

                            const prevMsg = messages[index - 1];
                            const isFirstInGroup = !prevMsg || prevMsg.author_id !== msg.author_id || (new Date(msg.created_at).getTime() - new Date(prevMsg.created_at).getTime() > 300000);
                            
                            const quotedMessage = msg.reply_to ? messages.find(m => m.id === msg.reply_to) : undefined;
                            let quotedAuthor = quotedMessage ? users.find(u => u.id === quotedMessage.author_id) : undefined;
                            if (!quotedAuthor && quotedMessage && currentUser && quotedMessage.author_id === currentUser.id) {
                                quotedAuthor = currentUser;
                            }

                            return (
                                <React.Fragment key={msg.id}>
                                    {showDateHeader && <div className="relative text-center my-4"><hr className="absolute top-1/2 left-0 w-full border-t border-slate-700" /><span className="relative bg-slate-900 px-2 text-xs font-semibold text-slate-400">{currentDateHeader}</span></div>}
                                    <ChatMessageBubble message={msg} author={author} isOwnPost={currentUser?.id === msg.author_id} isFirstInGroup={isFirstInGroup} onDelete={handleDelete} onMemberClick={setSelectedMember} onReply={setReplyingTo} onUpdateReaction={onUpdateReaction} quotedMessage={quotedMessage} quotedAuthor={quotedAuthor} />
                                </React.Fragment>
                            );
                        });
                    })() : <div className="text-center text-slate-500 pt-10">Be the first to say something!</div>
                )}
            </div>
             <div className="px-4"><TypingIndicator typingUsers={typingUsers} /></div>
            <div className="flex-shrink-0 p-4 border-t border-white/10 bg-black/20">
                {isMember ? <GroupChatInput onSendMessage={(content, replyToId) => onSendMessage(community.id, content, replyToId)} replyingTo={replyingTo} onCancelReply={() => setReplyingTo(null)} onTyping={handleTyping} /> : <div className="text-center"><button onClick={() => onJoinCommunity(community.id)} className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white">Join Group to Chat</button></div>}
            </div>
        </div>
    );
};

const GroupList: React.FC<{
    communities: Community[];
    activeCommunityId: string | null;
    onSelectCommunity: (communityId: string) => void;
    onNavigate: (view: View) => void;
}> = ({ communities, activeCommunityId, onSelectCommunity, onNavigate }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredCommunities = useMemo(() => {
        const query = searchTerm.toLowerCase();
        return communities.filter(c => c.name.toLowerCase().includes(query));
    }, [communities, searchTerm]);

    return (
        <>
            <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="font-bold text-xl">Groups</h2>
                    <button onClick={() => onNavigate('hub')} className="p-2 rounded-full hover:bg-slate-800"><BackIcon className="w-5 h-5"/></button>
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search groups..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-full focus:ring-2 focus:ring-purple-500 transition-all text-sm"
                    />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                </div>
            </div>
            <div className="flex-grow overflow-y-auto">
                {filteredCommunities.map(community => (
                    <div
                        key={community.id}
                        onClick={() => onSelectCommunity(community.id)}
                        className={`flex items-center gap-3 p-3 cursor-pointer border-l-4 ${activeCommunityId === community.id ? 'border-purple-500 bg-slate-800/50' : 'border-transparent hover:bg-slate-800/30'}`}
                    >
                        <img src={community.cover_image_url || `https://api.dicebear.com/8.x/initials/svg?seed=${community.name}`} alt={community.name} className="w-12 h-12 rounded-full" />
                        <div className="flex-1 overflow-hidden">
                            <p className="font-semibold truncate">{community.name}</p>
                            <p className="text-sm truncate text-slate-400">{community.members.length} members</p>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
};

const GroupPage: React.FC<GroupPageProps> = (props) => {
    const { communities, activeCommunityId, onNavigate } = props;
    const { currentUser } = useAuth();
    
    // On mobile, if no chat is active, show the list. If a chat is active, show the chat.
    const [showGroupList, setShowGroupList] = useState(!activeCommunityId);

    useEffect(() => {
        if (window.innerWidth < 768) {
            setShowGroupList(!activeCommunityId);
        } else {
            setShowGroupList(true); // Always visible on desktop
        }
    }, [activeCommunityId]);

    const joinedCommunities = useMemo(() => {
        return communities
            .filter(c => c.members.some(m => m.user_id === currentUser?.id))
            .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    }, [communities, currentUser]);

    // Use all communities for active lookup to support viewing non-joined groups
    const activeCommunity = useMemo(() => communities.find(c => c.id === activeCommunityId), [communities, activeCommunityId]);

    const handleSelectCommunity = (communityId: string) => {
        onNavigate('groupPage', communityId);
        if (window.innerWidth < 768) {
            setShowGroupList(false);
        }
    };
    
    return (
        <div className="fixed inset-0 z-50 flex h-full w-full bg-slate-900/50 backdrop-blur-xl text-white">
            <aside className={`w-full md:w-80 lg:w-96 border-r border-slate-700/50 flex-col flex-shrink-0 ${showGroupList ? 'flex' : 'hidden md:flex'}`}>
                <GroupList 
                    communities={joinedCommunities} 
                    activeCommunityId={activeCommunityId}
                    onSelectCommunity={handleSelectCommunity}
                    onNavigate={onNavigate}
                />
            </aside>
            <main className={`flex-1 flex flex-col min-w-0 ${!showGroupList ? 'flex' : 'hidden md:flex'}`}>
                {activeCommunity ? (
                    <GroupChatView 
                        {...props}
                        community={activeCommunity}
                        onNavigateToInfo={() => onNavigate('groupInfo', activeCommunity.id)}
                        onShowList={() => setShowGroupList(true)}
                    />
                ) : (
                    <div className="hidden md:flex h-full items-center justify-center text-slate-500">
                        <div className="text-center">
                           <MessageIcon className="w-16 h-16 mx-auto text-slate-600"/>
                           <h2 className="mt-4 text-xl font-semibold">Select a group</h2>
                           <p>Choose from your communities to start chatting.</p>
                       </div>
                   </div>
                )}
            </main>
        </div>
    );
};

export default GroupPage;
