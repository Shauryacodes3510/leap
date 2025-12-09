import React, { useState } from 'react';
import { Notification } from '../types';

const BellIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
);

interface NotificationsPanelProps {
    notifications: Notification[];
    markNotificationsAsRead: () => Promise<void>;
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications, markNotificationsAsRead }) => {
    const [isOpen, setIsOpen] = useState(false);
    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleToggle = () => {
        if (!isOpen && unreadCount > 0) {
            markNotificationsAsRead();
        }
        setIsOpen(!isOpen);
    };

    return (
        <div className="relative">
            <button
                onClick={handleToggle}
                className="relative p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 h-4 w-4 text-xs font-bold text-white bg-red-500 rounded-full flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 animate-fade-in z-50">
                    <div className="p-3 font-bold border-b border-slate-200/50 dark:border-slate-700/50">Notifications</div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                             notifications.map(notif => (
                                <div key={notif.id} className={`p-3 border-b border-slate-100/50 dark:border-slate-700/50 ${!notif.is_read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}>
                                    <p className="text-sm">{notif.message}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{new Date(notif.created_at).toLocaleString('en-IN')}</p>
                                </div>
                            ))
                        ) : (
                            <p className="p-4 text-sm text-slate-500">No new notifications.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationsPanel;