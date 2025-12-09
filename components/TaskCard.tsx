import React from 'react';
import { TeamTask } from '../types';
import { useData } from '../contexts/DataProvider';

interface TaskCardProps {
  task: TeamTask;
  onClick: () => void;
}

const PriorityIcon: React.FC<{ priority: 'Low' | 'Medium' | 'High' }> = ({ priority }) => {
    const styles = {
        Low: { icon: '↓', color: 'text-sky-400' },
        Medium: { icon: '—', color: 'text-yellow-400' },
        High: { icon: '↑', color: 'text-red-400' },
    };
    return <span className={`font-bold ${styles[priority].color}`} title={`Priority: ${priority}`}>{styles[priority].icon}</span>;
};


const TaskCard: React.FC<TaskCardProps> = ({ task, onClick }) => {
    const { users } = useData();
    const assignee = users.find(u => u.id === task.assignee_id);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData("taskId", task.id);
    };

    return (
        <div 
            onClick={onClick}
            draggable="true"
            onDragStart={handleDragStart}
            className="glass-card p-4 mb-4 cursor-grab active:cursor-grabbing hover:border-purple-400 transition-colors"
        >
            <h4 className="font-bold text-slate-100">{task.title}</h4>
            <div className="flex justify-between items-center mt-3 text-xs">
                <div className="flex items-center gap-2">
                    {assignee && (
                        <img src={assignee.profile_picture_url} alt={assignee.full_name} className="w-6 h-6 rounded-full" title={`Assigned to ${assignee.full_name}`} />
                    )}
                    <span className="text-slate-400">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                    {task.comments.length > 0 && <span className="text-slate-400">💬 {task.comments.length}</span>}
                    <PriorityIcon priority={task.priority} />
                </div>
            </div>
        </div>
    );
};

export default TaskCard;