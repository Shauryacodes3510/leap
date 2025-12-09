
import React, { useMemo } from 'react';
import { useData } from '../contexts/DataProvider';
import { ActivityFeedItem, User, View } from '../types';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { UsersIcon, PromptIcon, ActiveUserIcon, RecentUserIcon, TrendUpIcon, MapPinIcon, SignalIcon } from './Icons';
import AdminDigest from './AdminDigest';
import { Post, Masterclass, ArenaProject } from '../types';

type AdminView = 'overview' | 'users' | 'startupProfiles' | 'community' | 'prompts' | 'config' | 'arena' | 'projects' | 'masterclasses' | 'prizes' | 'resources' | 'opportunities' | 'updates' | 'promo' | 'notifications' | 'advertisement' | 'marquee' | 'testimonials' | 'workspace' | 'aiMonitor' | 'realtime';


const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; change?: string; }> = ({ title, value, icon, change }) => (
    <div className="glass-card p-5">
        <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-white/10 text-slate-300">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-slate-400">{title}</p>
                <p className="text-2xl font-bold text-slate-100 mt-1">{value}</p>
            </div>
             {change && <span className={`ml-auto text-sm font-semibold ${change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>{change}</span>}
        </div>
    </div>
);

const formatTimeAgo = (timestamp: string): string => {
    if (!timestamp) return '';
    const now = new Date();
    const past = new Date(timestamp);
    const seconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (seconds < 2) return 'just now';
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};


const PlatformActivityFeed: React.FC<{ activityFeed: ActivityFeedItem[] }> = ({ activityFeed }) => {
    const { users } = useData();

    return (
        <div className="glass-card p-5 h-full flex flex-col">
            <h3 className="font-semibold text-slate-100 mb-4 flex-shrink-0">Platform Activity</h3>
            <div className="space-y-3 overflow-y-auto flex-grow">
                {activityFeed.map(item => {
                    const user = users.find(u => u.id === item.user_id);
                    if (!user && item.type !== 'new_tool') return null;

                    const userImage = user?.profile_picture_url || 'https://api.dicebear.com/8.x/initials/svg?seed=L';
                    let fullText = item.text;
                    if (item.type === 'new_project' && user) {
                         fullText = `${user.full_name} ${item.text}`;
                    }

                    return (
                        <div key={item.id} className="flex items-start gap-3 text-sm animate-fadeInUp">
                            <img src={userImage} className="w-8 h-8 rounded-full mt-0.5" alt={user?.full_name || 'System'}/>
                            <div>
                                <p className="text-slate-300">{fullText}</p>
                                <p className="text-xs text-slate-500">{formatTimeAgo(item.timestamp)}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


interface DashboardOverviewProps {
    onSwitchAdminView: (view: AdminView) => void;
    posts: Post[];
    masterclasses: Masterclass[];
    arenaProjects: ArenaProject[];
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onSwitchAdminView, posts, masterclasses, arenaProjects }) => {
    const { users, onlineUsersCount, activityFeed } = useData();

    const totalUsers = users.length;
    const totalPrompts = 1243; // Mock value as this isn't tracked

    const { activeUsersThisWeek, activeUsersChange, newSignupsToday } = useMemo(() => {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const oneWeekAgo = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
        const twoWeeksAgo = new Date(todayStart.getTime() - 14 * 24 * 60 * 60 * 1000);

        const recentActiveUsersCount = users.filter(u => u.last_active && new Date(u.last_active) >= oneWeekAgo).length;
        const previousActiveUsersCount = users.filter(u => u.last_active && new Date(u.last_active) >= twoWeeksAgo && new Date(u.last_active) < oneWeekAgo).length;

        let changePercentage = 0;
        if (previousActiveUsersCount > 0) {
            changePercentage = ((recentActiveUsersCount - previousActiveUsersCount) / previousActiveUsersCount) * 100;
        } else if (recentActiveUsersCount > 0) {
            changePercentage = 100; // From 0 to >0 is effectively infinite growth
        }

        const signupsTodayCount = users.filter(u => u.created_at && new Date(u.created_at) >= todayStart).length;

        return {
            activeUsersThisWeek: recentActiveUsersCount,
            activeUsersChange: `${changePercentage >= 0 ? '+' : ''}${changePercentage.toFixed(0)}%`,
            newSignupsToday: signupsTodayCount,
        };
    }, [users]);
    
    const userGrowthData = useMemo(() => {
        const signupsByDay: { [key: string]: number } = {};
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0,0,0,0);

        users.forEach(user => {
            if (user.created_at && new Date(user.created_at) >= thirtyDaysAgo) {
                const dateKey = new Date(user.created_at).toISOString().split('T')[0];
                signupsByDay[dateKey] = (signupsByDay[dateKey] || 0) + 1;
            }
        });

        return Array.from({ length: 30 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (29 - i));
            const dateKey = d.toISOString().split('T')[0];
            return {
                date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                signups: signupsByDay[dateKey] || 0
            };
        });
    }, [users]);
    
    const userLocationData = users.reduce((acc, user) => {
        const state = user.location?.split(',')[1]?.trim() || 'Unknown';
        acc[state] = (acc[state] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const locationChartData = Object.entries(userLocationData).map(([name, value]) => ({ name, users: Number(value) })).sort((a,b) => b.users - a.users).slice(0, 5);


    const tickColor = '#94a3b8';

    return (
        <div className="animate-fade-in space-y-6">
            <AdminDigest posts={posts} masterclasses={masterclasses} arenaProjects={arenaProjects} />
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <StatCard title="Total Users" value={totalUsers} icon={<UsersIcon className="w-5 h-5"/>} />
                <StatCard title="Active Users (W)" value={activeUsersThisWeek} icon={<ActiveUserIcon className="w-5 h-5"/>} change={activeUsersChange} />
                <div className="glass-card p-5 flex flex-col">
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-white/10 text-slate-300">
                            <SignalIcon className="w-5 h-5"/>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-400">Users Online</p>
                            <p className="text-2xl font-bold text-slate-100 mt-1">{onlineUsersCount}</p>
                        </div>
                    </div>
                    <button onClick={() => onSwitchAdminView('realtime')} className="mt-auto pt-2 text-sm font-semibold text-purple-400 hover:underline text-left">
                        View Live Monitor &rarr;
                    </button>
                </div>
                <StatCard title="AI Prompts" value={totalPrompts} icon={<PromptIcon className="w-5 h-5"/>} change="+12%" />
                <StatCard title="New Signups (D)" value={newSignupsToday} icon={<RecentUserIcon className="w-5 h-5"/>} />
            </div>

            <div className="glass-card p-5">
                <h3 className="font-semibold text-slate-100 mb-4 flex items-center gap-2"><TrendUpIcon className="w-5 h-5 text-green-400" /> User Growth (Last 30 Days)</h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={userGrowthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                            <XAxis dataKey="date" stroke={tickColor} fontSize={12} />
                            <YAxis stroke={tickColor} fontSize={12} domain={[0, (dataMax: number) => Math.max(1, dataMax + 1)]} />
                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} />
                            <Legend wrapperStyle={{ fontSize: '12px' }} />
                            <Line type="monotone" dataKey="signups" name="New Signups" stroke="#a78bfa" strokeWidth={2} dot={{ r: 4, fill: '#a78bfa' }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                 <div className="lg:col-span-3 glass-card p-5">
                    <h3 className="font-semibold text-slate-100 mb-4 flex items-center gap-2"><MapPinIcon className="w-5 h-5 text-sky-400" /> Geographic Distribution (Top 5)</h3>
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={locationChartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                                <XAxis type="number" stroke={tickColor} fontSize={12} />
                                <YAxis type="category" dataKey="name" stroke={tickColor} fontSize={12} width={80} />
                                <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} />
                                <Bar dataKey="users" fill="url(#colorUv)" radius={[0, 4, 4, 0]} />
                                <defs>
                                  <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                  </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="lg:col-span-2 h-[400px]">
                    <PlatformActivityFeed activityFeed={activityFeed} />
                </div>
            </div>
        </div>
    );
};

export default DashboardOverview;
