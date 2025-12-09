
import React, { useState } from 'react';
import { Post, User, View, Comment } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataProvider';

const availableReactions = ['❤️', '🔥', '🚀', '💡', '👍', '😂'];

interface PostCardProps {
    post: Post;
    author: User;
    onNavigate: (view: View, contextId?: string) => void;
    handleUpdatePost: (updatedPost: Post) => void;
    displayMode?: 'full' | 'bubble';
    isOwnPost?: boolean;
}

// Helper to parse the blueprint template string back into structured data
const parseBlueprintContent = (content: string) => {
    if (!content) return null;
    
    // Markers
    const MARKER_TITLE = "🚀 New Project Launch:";
    const MARKER_IDEA = "💡 The Big Idea:";
    const MARKER_SOLVING = "🎯 Solving:";
    const MARKER_STACK = "🛠️ Stack:";
    const MARKER_FOOTER = "Looking for feedback"; // Start of footer

    if (!content.includes(MARKER_TITLE)) return null;

    const extract = (startMarker: string, endMarkers: string[]) => {
        const startIndex = content.indexOf(startMarker);
        if (startIndex === -1) return undefined;
        
        let endIndex = content.length;
        for (const marker of endMarkers) {
            const index = content.indexOf(marker, startIndex + startMarker.length);
            if (index !== -1 && index < endIndex) {
                endIndex = index;
            }
        }
        
        return content.substring(startIndex + startMarker.length, endIndex).trim();
    };

    const title = extract(MARKER_TITLE, [MARKER_IDEA, MARKER_SOLVING, MARKER_STACK]);
    const idea = extract(MARKER_IDEA, [MARKER_SOLVING, MARKER_STACK, MARKER_FOOTER]);
    const problem = extract(MARKER_SOLVING, [MARKER_STACK, MARKER_FOOTER]);
    const stackString = extract(MARKER_STACK, [MARKER_FOOTER]);
    
    // If we can't find a title, it's likely not a well-formed blueprint post
    if (!title) return null;
    
    const stack = stackString ? stackString.split(',').map(s => s.trim()).filter(Boolean) : [];
    
    return { title, idea, problem, stack };
};

