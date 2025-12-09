import React, { useState, useMemo } from 'react';
import { TeamTask, TaskComment, User } from '../types';
import { useData } from '../contexts/DataProvider';
import { useAuth } from '../contexts/AuthContext';
import { CloseIcon, SendIcon } from './Icons';

interface TaskDetailModalProps {
    task: Partial<TeamTask> | null;
    onClose: () => void;
    onSave: (task: Partial<TeamTask>) => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, onClose, onSave }) => {
    const { currentUser } = useAuth();
    const { users } = useData();
    const [editedTask, setEditedTask] = useState<Partial<TeamTask>>(task && task.id ? task : {
        title: '',
        description: '',
        status: 'To Do',
        assignee_id: '',
        due_date: new Date().toISOString().split('T')[0],
        comments: [],
        priority: 'Medium',
    });
    const [newComment, setNewComment] = useState('');

    const teamMembers = useMemo(() => users.filter(u => u.is_admin), [users]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setEditedTask(prev => ({ ...prev, [e.target.id]: e.target.value }));
    };

    const handleSave = () => {
        if (!editedTask.title?.trim()) return;
        onSave(editedTask);
    };

    const handleAddComment = () => {
        if (!newComment.trim() || !currentUser || !editedTask.id) return;
        const comment: TaskComment = {
            id: `comment-${Date.now()}`,
            task_id: editedTask.id,
            author_id: currentUser.id,
            text: newComment,
            created_at: new Date().toISOString(),
        };
        setEditedTask(prev => ({
            ...prev,
            comments: [...(prev.comments || []), comment],
        }));
        setNewComment('');
    };

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="w-full max-w-2xl bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center border-b border-slate-700">
                    <h3 className="text-xl font-bold">{task?.id ? 'Task Details' : 'New Task'}</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-700"><CloseIcon className="w-5 h-5"/></button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    {/* Form Fields */}
                    <div><label htmlFor="title" className="label">Title</label><input id="title" type="text" value={editedTask.title} onChange={handleChange} required className="input-field" /></div>
                    <div><label htmlFor="description" className="label">Description</label><textarea id="description" value={editedTask.description || ''} onChange={handleChange} rows={4} className="input-field" /></div>
                    <div className="grid md:grid-cols-4 gap-4">
                        <div><label htmlFor="status" className="label">Status</label><select id="status" value={editedTask.status} onChange={handleChange} className="input-field"><option>To Do</option><option>In Progress</option><option>Done</option></select></div>
                        <div><label htmlFor="assignee_id" className="label">Assignee</label><select id="assignee_id" value={editedTask.assignee_id || ''} onChange={handleChange} className="input-field">{teamMembers.map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}</select></div>
                        <div><label htmlFor="due_date" className="label">Due Date</label><input id="due_date" type="date" value={editedTask.due_date || ''} onChange={handleChange} className="input-field" /></div>
                        <div><label htmlFor="priority" className="label">Priority</label><select id="priority" value={editedTask.priority} onChange={handleChange} className="input-field"><option>Low</option><option>Medium</option><option>High</option></select></div>
                    </div>

                    {/* Comments Section */}
                    {task?.id && (
                        <div className="pt-4 border-t border-slate-700">
                            <h4 className="font-semibold mb-2">Comments</h4>
                            <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {(editedTask.comments || []).slice().reverse().map(comment => {
                                    const author = users.find(u => u.id === comment.author_id);
                                    return (
                                        <div key={comment.id} className="flex items-start gap-3">
                                            <img src={author?.profile_picture_url} alt={author?.full_name} className="w-8 h-8 rounded-full" />
                                            <div>
                                                <p className="text-sm font-bold">{author?.full_name} <span className="text-xs font-normal text-slate-400">{new Date(comment.created_at).toLocaleString()}</span></p>
                                                <p className="text-sm text-slate-300">{comment.text}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                             <div className="flex items-center gap-2 mt-4">
                                <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..." className="input-field flex-grow" onKeyDown={e => e.key === 'Enter' && handleAddComment()} />
                                <button onClick={handleAddComment} className="p-2 rounded-full bg-purple-600 text-white hover:bg-purple-700 disabled:bg-slate-500" disabled={!newComment.trim()}><SendIcon className="w-5 h-5"/></button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 bg-slate-900/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-600 text-slate-100 hover:bg-slate-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-purple-600 hover:bg-purple-700">Save Task</button>
                </div>
            </div>
             <style>{`.label { display: block; font-size: 0.875rem; font-weight: 500; color: #94a3b8; margin-bottom: 0.25rem; } .input-field { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #475569; border-radius: 0.5rem; background-color: #1e293b; color: #f1f5f9; }`}</style>
        </div>
    );
};

export default TaskDetailModal;