const PostCard: React.FC<PostCardProps> = ({ post, author, onNavigate, handleUpdatePost, displayMode = 'full', isOwnPost = false }) => {
    const { currentUser } = useAuth();
    const { users } = useData();
    const [newComment, setNewComment] = useState('');
    const [showComments, setShowComments] = useState(false);

    const handleReaction = (emoji: string) => {
        if (!currentUser) return;
        let newReactions = post.reactions ? [...post.reactions] : [];
        const existingReactionIndex = newReactions.findIndex(r => r.user_id === currentUser.id && r.emoji === emoji);

        if (existingReactionIndex > -1) {
            newReactions.splice(existingReactionIndex, 1);
        } else {
            newReactions.push({ emoji, user_id: currentUser.id });
        }
        handleUpdatePost({ ...post, reactions: newReactions });
    };

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !currentUser) return;
        const newCommentObj: Comment = {
            id: `comment-${Date.now()}`,
            author_id: currentUser.id,
            content: newComment,
            created_at: new Date().toISOString(),
        };
        handleUpdatePost({ ...post, comments: [...(post.comments || []), newCommentObj] });
        setNewComment('');
        setShowComments(true);
    };
    
    const reactionSummary = (post.reactions || []).reduce((acc, reaction) => {
        acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const blueprintData = parseBlueprintContent(post.content);

    if (displayMode === 'bubble') {
        return (
            <div className={`flex items-start gap-3 ${isOwnPost ? 'justify-end' : 'justify-start'}`}>
                {!isOwnPost && <img src={author.profile_picture_url} alt={author.full_name} className="w-10 h-10 rounded-full cursor-pointer" onClick={() => onNavigate('profile', author.id)}/>}
                <div className={`max-w-md px-4 py-2 rounded-2xl ${isOwnPost ? 'bg-purple-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-700 rounded-bl-none'}`}>
                    {!isOwnPost && <p className="font-bold text-purple-400 text-sm">{author.full_name}</p>}
                    <p className="whitespace-pre-wrap">{post.content}</p>
                    <p className={`text-xs mt-1 opacity-70 ${isOwnPost ? 'text-right' : 'text-left'}`}>{post.timestamp}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full p-5 rounded-2xl shadow-lg shadow-cyan-400/20 bg-white border border-slate-200 dark:bg-slate-900/50 dark:border-slate-700/70 mb-4 overflow-hidden">
            <div className="flex items-center gap-3">
                <img src={author.profile_picture_url} alt={author.full_name} className="w-12 h-12 rounded-full cursor-pointer object-cover" onClick={() => onNavigate('profile', author.id)} />
                <div>
                    <p className="font-bold text-slate-800 dark:text-slate-100 cursor-pointer hover:text-purple-500 transition-colors" onClick={() => onNavigate('profile', author.id)}>{author.full_name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{post.timestamp}</p>
                </div>
            </div>

            {blueprintData ? (
                <div className="my-4 rounded-xl overflow-hidden border border-purple-500/30 bg-gradient-to-br from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 w-full">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-3 flex flex-wrap justify-between items-center gap-2">
                        <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">🚀 New Project Launch</h3>
                        <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full backdrop-blur-sm whitespace-nowrap">Blueprint</span>
                    </div>
                    <div className="p-5 space-y-4">
                        <div className="break-words">
                            <h4 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">{blueprintData.title}</h4>
                            {blueprintData.idea && <p className="text-purple-600 dark:text-purple-400 font-medium text-sm italic mt-1">"{blueprintData.idea}"</p>}
                        </div>
                        
                        {blueprintData.problem && (
                            <div className="p-3 bg-slate-200/50 dark:bg-slate-900/50 rounded-lg border border-slate-300/50 dark:border-slate-700 break-words">
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">Mission</p>
                                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{blueprintData.problem}</p>
                            </div>
                        )}

                        {blueprintData.stack && blueprintData.stack.length > 0 && (
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">Tech Stack</p>
                                <div className="flex flex-wrap gap-2">
                                    {blueprintData.stack.map((tech, idx) => (
                                        <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        <div className="pt-2 text-center">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    // Always scroll to top when viewing full blueprint on profile
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                    onNavigate('profile', author.id);
                                }}
                                className="inline-block px-4 py-2 text-sm font-semibold rounded-lg bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors border border-purple-200 dark:border-purple-800 cursor-pointer"
                            >
                                View Full Blueprint &rarr;
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <p className="my-4 text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">{post.content}</p>
            )}
            
            {/* Reactions and Comments Summary */}
            <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mt-2">
                <div className="flex items-center gap-1">
                     {Object.entries(reactionSummary).map(([emoji, count]) => (
                        <span key={emoji} className="px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700">{emoji} {count}</span>
                    ))}
                </div>
                <span>{post.comments?.length || 0} comments</span>
            </div>

            {/* Actions */}
            <div className="flex justify-around my-2 py-2 border-t border-b border-slate-200 dark:border-slate-700">
                <div className="relative group w-full">
                     <button className="action-btn w-full">👍 React</button>
                     <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 flex gap-1 p-1 rounded-full bg-white dark:bg-slate-700 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto border border-slate-200 dark:border-slate-600">
                        {availableReactions.map(emoji => (
                            <button key={emoji} onClick={() => handleReaction(emoji)} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-600 text-lg transition-colors">
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
                <button onClick={() => setShowComments(!showComments)} className="action-btn w-full">💬 Comment</button>
                <button className="action-btn w-full">🔗 Share</button>
            </div>

            {/* Comments Section */}
            {showComments && (
                <div className="mt-4 space-y-3">
                    {post.comments && post.comments.map(comment => {
                        const commentAuthor = users.find(u => u.id === comment.author_id);
                        return (
                            <div key={comment.id} className="flex items-start gap-2 text-sm">
                                <img src={commentAuthor?.profile_picture_url || 'https://api.dicebear.com/8.x/initials/svg?seed=U'} className="w-8 h-8 rounded-full flex-shrink-0 object-cover" alt="Commenter" />
                                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 flex-grow">
                                    <p className="flex justify-between items-baseline"><strong className="font-semibold text-slate-800 dark:text-slate-200">{commentAuthor?.full_name || 'Unknown'}</strong> <span className="text-[10px] text-slate-500">{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></p>
                                    <p className="text-slate-600 dark:text-slate-300 break-words">{comment.content}</p>
                                </div>
                            </div>
                        )
                    })}
                     <form onSubmit={handleAddComment} className="flex items-start gap-2 pt-2">
                        <img src={currentUser?.profile_picture_url} className="w-8 h-8 rounded-full flex-shrink-0 object-cover" alt="Me" />
                        <input 
                            type="text"
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="Write a comment..."
                            className="w-full text-sm px-3 py-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                    </form>
                </div>
            )}
             <style>{`.action-btn { padding: 4px 8px; font-size: 0.8rem; font-weight: 600; border-radius: 6px; color: #475569; transition: background-color 0.2s; } .dark .action-btn { color: #9ca3af; } .action-btn:hover { background-color: #f1f5f9; } .dark .action-btn:hover { background-color: #334155; }`}</style>
        </div>
    );
};

export default PostCard;
